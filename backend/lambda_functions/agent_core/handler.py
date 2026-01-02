import socket
import json
import os

# 1. FORCE IPv4: Resolves DNS issues for Google/Gemini APIs in the AWS environment
old_getaddrinfo = socket.getaddrinfo
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = new_getaddrinfo

# 2. Imports 
# This assumes your ZIP contains the 'backend' folder in the root
from backend.lambda_functions.agent_core.agent import TravelAgent
from backend.lambda_functions.orchestrator.session_manager import SessionManager
from backend.lambda_functions.orchestrator.response_formatter import ResponseFormatter
from backend.shared.logger import LOG

def lambda_handler(event, context):
    """
    Finalized entry point for Global Route Optimizer.
    Handles CORS, Session Memory, and Gemini 3 Thought Signatures.
    """
    session_id = "default_session"
    
    # Standard CORS headers for all responses (Success & Error)
    cors_headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "http://localhost:3000",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, X-Amz-Date, Authorization, X-Api-Key, X-Amz-Security-Token"
    }

    try:
        # 1. Parse Input from API Gateway
        body = event.get('body', event)
        if isinstance(body, str):
            body = json.loads(body)
            
        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_session')
        incoming_state = body.get('session_state', {})
        
        # 2. Session Management (Load Memory)
        session = SessionManager(session_id)
        session_state = session.load_session(incoming_state)

        # 3. Agent Execution (Brain)
        agent = TravelAgent(session_id)
        # We pass the history to maintain Gemini 3's context/thoughts
        response_data = agent.process_request(
            user_input=user_message, 
            history=session_state.get("history", [])
        )

        # 4. State Update (Memory)
        session.state["history"] = response_data.get("history", [])
        
        # 5. Response Formatting (UI Preparation)
        final_payload = ResponseFormatter.format_final_response(
            agent_output=response_data, 
            session_state=session.state
        )

        return {
            "statusCode": 200,
            "headers": cors_headers,
            "body": json.dumps(final_payload)
        }

    except Exception as e:
        LOG.error(f"LAMBDA SYSTEM ERROR: {str(e)}", extra={"session_id": session_id})
        
        # Build graceful error response for the React frontend
        error_payload = {
            "ui_message": "I encountered an error while planning your route. Please try again.",
            "error_details": str(e),
            "session_id": session_id
        }
        
        return {
            "statusCode": 500,
            "headers": cors_headers,
            "body": json.dumps(error_payload)
        }
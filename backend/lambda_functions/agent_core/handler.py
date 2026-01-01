import socket

# FORCE IPv4: Resolves the [Errno 11002] DNS issues for Google Cloud/Gemini APIs
old_getaddrinfo = socket.getaddrinfo
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = new_getaddrinfo

import json
import os
from dotenv import load_dotenv
from backend.lambda_functions.agent_core.agent import TravelAgent
from backend.lambda_functions.orchestrator.session_manager import SessionManager
from backend.lambda_functions.orchestrator.response_formatter import ResponseFormatter
from backend.shared.logger import LOG

load_dotenv()

def lambda_handler(event, context):
    """
    Entry point for the Global Route Optimizer.
    Coordinates: Memory (Session) -> Brain (Agent) -> Output (Formatter).
    """
    session_id = "default_session" # Initial fallback
    
    try:
        # 1. Parse Input
        body = event.get('body', event)
        if isinstance(body, str):
            body = json.loads(body)
            
        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_session')
        incoming_state = body.get('session_state', {})
        
        # 2. Session Management (Load Memory)
        session = SessionManager(session_id)
        session_state = session.load_session(incoming_state)

        # 3. Agent Execution (Processing)
        agent = TravelAgent(session_id)
        # Pass history to maintain Gemini 3 Thought Signatures
        response_data = agent.process_request(
            user_input=user_message, 
            history=session_state.get("history", [])
        )

        # 4. State Update
        # Update session memory with the new sanitized history
        session.state["history"] = response_data.get("history", [])
        
        # 5. Response Formatting (UI Preparation)
        # Formatter decodes polylines and prepares the map context
        final_payload = ResponseFormatter.format_final_response(
            agent_output=response_data, 
            session_state=session.state
        )

        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*" 
            },
            "body": json.dumps(final_payload)
        }

    except Exception as e:
        LOG.error(f"LAMBDA SYSTEM ERROR: {str(e)}", extra={"session_id": session_id})
        
        # Use formatter to build a graceful error message for the UI
        error_payload = ResponseFormatter.format_error_response(str(e), session_id)
        
        return {
            "statusCode": 500,
            "body": json.dumps(error_payload)
        }
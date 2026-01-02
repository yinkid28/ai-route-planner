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
from backend.lambda_functions.agent_core.agent import TravelAgent
from backend.lambda_functions.orchestrator.session_manager import SessionManager
from backend.lambda_functions.orchestrator.response_formatter import ResponseFormatter
from backend.shared.logger import LOG

def lambda_handler(event, context):
    """
    Finalized entry point for Global Route Optimizer.
    Handles CORS Preflight, Safe JSON Parsing, and Gemini 3 Proxy Response requirements.
    """
    session_id = "default_session"
    
    # 3. Standard CORS & Proxy headers
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token",
        "Access-Control-Max-Age": "3600"
    }

    # --- 4. PREFLIGHT GUARD (The Fix for the 500 Error) ---
    # We check multiple possible locations for the HTTP method to be 100% safe
    method = event.get('httpMethod') or event.get('requestContext', {}).get('http', {}).get('method')
    
    if method == "OPTIONS":
        return {
            "isBase64Encoded": False,
            "statusCode": 200,
            "headers": cors_headers,
            "body": ""
        }

    try:
        # --- 5. ROBUST BODY PARSING ---
        # Get the body; if it's missing or None, use an empty JSON string
        body_data = event.get('body')
        if body_data is None:
            body_data = "{}"
        
        # Parse JSON only if it's a string
        if isinstance(body_data, str):
            try:
                body = json.loads(body_data)
            except json.JSONDecodeError:
                body = {}
        else:
            body = body_data if isinstance(body_data, dict) else {}

        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_session')
        incoming_state = body.get('session_state') or {}
        
        # --- 6. CORE LOGIC ---
        session = SessionManager(session_id)
        
        # CRITICAL: Ensure history is a list and never None
        current_history = incoming_state.get("history")
        if not isinstance(current_history, list):
            current_history = []
            
        session_state = session.load_session(incoming_state)

        agent = TravelAgent(session_id)
        response_data = agent.process_request(
            user_input=user_message, 
            history=current_history
        )

        session.state["history"] = response_data.get("history", [])
        
        final_payload = ResponseFormatter.format_final_response(
            agent_output=response_data, 
            session_state=session.state
        )

        # 7. RETURN PROXY OBJECT
        return {
            "isBase64Encoded": False,
            "statusCode": 200,
            "headers": cors_headers,
            "body": json.dumps(final_payload) 
        }

    except Exception as e:
        LOG.error(f"LAMBDA SYSTEM ERROR: {str(e)}", extra={"session_id": session_id})
        
        error_payload = {
            "ui_message": "I encountered an error while planning your route. Please try again.",
            "error_details": str(e),
            "session_id": session_id
        }
        
        return {
            "isBase64Encoded": False,
            "statusCode": 500,
            "headers": cors_headers,
            "body": json.dumps(error_payload)
        }
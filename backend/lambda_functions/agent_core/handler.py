import socket
import json
import os

# 1. FORCE IPv4: Resolves DNS issues for Google/Gemini APIs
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
    Fixed to handle the NoneType history crash.
    """
    session_id = "default_session"
    
    # 3. Standard CORS & Proxy headers
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token",
        "Access-Control-Max-Age": "3600"
    }

    # --- 4. PREFLIGHT GUARD ---
    method = event.get('httpMethod') or event.get('requestContext', {}).get('http', {}).get('method')
    
    if method == "OPTIONS":
        return {
            "statusCode": 200,
            "headers": cors_headers,
            "body": ""
        }

    try:
        # --- 5. ROBUST BODY PARSING ---
        body_data = event.get('body')
        if body_data is None:
            body_data = "{}"
        
        if isinstance(body_data, str):
            try:
                body = json.loads(body_data)
            except json.JSONDecodeError:
                body = {}
        else:
            body = body_data if isinstance(body_data, dict) else {}

        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_session')
        
        # --- 6. DEFENSIVE HISTORY EXTRACTION (The Fix) ---
        # Look for history in all possible locations
        incoming_state = body.get('session_state') or {}
        
        # We check top-level 'history' OR 'session_state.history'
        # The 'or []' ensures it defaults to an empty list, not None
        current_history = body.get('history') or incoming_state.get('history') or []
        
        # Force current_history to be a list if it somehow became None
        if current_history is None or not isinstance(current_history, list):
            current_history = []
            
        session = SessionManager(session_id)
        session_state = session.load_session(incoming_state)

        agent = TravelAgent(session_id)
        response_data = agent.process_request(
            user_input=user_message, 
            history=current_history
        )

        # Safety check on response_data history
        new_history = response_data.get("history")
        session.state["history"] = new_history if isinstance(new_history, list) else []
        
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
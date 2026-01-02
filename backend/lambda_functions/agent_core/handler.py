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
    Fixed to handle the NoneType history crash during agent loop completion.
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
        incoming_state = body.get('session_state') or {}
        
        # Dual-key extraction to support all api.js versions
        current_history = body.get('history') or incoming_state.get('history') or []
        
        if not isinstance(current_history, list):
            current_history = []
            
        session = SessionManager(session_id)
        session.load_session(incoming_state)

        agent = TravelAgent(session_id)
        response_data = agent.process_request(
            user_input=user_message, 
            history=current_history
        )

        # --- CRITICAL SAFETY WRAPPER ---
        # If agent finishes loop but returns None results, we MUST force a valid dictionary
        if response_data is None:
            response_data = {
                "agent_response": "The engine completed its search but failed to format the result.",
                "history": current_history
            }

        # Ensure history is never None before passing to ResponseFormatter
        agent_history = response_data.get("history")
        if not isinstance(agent_history, list):
            response_data["history"] = current_history # Revert to input history if None

        # Update session state safely
        session.state["history"] = response_data["history"]
        
        # Formatter will now receive a valid dict, preventing the len() NoneType crash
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
            "ui_message": "The routing engine encountered a system error. Please try again.",
            "error_details": str(e),
            "session_id": session_id
        }
        
        return {
            "statusCode": 500,
            "headers": cors_headers,
            "body": json.dumps(error_payload)
        }
import socket

# FORCE IPv4: This resolves the [Errno 11002] getaddrinfo failed error
# common on Windows/unstable networks when calling Google APIs.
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
from backend.shared.logger import LOG

load_dotenv()

def lambda_handler(event, context):
    """
    Stateful AWS Lambda entry point for Gemini 3 Flash.
    Maintains reasoning chain via Thought Signatures.
    """
    try:
        # 1. Standardize Input (Handle API Gateway proxy vs direct invocation)
        body = event.get('body', event)
        if isinstance(body, str):
            body = json.loads(body)
            
        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_session')
        
        # 2. Initialize Memory (Persistence Layer)
        # In 2026, the session must store raw 'Content' objects, not just text
        session = SessionManager(session_id)
        # Load existing state (including the mandatory Thought Signatures)
        session_state = session.load_session(body.get('session_state', {}))

        # 3. Initialize Agent & Process Request
        agent = TravelAgent(session_id)
        
        # We pass the full history to preserve the reasoning chain
        response_data = agent.process_request(
            user_input=user_message, 
            history=session_state.get("history", [])
        )

        # 4. Persistence: Update and Save Session
        # The agent returns the updated history (with new signatures)
        session.state["history"] = response_data.get("history", [])
        # You can add logic here to save session.state to DynamoDB

        # 5. Build Response
        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*" 
            },
            "body": json.dumps({
                "agent_response": response_data["agent_response"],
                "session_state": session.state, # Send back to client to maintain state
                "error": response_data.get("error", "None")
            })
        }

    except Exception as e:
        LOG.error(f"LAMBDA SYSTEM ERROR: {str(e)}", extra={"session_id": session_id})
        return {
            "statusCode": 500,
            "body": json.dumps({
                "agent_response": "I'm having trouble processing your request at the moment.",
                "error": str(e)
            })
        }
import socket
import json
import os
import boto3
import datetime

# 1. FORCE IPv4 (Ensures reliable connections in some Lambda environments)
old_getaddrinfo = socket.getaddrinfo
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = new_getaddrinfo

# 2. Imports
from lambda_functions.agent_core.agent import TravelAgent
from lambda_functions.orchestrator.session_manager import SessionManager
from lambda_functions.orchestrator.response_formatter import ResponseFormatter
from shared.logger import LOG

# Initialize DynamoDB Resource
dynamodb = boto3.resource('dynamodb')
# Matches your template.yaml environment variables
CHAT_TABLE_NAME = os.environ.get('CHATS_TABLE', 'OptiRoute_Chats')
chat_table = dynamodb.Table(CHAT_TABLE_NAME)

def lambda_handler(event, context):
    cors_headers = {
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token",
        "Access-Control-Max-Age": "3600"
    }

    # --- 3. PREFLIGHT GUARD ---
    method = event.get('httpMethod') or event.get('requestContext', {}).get('http', {}).get('method')
    if method == "OPTIONS":
        return {"statusCode": 200, "headers": cors_headers, "body": ""}

    try:
        # --- 4. IDENTITY EXTRACTION ---
        # Fetching identity from the Authorizer context
        authorizer = event.get('requestContext', {}).get('authorizer', {})
        user_id = authorizer.get('userId') or authorizer.get('principalId') or "guest_user"
        
        # --- 5. BODY PARSING ---
        body_data = event.get('body') or "{}"
        body = json.loads(body_data) if isinstance(body_data, str) else body_data

        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_trip')

        # --- 6. CONSTRUCT SCHEMA KEY ---
        # Since OptiRoute_Chats uses 'chatId' as the HASH key, we create a unique ID
        chat_id = f"{user_id}_{session_id}"

        # --- 7. DB PERSISTENCE (Load History) ---
        # FIX: Key must match the 'chatId' schema exactly
        db_response = chat_table.get_item(Key={'chatId': chat_id})
        db_history = db_response.get('Item', {}).get('history', [])

        # Defensive history merging
        incoming_state = body.get('session_state') or {}
        frontend_history = body.get('history') or incoming_state.get('history') or []
        current_history = db_history if db_history else frontend_history
        
        # --- 8. RUN AGENT ---
        session = SessionManager(session_id)
        session.load_session(incoming_state)

        agent = TravelAgent(session_id)
        response_data = agent.process_request(
            user_input=user_message, 
            history=current_history
        )

        if response_data is None:
            response_data = {"agent_response": "AI Engine failed to respond.", "history": current_history}

        # --- 9. DB PERSISTENCE (Save History) ---
        new_history = response_data.get("history", current_history)
        chat_table.put_item(
            Item={
                'chatId': chat_id,        # Primary Key
                'userId': str(user_id),   # Indexed Attribute for GSI
                'session_id': session_id,
                'history': new_history,
                'last_updated': datetime.datetime.utcnow().isoformat()
            }
        )

        # --- 10. FINAL FORMATTING ---
        session.state["history"] = new_history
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
        LOG.error(f"SYSTEM ERROR: {str(e)}")
        return {
            "statusCode": 500,
            "headers": cors_headers,
            "body": json.dumps({"error": f"Internal Server Error: {str(e)}"})
        }
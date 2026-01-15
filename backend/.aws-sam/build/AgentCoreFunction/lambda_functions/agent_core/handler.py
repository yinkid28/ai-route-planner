import socket
import json
import os
import boto3
import datetime
import sys
from decimal import Decimal

# 1. FORCE IPv4 (Ensures reliable connections in some Lambda environments)
old_getaddrinfo = socket.getaddrinfo
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = new_getaddrinfo

# 2. Imports
import logging
LOG = logging.getLogger()
LOG.setLevel(logging.INFO)

from lambda_functions.agent_core.agent import TravelAgent
from lambda_functions.orchestrator.session_manager import SessionManager
from lambda_functions.orchestrator.response_formatter import ResponseFormatter
from shared.logger import LOG

# Initialize DynamoDB Resource
dynamodb = boto3.resource('dynamodb')
CHAT_TABLE_NAME = os.environ.get('CHATS_TABLE', 'OptiRoute_Chats')
chat_table = dynamodb.Table(CHAT_TABLE_NAME)

def convert_floats_to_decimals(obj):
    """Recursively convert all floats in a nested structure to Decimals for DynamoDB"""
    if isinstance(obj, list):
        return [convert_floats_to_decimals(i) for i in obj]
    elif isinstance(obj, dict):
        return {k: convert_floats_to_decimals(v) for k, v in obj.items()}
    elif isinstance(obj, float):
        return Decimal(str(obj))
    else:
        return obj

def convert_decimals_to_floats(obj):
    """Recursively convert all Decimals to floats for JSON serialization"""
    if isinstance(obj, list):
        return [convert_decimals_to_floats(i) for i in obj]
    elif isinstance(obj, dict):
        return {k: convert_decimals_to_floats(v) for k, v in obj.items()}
    elif isinstance(obj, Decimal):
        return float(obj)
    else:
        return obj

def lambda_handler(event, context):
    cors_headers = {"Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Amz-Date, X-Api-Key, X-Amz-Security-Token", "Access-Control-Max-Age": "3600"}
    method = event.get('httpMethod') or event.get('requestContext', {}).get('http', {}).get('method')
    if method == "OPTIONS":
        return {"statusCode": 200, "headers": cors_headers, "body": ""}
    try:
        authorizer = event.get('requestContext', {}).get('authorizer', {})
        user_id = authorizer.get('userId') or authorizer.get('principalId') or "guest_user"
        body_data = event.get('body') or "{}"
        body = json.loads(body_data) if isinstance(body_data, str) else body_data
        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_trip')
        chat_id = f"{user_id}_{session_id}"
        db_response = chat_table.get_item(Key={'chatId': chat_id})
        db_history = db_response.get('Item', {}).get('history', [])
        incoming_state = body.get('session_state') or {}
        frontend_history = body.get('history') or incoming_state.get('history') or []
        current_history = db_history if db_history else frontend_history
        session = SessionManager(session_id)
        session.load_session(incoming_state)
        agent = TravelAgent(session_id)
        response_data = agent.process_request(user_input=user_message, history=current_history)
        if response_data is None:
            response_data = {"agent_response": "AI Engine failed to respond.", "history": current_history}
        new_history = response_data.get("history", current_history)
        new_history_converted = convert_floats_to_decimals(new_history)
        chat_table.put_item(Item={'chatId': chat_id, 'userId': str(user_id), 'session_id': session_id, 'history': new_history_converted, 'last_updated': datetime.datetime.utcnow().isoformat()})
        session.state["history"] = new_history
        final_payload = ResponseFormatter.format_final_response(agent_output=response_data, session_state=session.state)
        final_payload_converted = convert_decimals_to_floats(final_payload)
        return {"statusCode": 200, "headers": cors_headers, "body": json.dumps(final_payload_converted)}
    except Exception as e:
        LOG.error(f"SYSTEM ERROR: {str(e)}")
        import traceback
        LOG.error(traceback.format_exc())
        return {"statusCode": 500, "headers": cors_headers, "body": json.dumps({"error": f"Internal Server Error: {str(e)}"})}
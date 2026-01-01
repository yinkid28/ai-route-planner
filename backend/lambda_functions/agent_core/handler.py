import json
import os
from dotenv import load_dotenv
from backend.lambda_functions.agent_core.agent import TravelAgent

load_dotenv()

def lambda_handler(event, context):
    """
    Refined entry point that connects the Lambda to the AI Agent.
    """
    try:
        # 1. Standardize Input
        body = event.get('body', event)
        if isinstance(body, str):
            body = json.loads(body)
            
        user_message = body.get('message', '')
        session_id = body.get('session_id', 'default_session')
        # This context allows the agent to 'remember' previous stops
        current_context = body.get('context', {})

        # 2. Initialize the TravelAgent (Lagos & Global Specialist)
        agent = TravelAgent(session_id)
        
        # 3. Process the logic via Agent Core
        response_data = agent.process_request(user_message, current_context)

        # 4. Standard Response Format
        return {
            "statusCode": 200,
            "headers": {
                "Content-Type": "application/json",
                "Access-Control-Allow-Origin": "*" # Required for Frontend integration
            },
            "body": json.dumps(response_data)
        }

    except Exception as e:
        # LOG THE ERROR TO CONSOLE SO WE CAN SEE IT
        print(f"LAMBDA SYSTEM ERROR: {str(e)}") 
        return {
            "statusCode": 500,
            "body": json.dumps({
                "agent_response": "I'm having a bit of trouble accessing the route data right now.",
                "error": str(e)  # This passes the 'Expecting value' error up to evaluate.py
            })
        }
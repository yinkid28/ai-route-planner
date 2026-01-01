import os
import json
from dotenv import load_dotenv
load_dotenv()
from google import genai
from google.genai import types
# Import your existing SessionManager
from orchestrator.session_manager import SessionManager

def lambda_handler(event, context):
    # 1. Setup Clients
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    
    # 2. Parse Input & Initialize Session
    # Assuming event['body'] contains 'message' and 'session_id'
    body = json.loads(event.get('body', '{}'))
    user_input = body.get("message", "")
    session_id = body.get("session_id", "default_user")
    
    # Initialize your SessionManager
    session = SessionManager(session_id)
    # Load existing context if passed from the frontend/database
    current_context = session.load_session(body.get("current_context", {}))

    # 3. System Instruction with Session Awareness
    # This fulfills the "Why it took longer" requirement by giving Gemini the history
    history_summary = session.generate_delay_explanation()
    system_prompt = (
        f"You are a Traffic Route Optimizer. Current Trip History: {history_summary}. "
        "Use the 'get_route_info' tool for navigation. "
        "Always explain if stops are causing significant delays."
    )

    try:
        # 4. Gemini Reasoning Loop
        # We pass the history_summary so Gemini 'remembers' Ketu or Ojota
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                # 'get_route_info' will be inside google_maps_tool.py next
                tools=[{"google_search": {}}] 
            ),
            contents=user_input
        )

        # 5. Return Response + Updated Context
        return {
            "statusCode": 200,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({
                "agent_response": response.text,
                "updated_context": session.context  # Send this back to maintain memory
            })
        }

    except Exception as e:
        return {
            "statusCode": 500,
            "body": json.dumps({"error": "Orchestrator Error", "details": str(e)})
        }
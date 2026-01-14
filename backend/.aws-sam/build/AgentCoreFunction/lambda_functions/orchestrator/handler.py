import os
import json
from dotenv import load_dotenv
load_dotenv()
from google import genai
from google.genai import types
from orchestrator.session_manager import SessionManager
from orchestrator.location_detector import LocationDetector # New Utility

def lambda_handler(event, context):
    client = genai.Client(api_key=os.environ["GEMINI_API_KEY"])
    
    body = json.loads(event.get('body', '{}'))
    user_input = body.get("message", "")
    session_id = body.get("session_id", "default_user")
    
    session = SessionManager(session_id)
    # 1. GLOBAL CONTEXT DETECTION
    # Detects location from request headers or geocodes the user's mention of a city
    user_geo_context = LocationDetector.detect(event, user_input)
    
    # 2. SYSTEM PROMPT (Global Edition)
    # We remove the "Lagos" hardcoding and replace it with dynamic geo-awareness
    system_prompt = (
        f"You are a Global Route Optimizer. User Context: {user_geo_context}. "
        "Use 'get_route_info' for navigation. "
        "Adapt to local transport (e.g., Tube in London, Danfo in Lagos, Subway in NY) "
        "based on the detected location. Explain multi-stop delays clearly."
    )

    try:
        response = client.models.generate_content(
            model="gemini-1.5-flash",
            config=types.GenerateContentConfig(
                system_instruction=system_prompt,
                tools=[{"google_search": {}}] # Adding search helps with global events/traffic
            ),
            contents=user_input
        )

        return {
            "statusCode": 200,
            "headers": {"Content-Type": "application/json"},
            "body": json.dumps({
                "agent_response": response.text,
                "location_context": user_geo_context,
                "updated_context": session.context 
            })
        }

    except Exception as e:
        return {"statusCode": 500, "body": json.dumps({"error": "Global Orchestrator Error", "details": str(e)})}
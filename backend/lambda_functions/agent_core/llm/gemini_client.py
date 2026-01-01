import os
import time
import re
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

class GeminiClient:
    def __init__(self):
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        self.model_id = "gemini-3-flash-preview"

    def get_chat_response(self, user_input: str):
        instruction = (
            "You are a travel assistant. Return ONLY JSON. "
            "Format: {\"action\": \"get_directions\", \"parameters\": {\"origin\": \"...\", \"destination\": \"...\"}}"
        )
        
        # We increase attempts to 3 to handle quota retries
        for attempt in range(3):
            try:
                response = self.client.models.generate_content(
                    model=self.model_id,
                    contents=f"{instruction}\n\nUser Request: {user_input}",
                    config=types.GenerateContentConfig(
                        response_mime_type="application/json",
                        temperature=0.1
                    )
                )
                
                if response and response.text:
                    return response.text.strip()
                
            except Exception as e:
                error_msg = str(e)
                if "429" in error_msg:
                    # Logic: Extract the wait time from Google's error message
                    # e.g., "Please retry in 20.492s"
                    wait_match = re.search(r"retry in (\d+\.?\d*)s", error_msg)
                    wait_time = float(wait_match.group(1)) + 2 if wait_match else 30
                    
                    print(f"   ⚠️ Quota Hit. Waiting {wait_time}s to reset...")
                    time.sleep(wait_time)
                    continue
                
                print(f"   > Error: {error_msg}")
                time.sleep(2)
                
        return "{}"
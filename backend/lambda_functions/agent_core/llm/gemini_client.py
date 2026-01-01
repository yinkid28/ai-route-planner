import os
from google import genai
from google.genai import types

class GeminiClient:
    def __init__(self):
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        self.model_id = "gemini-3-flash-preview"
        
        # Define the tools once
        self.tools = [
            types.Tool(
                function_declarations=[
                    types.FunctionDeclaration(
                        name="get_route",
                        description="Calculate distance and time for global routes.",
                        parameters={
                            "type": "object",
                            "properties": {
                                "origin": {"type": "string"},
                                "destination": {"type": "string"},
                                "mode": {"type": "string", "enum": ["DRIVE", "WALK", "BICYCLE", "TRANSIT"]},
                                "units": {"type": "string", "enum": ["METRIC", "IMPERIAL"]}
                            },
                            "required": ["origin", "destination"]
                        }
                    )
                ]
            )
        ]

    def get_chat_response(self, history):
        """
        history: A list of Content objects containing the conversation 
        and the mandatory Thought Signatures.
        """
        config = types.GenerateContentConfig(
            tools=self.tools,
            thinking_config=types.ThinkingConfig(
                thinking_level="MEDIUM" # Optimized for travel planning
            )
        )
        
        # In 2026, we pass the raw history list
        response = self.client.models.generate_content(
            model=self.model_id,
            contents=history,
            config=config
        )
        
        # Returns the first candidate which contains the text OR tool_calls
        return response.candidates[0]
import os
from google import genai
from google.genai import types

class GeminiClient:
    def __init__(self):
        # Initialize the Gen AI Client with API Key from environment
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"), http_options={'api_version': 'v1beta'})
        # Using the latest Gemini 3 Flash model
        self.model_id = "gemini-3-flash-preview" # Stable version for current SDKs
        
        # --- MULTI-TOOL CONFIGURATION ---
        self.tools = [
            types.Tool(
                function_declarations=[
                    # Tool 1: Route Optimization (Synchronized with DirectionsManager)
                    types.FunctionDeclaration(
                        name="get_route",
                        description="Calculates distance, travel time, and routes for global travel.",
                        parameters={
                            "type": "object",
                            "properties": {
                                "origin": {"type": "string", "description": "Starting location"},
                                "destination": {"type": "string", "description": "Destination location"},
                                "mode": {
                                    "type": "string", 
                                    "enum": ["DRIVE", "WALK", "BICYCLE", "TRANSIT"],
                                    "description": "Transport mode"
                                }
                            },
                            "required": ["origin", "destination"]
                        }
                    ),
                    # Tool 2: Sustainability Logic (Synchronized with SustainabilityAnalyzer)
                    types.FunctionDeclaration(
                        name="analyze_sustainability",
                        description="Calculates carbon footprint (CO2) for a trip.",
                        parameters={
                            "type": "object",
                            "properties": {
                                "mode": {
                                    "type": "string", 
                                    "enum": ["DRIVE", "TRAIN", "FLIGHT", "BUS", "WALK", "BICYCLE"],
                                    "description": "The method of transportation"
                                },
                                "distance_km": {
                                    "type": "number", 
                                    "description": "The distance in kilometers"
                                }
                            },
                            "required": ["mode", "distance_km"]
                        }
                    )
                ]
            )
        ]

    def get_chat_response(self, history):
        """
        Executes content generation while preserving tool-calling signatures.
        """
        config = types.GenerateContentConfig(
            tools=self.tools,
            # Safety settings to prevent refusals on travel queries
            safety_settings=[
                types.SafetySetting(
                    category="HARM_CATEGORY_HARASSMENT",
                    threshold="BLOCK_NONE",
                )
            ]
        )
        
        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=history,
                config=config
            )
            
            if not response.candidates:
                return None
                
            return response.candidates[0]
            
        except Exception as e:
            # Import LOG locally to avoid circular dependency
            from backend.shared.logger import LOG
            LOG.error(f"Gemini API Error: {str(e)}")
            return None
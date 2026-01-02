import os
from google import genai
from google.genai import types

class GeminiClient:
    def __init__(self):
        # Initialize the Gen AI Client
        self.client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
        # Using the advanced Gemini 3 Flash model
        self.model_id = "gemini-3-flash-preview"
        
        # --- MULTI-TOOL CONFIGURATION ---
        # We group all function declarations into a single Tool object
        self.tools = [
            types.Tool(
                function_declarations=[
                    # Tool 1: Route Optimization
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
                                },
                                "units": {"type": "string", "enum": ["METRIC", "IMPERIAL"]}
                            },
                            "required": ["origin", "destination"]
                        }
                    ),
                    # Tool 2: Sustainability Logic
                    types.FunctionDeclaration(
                        name="analyze_sustainability",
                        description="Calculates the carbon footprint (CO2) for a trip based on distance and mode.",
                        parameters={
                            "type": "object",
                            "properties": {
                                "mode": {
                                    "type": "string", 
                                    "enum": ["DRIVE", "TRAIN", "FLIGHT", "BUS"],
                                    "description": "The method of transportation"
                                },
                                "distance_km": {
                                    "type": "number", 
                                    "description": "The distance of the leg in kilometers"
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
        Processes conversation history and returns a response that 
        may include text or function calls.
        """
        # Configuration including our optimizer tools and thinking level
        config = types.GenerateContentConfig(
            tools=self.tools,
            thinking_config=types.ThinkingConfig(
                thinking_level="MEDIUM" 
            )
        )
        
        # Execute content generation
        response = self.client.models.generate_content(
            model=self.model_id,
            contents=history,
            config=config
        )
        
        # Return the first candidate which holds the model's output
        return response.candidates[0]
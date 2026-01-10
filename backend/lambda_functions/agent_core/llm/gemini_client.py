import os
from google import genai
from google.genai import types

class GeminiClient:
    def __init__(self):
        """
        Initializes the Gemini 3 Flash client and defines tool schemas 
        for routing and sustainability analysis.
        """
        # The client automatically picks up GEMINI_API_KEY from environment
        self.client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY"), 
            http_options={'api_version': 'v1beta'}
        )
        # Using Gemini 3 Flash for high-speed agentic workflows
        self.model_id = "gemini-3-flash-preview" 
        
        # Define the tools available to the model
        self.tools = [
            types.Tool(
                function_declarations=[
                    # Tool 1: Route Optimization
                    types.FunctionDeclaration(
                        name="get_route",
                        description="Calculates distance, travel time, and polylines for global travel.",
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
                    # Tool 2: Sustainability Logic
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
        Processes a conversation history and executes a function calling loop 
        to provide grounded, data-rich responses.
        """
        config = types.GenerateContentConfig(
            tools=self.tools,
            # Explicit instruction to ensure the AI uses the tool data for the final response
            system_instruction="You are a route optimizer. When you receive data from the get_route tool, incorporate the polyline and metrics into your final response.",
            tool_config=types.ToolConfig(
                function_calling_config=types.FunctionCallingConfig(mode="AUTO")
            )
        )
        
        try:
            # Step 1: Initial call to Gemini to determine intent
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=history,
                config=config
            )
            
            if not response.candidates:
                return None
                
            candidate = response.candidates[0]
            
            # Step 2: Handle potential Function Calls
            # Check if any part of the response is a function call request
            function_call_part = next(
                (p for p in candidate.content.parts if p.function_call), None
            )

            if function_call_part:
                call = function_call_part.function_call
                
                # Dynamic imports to match your AWS structure
                from backend.lambda_functions.tools.google_maps_tool.directions import DirectionsManager

                tool_result = None

                # Step 3: Execute the local function
                if call.name == "get_route":
                    tool_result = DirectionsManager.calculate_route(
                        origin=call.args["origin"],
                        destination=call.args["destination"],
                        mode=call.args.get("mode", "DRIVE")
                    )
                
                # Step 4: The 'Second Turn' that fills the null fields
                if tool_result:
                    final_response = self.client.models.generate_content(
                        model=self.model_id,
                        contents=history + [
                            candidate.content, # The AI's request to use the tool
                            types.Content(
                                role="tool",
                                parts=[types.Part.from_function_response(
                                    name=call.name,
                                    response={"result": tool_result}
                                )]
                            )
                        ],
                        config=config
                    )
                    return final_response.candidates[0]

            return candidate
            
        except Exception as e:
            from backend.shared.logger import LOG
            LOG.error(f"Gemini API Loop Error: {str(e)}")
            return None
import os
from google import genai
from google.genai import types
from backend.lambda_functions.agent_core.llm.prompts import get_system_instruction
from backend.shared.logger import LOG # ✅ FIX: Import at the top to avoid Scoping Error

class GeminiClient:
    def __init__(self):
        """
        Initializes the Gemini 3 Flash client and defines tool schemas.
        """
        self.client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY"), 
            http_options={'api_version': 'v1beta'}
        )
        self.model_id = "gemini-3-flash-preview" 
        
        # Tool declarations 
        self.tools = [
            types.Tool(
                function_declarations=[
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
        Processes conversation history and executes the tool calling loop.
        """
        # ✅ FIX: Temperature 1.0 + Master Prompt for detailed responses
        config = types.GenerateContentConfig(
            tools=self.tools,
            system_instruction=get_system_instruction(),
            temperature=1.0,
            tool_config=types.ToolConfig(
                function_calling_config=types.FunctionCallingConfig(mode="AUTO")
            )
        )
        
        try:
            # Turn 1: Initial call to detect if a tool is needed
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=history,
                config=config
            )
            
            if not response.candidates:
                return {"candidate": None, "tool_result": None, "tool_name": None}
                
            candidate = response.candidates[0]
            
            # Use next() to find the first part containing a function_call
            function_call_part = next(
                (p for p in candidate.content.parts if p.function_call), None
            )

            if function_call_part:
                call = function_call_part.function_call
                
                # Import your service manager
                from backend.lambda_functions.tools.google_maps_tool.directions import DirectionsManager

                tool_result = None

                # Execute the local Python function
                if call.name == "get_route":
                    tool_result = DirectionsManager.calculate_route(
                        origin=call.args["origin"],
                        destination=call.args["destination"],
                        mode=call.args.get("mode", "DRIVE")
                    )
                
                if tool_result:
                    # ✅ FIX: Preserve the "Thought Signature" by passing candidate.content
                    # Gemini 3 requires the model's 'thinking' state to generate the next turn.
                    final_response = self.client.models.generate_content(
                        model=self.model_id,
                        contents=history + [
                            candidate.content, # Contains function_call AND thought_signature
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
                    
                    final_candidate = final_response.candidates[0]
                    LOG.info(f"Final response parts count: {len(final_candidate.content.parts)}")
                    
                    return {
                        "candidate": final_candidate,
                        "tool_result": tool_result,
                        "tool_name": call.name
                    }

            # If no tool was called
            return {"candidate": candidate, "tool_result": None, "tool_name": None}
            
        except Exception as e:
            LOG.error(f"Gemini API Loop Error: {str(e)}") # LOG is now safe to use
            return {
                "candidate": None,
                "tool_result": None,
                "tool_name": None,
                "error": str(e)
            }
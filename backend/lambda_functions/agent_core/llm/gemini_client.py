import os
from google import genai
from google.genai import types
from backend.lambda_functions.agent_core.llm.prompts import get_system_instruction
from backend.shared.logger import LOG


class GeminiClient:
    """
    Thin Gemini 3 client.
    - Registers tools
    - Sends conversation history
    - Returns raw model output
    - NEVER executes tools
    """

    def __init__(self):
        self.client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY"),
            http_options={"api_version": "v1beta"}
        )

        self.model_id = "gemini-3-flash-preview"

        # Tool declarations (schemas ONLY – no execution here)
        self.tools = [
            types.Tool(
                function_declarations=[
                    types.FunctionDeclaration(
                        name="get_route",
                        description="Calculates distance, travel time, and polylines for global travel.",
                        parameters={
                            "type": "object",
                            "properties": {
                                "origin": {
                                    "type": "string",
                                    "description": "Starting location"
                                },
                                "destination": {
                                    "type": "string",
                                    "description": "Destination location"
                                },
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
                                    "enum": [
                                        "DRIVE",
                                        "TRAIN",
                                        "FLIGHT",
                                        "BUS",
                                        "WALK",
                                        "BICYCLE"
                                    ],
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
        Sends conversation history to Gemini and returns the raw candidate.
        Tool execution is handled entirely by the agent.
        """

        config = types.GenerateContentConfig(
            system_instruction=get_system_instruction(),
            tools=self.tools,
            temperature=1.0,
            tool_config=types.ToolConfig(
                function_calling_config=types.FunctionCallingConfig(
                    mode="AUTO"
                )
            )
        )

        try:
            response = self.client.models.generate_content(
                model=self.model_id,
                contents=history,
                config=config
            )

            if not response.candidates:
                LOG.error("Gemini returned no candidates.")
                return {"candidate": None}

            candidate = response.candidates[0]

            LOG.info(
                f"Gemini response received with "
                f"{len(candidate.content.parts)} parts."
            )

            return {"candidate": candidate}

        except Exception as e:
            LOG.error(f"Gemini API error: {str(e)}")
            return {
                "candidate": None,
                "error": str(e)
            }

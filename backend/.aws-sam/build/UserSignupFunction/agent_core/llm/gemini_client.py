import os
from google import genai
from google.genai import types
from lambda_functions.agent_core.llm.prompts import get_system_instruction
from shared.logger import LOG


class GeminiTransportError(Exception):
    pass


class GeminiEmptyCandidateError(Exception):
    pass


class GeminiClient:
    """
    Production-grade Gemini 3 client.

    Guarantees:
    - Returns a valid candidate OR raises an exception.
    - Never encodes failure as fake data.
    - Preserves thought signatures and tool calling.
    """

    def __init__(self):
        self.client = genai.Client(
            api_key=os.getenv("GEMINI_API_KEY"),
            http_options={"api_version": "v1beta"}
        )

        self.model_id = "gemini-3-flash-preview"

        self.tools = [
            types.Tool(
                function_declarations=[
                    types.FunctionDeclaration(
                        name="get_route",
                        description="Calculates distance, travel time, and polylines for global travel.",
                        parameters={
                            "type": "object",
                            "properties": {
                                "origin": {"type": "string"},
                                "destination": {"type": "string"},
                                "mode": {
                                    "type": "string",
                                    "enum": ["DRIVE", "WALK", "BICYCLE", "TRANSIT"]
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
                                    ]
                                },
                                "distance_km": {"type": "number"}
                            },
                            "required": ["mode", "distance_km"]
                        }
                    )
                ]
            )
        ]

    def get_chat_response(self, history):
        """
        Returns a valid Gemini candidate or raises.

        This function NEVER returns an invalid state.
        """

        config = types.GenerateContentConfig(
            system_instruction=get_system_instruction(),
            tools=self.tools,
            temperature=1.0,
            thinking_config=types.ThinkingConfig(
                include_thoughts=True
            ),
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

        except Exception as e:
            LOG.error("Gemini transport failure", exc_info=True)
            raise GeminiTransportError(str(e)) from e

        if not response or not response.candidates:
            LOG.error("Gemini returned zero candidates.")
            raise GeminiEmptyCandidateError("No candidates returned by Gemini.")

        candidate = response.candidates[0]

        has_signature = any(
            hasattr(p, "thought_signature")
            for p in candidate.content.parts
        )

        if has_signature:
            LOG.info("Gemini 3 Thought Signature captured successfully.")

        return candidate

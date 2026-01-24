import json
import time
from enum import Enum
from lambda_functions.agent_core.llm.gemini_client import GeminiClient
from lambda_functions.agent_core.tool_orchestrator import ToolOrchestrator
from shared.logger import LOG


class AgentStage(Enum):
    LLM = "LLM"
    ROUTING = "ROUTING"
    SUSTAINABILITY = "SUSTAINABILITY"
    SYNTHESIS = "SYNTHESIS"


class AgentExecutionError(Exception):
    def __init__(self, stage: AgentStage, original: Exception = None):
        self.stage = stage
        self.original = original
        super().__init__(str(original) if original else stage.value)


class TravelAgent:
    def __init__(self, session_id):
        self.llm = GeminiClient()
        self.tools = ToolOrchestrator()
        self.session_id = session_id
        self.max_iterations = 5

    # -------------------------
    # Public entrypoint
    # -------------------------

    def process_request(self, user_input, history=None):
        current_history = history or []

        current_history.append({
            "role": "user",
            "parts": [{"text": user_input}]
        })

        route_data = None
        sustainability_data = None
        final_response_text = ""

        current_stage = AgentStage.LLM

        try:
            for iteration in range(1, self.max_iterations + 1):
                LOG.info(f"🔄 Starting iteration {iteration}")

                current_stage = AgentStage.LLM
                response_dict = self.llm.get_chat_response(current_history)

                if not response_dict or not hasattr(response_dict, "content") or not response_dict.content:
                    raise AgentExecutionError(AgentStage.LLM)

                model_content = response_dict.content
                current_history.append(model_content)

                has_tool_call = False
                iteration_text = ""

                for part in model_content.parts:

                    if hasattr(part, "text") and part.text:
                        iteration_text += part.text

                    if hasattr(part, "function_call") and part.function_call:
                        has_tool_call = True
                        call = part.function_call

                        if call.name == "get_route":
                            current_stage = AgentStage.ROUTING
                        elif call.name == "analyze_sustainability":
                            current_stage = AgentStage.SUSTAINABILITY
                        else:
                            current_stage = AgentStage.SYNTHESIS

                        LOG.info(f"🔧 Executing tool: {call.name}")

                        result = self.tools.execute_tool(
                            call.name,
                            call.args,
                            self.session_id
                        )

                        if result is None:
                            raise AgentExecutionError(current_stage)

                        if call.name == "get_route":
                            route_data = result
                        elif call.name == "analyze_sustainability":
                            sustainability_data = result

                        current_history.append({
                            "role": "user",
                            "parts": [{
                                "function_response": {
                                    "name": call.name,
                                    "response": result
                                }
                            }]
                        })

                if iteration_text:
                    final_response_text += iteration_text

                if not has_tool_call:
                    LOG.info("🛑 Final synthesis complete.")
                    current_stage = AgentStage.SYNTHESIS
                    break

                LOG.info("📤 Tool result added. Continuing synthesis loop.")

            return self._build_success_response(
                final_response_text,
                current_history,
                route_data,
                sustainability_data
            )

        except AgentExecutionError as e:
            LOG.error(f"❌ Agent failed at stage: {e.stage.value}", exc_info=True)
            return self._build_failure_response(
                e.stage,
                current_history,
                route_data,
                sustainability_data
            )

        except Exception as e:
            LOG.critical("🔥 Unhandled agent failure", exc_info=True)
            return self._build_failure_response(
                AgentStage.SYNTHESIS,
                current_history,
                route_data,
                sustainability_data
            )

    # -------------------------
    # Response builders
    # -------------------------

    def _build_success_response(
        self,
        final_response_text,
        history,
        route_data,
        sustainability_data
    ):
        serializable_history = self._serialize_history(history)
        
        # CLEAN the response - remove any instruction artifacts
        clean_response = self._clean_response_text(final_response_text)

        return {
            "agent_response": clean_response or "Route optimization complete.",
            "history": serializable_history,
            "route_data": route_data,
            "map_context": route_data.get("polyline") if route_data else None,
            "sustainability_data": sustainability_data,
            "full_details": final_response_text,
            "metadata": {
                "status": "OK",
                "has_full_details": bool(final_response_text)
            }
        }
        
    def _clean_response_text(self, text):
        """Remove instruction artifacts and internal reasoning from response"""
        if not text:
            return ""
        
        # Remove lines that contain instruction keywords
        lines = text.split('\n')
        cleaned_lines = []
        
        for line in lines:
            # Skip lines containing instruction artifacts
            if any(keyword in line.lower() for keyword in [
                'my reasoning:',
                'phase 1',
                'phase 2',
                'instructions',
                'wait,',
                'hmm,',
                'actually,',
                'let me',
                'i\'m thinking',
                'i will now',
                'let\'s stick',
                'looking at the conversation'
            ]):
                continue
            cleaned_lines.append(line)
        
        return '\n'.join(cleaned_lines).strip()

    def _build_failure_response(
        self,
        stage: AgentStage,
        history,
        route_data,
        sustainability_data
    ):
        serializable_history = self._serialize_history(history)

        if stage == AgentStage.LLM:
            message = (
                "Route computed successfully, but the reasoning engine is temporarily unavailable."
                if route_data
                else "The route planning assistant is temporarily unavailable."
            )

        elif stage == AgentStage.ROUTING:
            message = "The routing engine is temporarily unavailable."

        elif stage == AgentStage.SUSTAINABILITY:
            message = (
                "Route computed successfully, but sustainability analysis is temporarily unavailable."
                if route_data
                else "The route planning assistant is temporarily unavailable."
            )

        else:
            message = "The route planning assistant encountered an internal error."

        return {
            "agent_response": message,
            "history": serializable_history,
            "route_data": route_data,
            "map_context": route_data.get("polyline") if route_data else None,
            "sustainability_data": sustainability_data,
            "metadata": {
                "status": "DEGRADED",
                "failure_stage": stage.value
            }
        }

    # -------------------------
    # History serialization
    # -------------------------

    def _serialize_history(self, history):
        serializable_history = []

        for entry in history:
            if hasattr(entry, "to_dict"):
                serializable_history.append(entry.to_dict())
            elif isinstance(entry, dict):
                serializable_history.append(entry)
            else:
                try:
                    serializable_history.append(entry.model_dump(mode="json"))
                except Exception:
                    serializable_history.append(str(entry))

        return serializable_history

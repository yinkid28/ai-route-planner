import json
import time
from backend.lambda_functions.agent_core.llm.gemini_client import GeminiClient
from backend.lambda_functions.agent_core.tool_orchestrator import ToolOrchestrator
from backend.shared.logger import LOG

class TravelAgent:
    def __init__(self, session_id):
        self.llm = GeminiClient()
        self.tools = ToolOrchestrator()
        self.session_id = session_id
        self.max_iterations = 5 

    def process_request(self, user_input, history=None):
        """
        Reasoning loop for the Global Route Optimizer.
        Handles Gemini 3 'Thought' parts and multi-turn tool calling.
        """
        current_history = history or []

        # Add the actual user request
        current_history.append({"role": "user", "parts": [{"text": user_input}]})
        
        route_data = None
        sustainability_data = None
        final_response_text = ""
        
        iteration = 0
        while iteration < self.max_iterations:
            iteration += 1
            LOG.info(f"🔄 Starting iteration {iteration}")
            
            # 1. Call Gemini SDK
            response_dict = self.llm.get_chat_response(current_history)
            
            if not response_dict or not response_dict.get("candidate"):
                LOG.error("No response from Gemini")
                return {
                    "agent_response": "The routing engine is unresponsive.", 
                    "history": current_history,
                    "route_data": None,
                    "map_context": None
                }

            model_content = response_dict["candidate"].content
            tool_result = response_dict.get("tool_result")
            tool_name = response_dict.get("tool_name")
            
            # Store tool results
            if tool_result:
                if tool_name == "get_route":
                    route_data = tool_result
                elif tool_name == "analyze_sustainability":
                    sustainability_data = tool_result
            
            # 2. Extract parts (Gemini 3 may return 'text', 'thought', or 'function_call')
            parts = model_content.parts
            LOG.info(f"Iteration {iteration}: Received {len(parts)} parts.")
            
            # Save the model's full content (including thoughts/signatures) to history
            current_history.append(model_content)
            
            has_tool_call = False
            iteration_text = ""

            for part in parts:
                # Handle Text
                if hasattr(part, 'text') and part.text:
                    iteration_text += part.text
                
                # Handle Tool Calls
                if hasattr(part, 'function_call') and part.function_call:
                    has_tool_call = True
                    call = part.function_call
                    LOG.info(f"🔧 Executing tool: {call.name}")
                    
                    result = self.tools.execute_tool(call.name, call.args, self.session_id)
                    
                    # Pass the tool result back in the next turn
                    current_history.append({
                        "role": "user", 
                        "parts": [{
                            "function_response": {
                                "name": call.name,
                                "response": result or {"status": "error", "message": "Tool timeout"}
                            }
                        }]
                    })

            # If the model provided text, accumulate it
            if iteration_text:
                final_response_text += iteration_text
                LOG.info(f"✅ Captured text from iteration {iteration}")

            # 3. Decide whether to continue or finish
            if not has_tool_call:
                LOG.info("🛑 No more tool calls detected. Ending loop.")
                break
            else:
                LOG.info("📤 Tool call processed. Continuing to next turn for synthesis.")
                continue

        # 4. SECURE SERIALIZATION (Ensure Pydantic objects are dicts for JSON)
        serializable_history = []
        for entry in current_history:
            if hasattr(entry, "to_dict"):
                serializable_history.append(entry.to_dict())
            elif hasattr(entry, "model_dump"):
                serializable_history.append(entry.model_dump(mode='json'))
            else:
                serializable_history.append(entry)

        # 5. Return structured data
        return {
            "agent_response": final_response_text or "Route optimization complete.",
            "history": serializable_history,
            "route_data": route_data,
            "map_context": route_data.get("polyline") if route_data else None,
            "sustainability_data": sustainability_data
        }
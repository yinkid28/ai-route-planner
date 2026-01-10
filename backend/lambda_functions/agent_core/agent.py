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
        Ensures tools are called and results are serialized for AWS/React.
        """
        current_history = history or []

        # Add the actual user request
        current_history.append({"role": "user", "parts": [{"text": user_input}]})
        
        # Track tool results AND final response text
        route_data = None
        sustainability_data = None
        final_response_text = None
        
        iteration = 0
        while iteration < self.max_iterations:
            iteration += 1
            LOG.info(f"🔄 Starting iteration {iteration}")
            
            # 2. Call Gemini SDK - NOW RETURNS A DICTIONARY
            response_dict = self.llm.get_chat_response(current_history)
            
            if not response_dict or not response_dict.get("candidate"):
                LOG.error("No response from Gemini")
                return {
                    "agent_response": "The routing engine is unresponsive.", 
                    "history": current_history,
                    "route_data": None,
                    "map_context": None
                }

            # 3. Extract the candidate and tool result
            model_content = response_dict["candidate"]
            tool_result = response_dict.get("tool_result")
            tool_name = response_dict.get("tool_name")
            
            LOG.info(f"Tool name: {tool_name}, Tool result exists: {tool_result is not None}")
            
            # Store tool results for final response
            if tool_result:
                if tool_name == "get_route":
                    route_data = tool_result
                    LOG.info(f"✅ Stored route_data")
                elif tool_name == "analyze_sustainability":
                    sustainability_data = tool_result
                    LOG.info(f"✅ Stored sustainability_data")
            
            # 4. Handle Tool Calls via model_dump for safe access
            parts = getattr(model_content, 'parts', [])
            LOG.info(f"Number of parts in response: {len(parts)}")
            
            tool_calls = [p.function_call for p in parts if getattr(p, 'function_call', None)]
            LOG.info(f"Number of tool calls detected: {len(tool_calls)}")
            
            # Save the model's response to history immediately
            current_history.append(model_content)
            
            if tool_calls:
                LOG.info(f"🔧 Processing {len(tool_calls)} tool call(s)")
                tool_responses_parts = []
                for call in tool_calls:
                    # Execute tool via tool_orchestrator
                    result = self.tools.execute_tool(call.name, call.args, self.session_id)
                    
                    tool_responses_parts.append({
                        "function_response": {
                            "name": call.name,
                            "response": result or {"status": "error", "message": "Tool timeout"}
                        }
                    })
                
                # Feedback loop: Pass tool data back to AI for final "Optimization"
                current_history.append({"role": "user", "parts": tool_responses_parts})
                LOG.info("📤 Tool results sent back to Gemini, continuing to next iteration")
                continue  # ✅ Go to next iteration to get the detailed response
            
            # 5. ✅ Extract text (no more tool calls, this is the final response)
            LOG.info(f"📝 No tool calls detected. Extracting final text from {len(parts)} parts")
            
            text_from_parts = "".join([p.text for p in parts if getattr(p, 'text', None)])
            LOG.info(f"Extracted text length: {len(text_from_parts)}")
            
            if text_from_parts:
                LOG.info(f"Text preview (first 200 chars): {text_from_parts[:200]}")
                final_response_text = text_from_parts
                LOG.info(f"✅ Captured final response (total length: {len(text_from_parts)} characters)")
            else:
                LOG.warning("⚠️ No text found in parts! Parts content:")
                for i, part in enumerate(parts):
                    LOG.warning(f"  Part {i}: {type(part)} - has text attr: {hasattr(part, 'text')}")
            
            # Break out of loop since we have the final answer
            LOG.info("🛑 Breaking out of loop")
            break

        # 6. SECURE SERIALIZATION (moved outside while loop)
        LOG.info("📦 Serializing history")
        serializable_history = []
        for entry in current_history:
            if hasattr(entry, "to_dict"):
                serializable_history.append(entry.to_dict())
            elif hasattr(entry, "model_dump"):
                dump = entry.model_dump(mode='json')
                serializable_history.append(dump.get("content", dump))
            else:
                serializable_history.append(entry)

        # 7. Return with structured route data for frontend
        LOG.info(f"📤 Returning response. Final text exists: {final_response_text is not None}, Route data exists: {route_data is not None}")
        
        return {
            "agent_response": final_response_text or "Route optimization complete.",
            "history": serializable_history,
            "route_data": route_data,
            "map_context": route_data.get("polyline") if route_data else None,
            "sustainability_data": sustainability_data
        }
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
        
        # Grounding instruction to ensure the AI uses your tools
        self.system_instruction = (
            "You are the Global Route Optimizer AI. Mission: time-efficient, cost-effective, sustainable routes.\n"
            "1. MULTI-MODAL: Compare at least two methods.\n"
            "2. SUSTAINABILITY: Use the 'analyze_sustainability' tool for every route.\n"
            "3. DATA: Use 'get_route' for distances. Present: 'Recommended', 'Alternative', 'Insights'."
        )

    def process_request(self, user_input, history=None):
        """
        Reasoning loop for the Global Route Optimizer.
        Ensures tools are called and results are serialized for AWS/React.
        """
        current_history = history or []
        
        # 1. PERSONA INJECTION (Only on the very first turn of a new session)
        if not current_history:
            current_history.append({"role": "user", "parts": [{"text": self.system_instruction}]})
            current_history.append({"role": "model", "parts": [{"text": "Optimizer initialized."}]})

        # Add the actual user request
        current_history.append({"role": "user", "parts": [{"text": user_input}]})
        
        # Track tool results to pass to frontend
        route_data = None
        sustainability_data = None
        
        iteration = 0
        while iteration < self.max_iterations:
            iteration += 1
            
            # 2. Call Gemini SDK - NOW RETURNS A DICTIONARY
            response_dict = self.llm.get_chat_response(current_history)
            
            if not response_dict or not response_dict.get("candidate"):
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
            
            # Store tool results for final response
            if tool_result:
                if tool_name == "get_route":
                    route_data = tool_result
                elif tool_name == "analyze_sustainability":
                    sustainability_data = tool_result
            
            # 4. Handle Tool Calls via model_dump for safe access
            parts = getattr(model_content, 'parts', [])
            tool_calls = [p.function_call for p in parts if getattr(p, 'function_call', None)]
            
            # Save the model's response to history immediately
            current_history.append(model_content)
            
            if tool_calls:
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
                continue 
            
            # 5. Final Response Extraction
            final_text = "".join([p.text for p in parts if getattr(p, 'text', None)])
            
            # 6. SECURE SERIALIZATION (Preventing NoneType/Pydantic Errors)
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
            return {
                "agent_response": final_text or "Route optimization complete.",
                "history": serializable_history,
                "route_data": route_data,  # ✅ Contains distance, duration, polyline
                "map_context": route_data.get("polyline") if route_data else None,  # ✅ Polyline for map
                "sustainability_data": sustainability_data
            }

        return {
            "agent_response": "Request too complex. Please try a simpler route.",
            "history": current_history,
            "route_data": None,
            "map_context": None
        }
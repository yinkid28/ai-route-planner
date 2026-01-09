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
        
        iteration = 0
        while iteration < self.max_iterations:
            iteration += 1
            
            # 2. Call Gemini SDK
            model_content = self.llm.get_chat_response(current_history)
            
            if not model_content:
                return {"agent_response": "The routing engine is unresponsive.", "history": current_history}

            # 3. Handle Tool Calls via model_dump for safe access
            # We check for parts that contain function_calls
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
            
            # 4. Final Response Extraction
            final_text = "".join([p.text for p in parts if getattr(p, 'text', None)])
            
            # 5. SECURE SERIALIZATION (Preventing NoneType/Pydantic Errors)
            # This ensures the history can be saved in DynamoDB or sent to React
            serializable_history = []
            for entry in current_history:
                if hasattr(entry, "to_dict"): # Check for Gemini SDK native dict method
                    serializable_history.append(entry.to_dict())
                elif hasattr(entry, "model_dump"): # Check for Pydantic v2
                    dump = entry.model_dump(mode='json')
                    serializable_history.append(dump.get("content", dump))
                else:
                    serializable_history.append(entry)

            return {
                "agent_response": final_text or "Route optimization complete.",
                "history": serializable_history
            }

        return {
            "agent_response": "Request too complex. Please try a simpler route.",
            "history": current_history
        }
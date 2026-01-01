import json
import time

from backend.lambda_functions.agent_core.llm.gemini_client import GeminiClient
from backend.lambda_functions.agent_core.tool_orchestrator import ToolOrchestrator
from backend.shared.logger import AgentLogger

class TravelAgent:
    def __init__(self, session_id):
        self.llm = GeminiClient()
        self.tools = ToolOrchestrator()
        self.session_id = session_id
        self.max_iterations = 5 

    def process_request(self, user_input, history=None):
        """
        Reasoning loop that preserves Gemini 3 Thought Signatures and sanitizes 
        history for multi-turn Pydantic validation.
        """
        # 1. Initialize history with the new user message
        current_history = history or []
        current_history.append({"role": "user", "parts": [{"text": user_input}]})
        
        iteration = 0
        while iteration < self.max_iterations:
            iteration += 1
            
            # 2. Call Gemini (History preserves the 'Thought Chain')
            model_content = self.llm.get_chat_response(current_history)
            
            if not model_content:
                return {"agent_response": "I couldn't reach the brain.", "error": "LLM_REACH_FAILURE"}

            # 3. Save the model's turn (contains hidden signatures)
            current_history.append(model_content)
            
            # 4. Check for Function Calls (Correct path: content.parts)
            # Candidate -> Content -> Parts
            tool_calls = [p.function_call for p in model_content.content.parts if p.function_call]
            
            if tool_calls:
                tool_responses_parts = []
                for call in tool_calls:
                    print(f"   > Agent calling tool: {call.name}")
                    
                    # Execute tool via orchestrator
                    result = self.tools.execute_tool(call.name, call.args, self.session_id)
                    
                    # 5. Build the FunctionResponse part
                    tool_responses_parts.append({
                        "function_response": {
                            "name": call.name,
                            "response": result
                        }
                    })
                
                # 6. Append tool results to history and loop back
                current_history.append({"role": "user", "parts": tool_responses_parts})
                continue 
            
            # 7. Extract final text response
            final_text = "".join([p.text for p in model_content.content.parts if p.text])
            
            # 8. REFINED FIX: Sanitized Serialization Loop
            # This prevents "Extra inputs not permitted" errors in Turn 2
            serializable_history = []
            for entry in current_history:
                if hasattr(entry, "model_dump"):
                    # SDK Objects: Candidate / Content
                    dump = entry.model_dump(mode='json')
                    
                    # CRITICAL: Extract ONLY the content block (role/parts). 
                    # Removing metadata like 'finish_reason' stops the Pydantic 143 errors.
                    if "content" in dump:
                        serializable_history.append(dump["content"])
                    else:
                        serializable_history.append(dump)
                else:
                    # Already a dict (like our manual user/tool messages)
                    serializable_history.append(entry)

            AgentLogger.log_tool_usage("agent_loop_complete", self.session_id, 0)
            
            return {
                "agent_response": final_text,
                "history": serializable_history, 
                "error": "None"
            }

        return {
            "agent_response": "Maximum reasoning steps reached.",
            "error": "Max iterations reached"
        }
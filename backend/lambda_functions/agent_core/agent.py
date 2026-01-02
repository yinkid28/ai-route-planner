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
        
        # --- LOGIC DEFINITION: The Optimizer Framework ---
        # This forces Gemini to act as an Optimizer, not just a chatbot.
        self.system_instruction = (
            "You are the Global Route Optimizer AI. Your mission is to assist travelers "
            "by finding the most time-efficient, cost-effective, and sustainable routes.\n\n"
            "OPERATING PROCEDURES:\n"
            "1. MULTI-MODAL COMPARISON: Always compare at least two travel methods (e.g., Rail vs. Air).\n"
            "2. SUSTAINABILITY: Provide an estimated 'Green Score' or CO2 impact for each segment.\n"
            "3. DATA INTEGRITY: Use available tools to verify distances and hub locations.\n"
            "4. OUTPUT FORMAT: Present your final plan with: 'Recommended Route', 'Alternative Option', "
            "and 'Sustainability Insights'."
        )

    def process_request(self, user_input, history=None):
        """
        Reasoning loop that implements the Global Route Optimizer logic.
        Uses a system instruction to ground the model and tool-calling for data accuracy.
        """
        # 1. Initialize history and inject the Optimizer Persona if this is Turn 1
        current_history = history or []
        
        if not current_history:
            # We seed the conversation with the System Instruction
            current_history.append({"role": "user", "parts": [{"text": self.system_instruction}]})
            current_history.append({"role": "model", "parts": [{"text": "Optimizer initialized. Standing by for travel parameters."}]})

        # Add the actual user request
        current_history.append({"role": "user", "parts": [{"text": user_input}]})
        
        iteration = 0
        while iteration < self.max_iterations:
            iteration += 1
            
            # 2. Call Gemini (Preserving the Thought Chain)
            model_content = self.llm.get_chat_response(current_history)
            
            if not model_content:
                return {"agent_response": "I couldn't reach the brain.", "error": "LLM_REACH_FAILURE"}

            # 3. Save the model's turn
            current_history.append(model_content)
            
            # 4. Handle Function/Tool Calls
            # Gemini decides if it needs 'Route Data' before optimizing
            tool_calls = [p.function_call for p in model_content.content.parts if p.function_call]
            
            if tool_calls:
                tool_responses_parts = []
                for call in tool_calls:
                    print(f"   > Optimizer calling tool: {call.name}")
                    
                    # Execute tool via orchestrator (e.g., getting real distance/CO2)
                    result = self.tools.execute_tool(call.name, call.args, self.session_id)
                    
                    # Build the FunctionResponse part
                    tool_responses_parts.append({
                        "function_response": {
                            "name": call.name,
                            "response": result
                        }
                    })
                
                # Append tool results to history and loop back for "Optimization" phase
                current_history.append({"role": "user", "parts": tool_responses_parts})
                continue 
            
            # 5. Extract final text response once all tools are resolved
            final_text = "".join([p.text for p in model_content.content.parts if p.text])
            
            # 6. Serialization Loop (Your fix for Pydantic/AWS JSON issues)
            serializable_history = []
            for entry in current_history:
                if hasattr(entry, "model_dump"):
                    dump = entry.model_dump(mode='json')
                    if "content" in dump:
                        serializable_history.append(dump["content"])
                    else:
                        serializable_history.append(dump)
                else:
                    serializable_history.append(entry)

            AgentLogger.log_tool_usage("agent_loop_complete", self.session_id, 0)
            
            return {
                "agent_response": final_text,
                "history": serializable_history, 
                "error": "None"
            }

        return {
            "agent_response": "The optimization took too many steps. Please simplify your request.",
            "error": "Max iterations reached"
        }
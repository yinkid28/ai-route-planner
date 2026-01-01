import json
from backend.lambda_functions.tools.google_maps_tool.handler import handle_tool_call

class ToolOrchestrator:
    def __init__(self):
        # Register tools here
        self.registry = {
            "get_route": handle_tool_call
        }

    def execute_tool(self, tool_name: str, params: dict):
        tool_func = self.registry.get(tool_name)
        if not tool_func:
            return {"status": "error", "message": f"Tool {tool_name} not found"}

        try:
            # Call the handler
            result = tool_func(tool_name, params)

            # If the handler already returned a dictionary, return it directly
            if isinstance(result, dict):
                return result
            
            # Only parse if it's a non-empty string
            if isinstance(result, str) and result.strip():
                return json.loads(result)
            
            return {"status": "error", "message": "Tool returned invalid format"}
            
        except Exception as e:
            return {"status": "error", "message": f"Orchestrator error: {str(e)}"}
import json
import time
from backend.shared.logger import AgentLogger
from backend.lambda_functions.tools.google_maps_tool.directions import DirectionsManager
from backend.lambda_functions.tools.web_search_tool.handler import handle_web_search

class ToolOrchestrator:
    def __init__(self):
        # Persistent instance of our v2-compatible manager
        self.directions_manager = DirectionsManager()
        
        # Mapping Gemini tool names to our internal Python handlers
        self.registry = {
            "get_route": self.directions_manager.get_route,
            "search_local_context": handle_web_search
        }

    def execute_tool(self, tool_name: str, params: dict, session_id: str = "internal_test"):
        """
        Executes a registered tool with timing, logging, and global param mapping.
        """
        tool_func = self.registry.get(tool_name)
        if not tool_func:
            AgentLogger.log_error(f"Missing Tool: {tool_name}", session_id)
            return {"status": "error", "message": f"Tool {tool_name} not found"}

        start_time = time.time()
        
        try:
            # 1. Global Parameter Preparation
            # Normalizing Gemini's labels into standard v2 Routes parameters
            if tool_name == "get_route":
                call_params = {
                    "origin": params.get("origin"),
                    "destination": params.get("destination"),
                    "waypoints": params.get("waypoints") or params.get("intermediates"),
                    "mode": params.get("mode", "DRIVE"),
                    "units": params.get("units", "METRIC")
                }
                result = tool_func(**call_params)
            else:
                # For web_search and others, pass params dict directly
                result = tool_func(params)

            # 2. Performance Tracking
            duration = time.time() - start_time
            AgentLogger.log_tool_usage(tool_name, session_id, duration, success=True)

            # 3. Structural Validation
            if isinstance(result, dict):
                return result
            
            return {"status": "error", "message": "Tool returned non-dictionary format"}

        except Exception as e:
            AgentLogger.log_error(f"Execution Failed: {tool_name}", session_id, str(e))
            return {"status": "error", "message": f"Orchestrator error: {str(e)}"}
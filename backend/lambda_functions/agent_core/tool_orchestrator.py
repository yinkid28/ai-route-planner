import json
import time
from backend.shared.logger import AgentLogger
from backend.lambda_functions.tools.google_maps_tool.directions import DirectionsManager
from backend.lambda_functions.tools.web_search_tool.handler import handle_web_search

class SustainabilityAnalyzer:
    """
    Internal logic for the Global Route Optimizer to calculate CO2 impact.
    Based on average kg CO2e per passenger kilometer (2024-2025 data).
    """
    @staticmethod
    def calculate_co2(mode: str, distance_km: float) -> dict:
        # Standard factors: kg CO2e per passenger km
        # Rail and Bus remain the greenest options
        factors = {
            "FLIGHT": 0.255,     # Includes radiative forcing for air travel
            "DRIVE": 0.171,      # Average petrol passenger vehicle
            "TRAIN": 0.035,      # High-speed electric rail
            "BUS": 0.027         # Long-distance coach
        }
        
        mode_upper = mode.upper()
        # Default to generic transit if mode is unrecognized
        factor = factors.get(mode_upper, 0.12) 
        
        total_co2 = round(distance_km * factor, 2)
        
        # Logic for Sustainability Rating
        rating = "Green Choice" if factor < 0.05 else "Moderate Impact" if factor < 0.2 else "High Impact"
        
        return {
            "mode": mode_upper,
            "distance_km": distance_km,
            "total_co2_kg": total_co2,
            "sustainability_rating": rating,
            "insight": f"Travel by {mode_upper} emits approximately {total_co2}kg of CO2 for this trip."
        }

class ToolOrchestrator:
    def __init__(self):
        # Persistent instances of our specialized managers
        self.directions_manager = DirectionsManager()
        self.sustainability = SustainabilityAnalyzer()
        
        # Registry maps Gemini tool names to our internal Python methods
        self.registry = {
            "get_route": self.directions_manager.get_route,
            "search_local_context": handle_web_search,
            "analyze_sustainability": self.sustainability.calculate_co2
        }

    def execute_tool(self, tool_name: str, params: dict, session_id: str = "internal_test"):
        """
        Orchestrates tool execution by normalizing Gemini's inputs and tracking performance.
        """
        tool_func = self.registry.get(tool_name)
        if not tool_func:
            AgentLogger.log_error(f"Missing Tool: {tool_name}", session_id)
            return {"status": "error", "message": f"Tool {tool_name} not found"}

        start_time = time.time()
        
        try:
            # 1. Logic-based Parameter Mapping
            if tool_name == "get_route":
                call_params = {
                    "origin": params.get("origin"),
                    "destination": params.get("destination"),
                    "waypoints": params.get("waypoints") or params.get("intermediates"),
                    "mode": params.get("mode", "DRIVE"),
                    "units": params.get("units", "METRIC")
                }
                result = tool_func(**call_params)
            
            elif tool_name == "analyze_sustainability":
                # Ensure distance is a float even if Gemini passes it as a string
                dist = params.get("distance_km", 0)
                try:
                    dist_float = float(dist)
                except (ValueError, TypeError):
                    dist_float = 0.0
                    
                result = tool_func(
                    mode=params.get("mode", "DRIVE"),
                    distance_km=dist_float
                )
            else:
                # Default direct pass for web_search or other dictionary-based tools
                result = tool_func(params)

            # 2. Performance Tracking & Logging
            duration = time.time() - start_time
            AgentLogger.log_tool_usage(tool_name, session_id, duration, success=True)

            # 3. Final Validation
            if isinstance(result, (dict, list)):
                return result
            
            return {"status": "error", "message": "Tool returned non-serializable format"}

        except Exception as e:
            AgentLogger.log_error(f"Execution Failed: {tool_name}", session_id, str(e))
            return {"status": "error", "message": f"Orchestrator logic error: {str(e)}"}
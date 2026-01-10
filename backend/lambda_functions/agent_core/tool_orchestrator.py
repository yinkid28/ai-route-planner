import json
import time
import os

# Aligning imports with your specific folder structure
from backend.shared.logger import LOG
from backend.lambda_functions.tools.google_maps_tool.directions import DirectionsManager
from backend.lambda_functions.tools.web_search_tool.handler import handle_web_search

class SustainabilityAnalyzer:
    """
    Internal logic for the Global Route Optimizer to calculate CO2 impact.
    Uses 2024-2025 emission factors (kg CO2e per passenger km).
    """
    @staticmethod
    def calculate_co2(mode: str, distance_km: float) -> dict:
        factors = {
            "FLIGHT": 0.255,   # High altitude forcing included
            "DRIVE": 0.171,    # Average petrol car
            "TRAIN": 0.035,    # Electric rail
            "BUS": 0.027,      # Standard coach/BRT
            "WALK": 0.0,       # Zero emissions
            "BICYCLE": 0.0     # Zero emissions
        }
        
        mode_upper = mode.upper()
        # Default to a moderate transit factor if unrecognized
        factor = factors.get(mode_upper, 0.08) 
        
        total_co2 = round(distance_km * factor, 2)
        
        # UI Rating Logic for the React 'Green Choice' badge
        rating = "Green Choice" if factor < 0.05 else "Moderate Impact" if factor < 0.2 else "High Impact"
        
        return {
            "mode": mode_upper,
            "distance_km": distance_km,
            "total_co2_kg": total_co2,
            "sustainability_rating": rating,
            "insight": f"Choosing {mode_upper} saves significant CO2 compared to driving." if rating == "Green Choice" else "This route has a standard carbon footprint."
        }

class ToolOrchestrator:
    def __init__(self):
        #self.directions_manager = DirectionsManager()
        self.sustainability = SustainabilityAnalyzer()
        
        # Registry maps Gemini tool names to internal methods
        self.registry = {
            "get_route": DirectionsManager.calculate_route,
            "search_local_context": handle_web_search,
            "analyze_sustainability": self.sustainability.calculate_co2
        }

    def execute_tool(self, tool_name: str, params: dict, session_id: str = "default"):
        """
        Executes the tool requested by Gemini and ensures data is serializable.
        """
        tool_func = self.registry.get(tool_name)
        if not tool_func:
            LOG.error(f"Tool {tool_name} not found in registry.")
            return {"status": "error", "message": f"Tool {tool_name} unknown"}

        start_time = time.time()
        
        try:
            # 1. Parameter Normalization for Gemini 3
            if tool_name == "get_route":
                result = tool_func(
                    origin=params.get("origin"),
                    destination=params.get("destination"),
                    mode=params.get("mode", "DRIVE").upper()
                )
            
            elif tool_name == "analyze_sustainability":
                # Ensure we handle numeric conversion from LLM strings
                try:
                    dist = float(params.get("distance_km", 0))
                except:
                    dist = 0.0
                result = tool_func(mode=params.get("mode", "BUS"), distance_km=dist)
                
            else:
                result = tool_func(params)

            # 2. Logging for CloudWatch
            duration = round(time.time() - start_time, 3)
            LOG.info(f"Tool {tool_name} executed in {duration}s", extra={"session_id": session_id})

            return result

        except Exception as e:
            LOG.error(f"Execution Error in {tool_name}: {str(e)}")
            return {"status": "error", "message": str(e)}
from typing import Dict, Any, List
from backend.lambda_functions.tools.google_maps_tool.directions import DirectionsManager
from backend.shared.logger import LOG

class TransitHandler:
    """
    Handles specialized public transit routing.
    In Python 3.11, we use explicit type hinting for better team clarity.
    """
    def __init__(self):
        self.maps = DirectionsManager()

    def get_transit_itinerary(self, origin: str, destination: str) -> Dict[str, Any]:
        LOG.info(f"Fetching transit options from {origin} to {destination}")
        
        # Route using TRANSIT mode
        result = self.maps.get_route(origin, destination, mode="TRANSIT")
        
        if result.get("status") == "success":
            # Add transit-specific metadata for the UI
            result["transit_provider"] = "Local Transit Authority"
            result["recommendation"] = "Take this for the lowest urban carbon footprint."
            return result
            
        return {"status": "error", "message": "No transit routes available for this area."}
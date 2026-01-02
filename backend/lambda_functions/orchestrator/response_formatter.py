from backend.shared.utils import format_distance, format_duration, decode_polyline

class ResponseFormatter:
    """
    Finalizes the Global Route Optimizer payload. 
    Merges Maps data and Sustainability metrics for the React RouteCard.
    """
    @staticmethod
    def format_final_response(agent_output, session_state):
        history = agent_output.get("history", [])
        
        # 1. Logic: Extract BOTH Route and Sustainability Data from history
        route_info = {}
        sustainability_info = {}

        # Search backward through history for tool outputs
        for turn in reversed(history):
            if turn.get("role") == "user":
                for part in turn.get("parts", []):
                    func_res = part.get("function_response", {})
                    name = func_res.get("name")
                    
                    if name == "get_route" and not route_info:
                        route_info = func_res.get("response", {})
                    
                    if name == "analyze_sustainability" and not sustainability_info:
                        sustainability_info = func_res.get("response", {})

        # 2. Extract Geospatial Context (Polyline for maps)
        map_context = None
        if route_info and route_info.get("status") == "success":
            map_context = {
                "polyline_coords": decode_polyline(route_info.get("polyline")),
                "distance": route_info.get("total_distance"),
                "duration": route_info.get("total_duration")
            }

        # 3. Build the 'route_data' object for the React RouteCard
        # We merge info from both tools into one UI-friendly object
        ui_route_data = None
        if route_info or sustainability_info:
            ui_route_data = {
                "mode": sustainability_info.get("mode") or route_info.get("mode", "TRAVEL"),
                "destination": route_info.get("destination", "your destination"),
                "distance_km": sustainability_info.get("distance_km") or route_info.get("total_distance"),
                "total_co2_kg": sustainability_info.get("total_co2_kg", "N/A"),
                "sustainability_rating": sustainability_info.get("sustainability_rating"),
                "insight": sustainability_info.get("insight", "Route calculated by Global Optimizer."),
                "duration": route_info.get("total_duration")
            }

        # 4. Final JSON Package for React
        return {
            "agent_response": agent_output.get("agent_response"), # The AI's conversational text
            "route_data": ui_route_data,        # Triggers the RouteCard
            "map_context": map_context,          # Triggers the Map if you have one
            "session_id": session_state.get("session_id"),
            "history": history, 
            "metadata": {
                "has_optimization": ui_route_data is not None,
                "timestamp": session_state.get("last_updated")
            }
        }

    @staticmethod
    def format_error_response(message, session_id):
        return {
            "agent_response": "I encountered an issue while optimizing your trip. Please try again.",
            "error_detail": message,
            "session_id": session_id,
            "route_data": None
        }
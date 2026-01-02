from backend.shared.utils import format_distance, format_duration, decode_polyline

class ResponseFormatter:
    """
    Finalizes the Global Route Optimizer payload. 
    Merges Maps data and Sustainability metrics for the React RouteCard.
    """
    @staticmethod
    def format_final_response(agent_output, session_state):
        # Safety Check: Ensure agent_output and history exist
        if not agent_output:
            agent_output = {}
        
        history = agent_output.get("history") or []
        
        # 1. Logic: Extract BOTH Route and Sustainability Data from history
        route_info = {}
        sustainability_info = {}

        # Search backward through history for tool outputs
        for turn in reversed(history):
            if not turn or not isinstance(turn, dict):
                continue
            
            # Gemini tool responses are often linked to 'user' or 'function' roles
            role = turn.get("role")
            if role in ["user", "function"]:
                parts = turn.get("parts") or []
                for part in parts:
                    if not part or not isinstance(part, dict):
                        continue
                        
                    func_res = part.get("function_response")
                    if not func_res:
                        continue
                        
                    name = func_res.get("name")
                    # Safely get the response dictionary
                    resp_content = func_res.get("response") or {}
                    
                    if name == "get_route" and not route_info:
                        route_info = resp_content
                    
                    if name == "analyze_sustainability" and not sustainability_info:
                        sustainability_info = resp_content

        # 2. Extract Geospatial Context (Polyline for maps)
        map_context = None
        if route_info and route_info.get("status") == "success":
            polyline = route_info.get("polyline")
            map_context = {
                # Only decode if polyline exists to avoid another NoneType error
                "polyline_coords": decode_polyline(polyline) if polyline else [],
                "distance": route_info.get("total_distance"),
                "duration": route_info.get("total_duration")
            }

        # 3. Build the 'route_data' object for the React RouteCard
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
            "agent_response": agent_output.get("agent_response", "Optimization complete."),
            "route_data": ui_route_data,
            "map_context": map_context,
            "session_id": session_state.get("session_id") if session_state else "unknown",
            "history": history, 
            "metadata": {
                "has_optimization": ui_route_data is not None,
                "timestamp": session_state.get("last_updated") if session_state else None
            }
        }
from backend.shared.utils import format_distance, format_duration, decode_polyline

class ResponseFormatter:
    """
    Standardizes the final output sent to the Frontend.
    Converts raw agent logic into structured UI data.
    """
    @staticmethod
    def format_final_response(agent_output, session_state):
        """
        Structures the payload for the React/Next.js frontend.
        """
        # 1. Identify if a route was generated in this turn
        # We look into the most recent tool results stored in history
        route_data = None
        history = agent_output.get("history", [])
        
        # Search backward for the last successful 'get_route' response
        for turn in reversed(history):
            if turn.get("role") == "user":
                for part in turn.get("parts", []):
                    func_res = part.get("function_response", {})
                    if func_res.get("name") == "get_route":
                        route_data = func_res.get("response", {})
                        break

        # 2. Extract and format geospatial data if available
        map_data = None
        if route_data and route_data.get("status") == "success":
            map_data = {
                "polyline_coords": decode_polyline(route_data.get("polyline")),
                "distance": route_data.get("total_distance"),
                "duration": route_data.get("total_duration"),
                "legs": route_data.get("legs", [])
            }

        # 3. Build the clean final JSON package
        return {
            "ui_message": agent_output.get("agent_response"),
            "map_context": map_data,
            "session_id": session_state.get("session_id"),
            "history": history,  # Needed for the next turn's Thought Signature
            "metadata": {
                "has_map": map_data is not None,
                "timestamp": session_state.get("last_updated")
            }
        }

    @staticmethod
    def format_error_response(message, session_id):
        """Standardized error format for UI consumption."""
        return {
            "ui_message": "I encountered an issue while planning your trip. Please try again.",
            "error_detail": message,
            "session_id": session_id,
            "map_context": None
        }
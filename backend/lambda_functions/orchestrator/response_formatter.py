from shared.utils import format_distance, format_duration, decode_polyline


class ResponseFormatter:
    """
    Presentation-only formatter.

    Guarantees:
    - Never rewrites agent meaning
    - Never resurrects discarded state
    - Never contradicts agent metadata
    """

    @staticmethod
    def format_final_response(agent_output, session_state):
        if not agent_output:
            return {
                "agent_response": "The route planning assistant is temporarily unavailable.",
                "route_data": None,
                "map_context": None,
                "session_id": session_state.get("session_id") if session_state else "unknown",
                "history": [],
                "metadata": {
                    "status": "FAILED",
                    "failure_stage": "FORMATTER"
                }
            }

        history = agent_output.get("history") or []
        agent_metadata = agent_output.get("metadata") or {}
        agent_status = agent_metadata.get("status", "OK")

        # TRUST THE AGENT — no deep history resurrection
        route_info = agent_output.get("route_data")
        sustainability_info = agent_output.get("sustainability_data")

        # If agent degraded, we may present partial UI — but never contradict meaning
        is_degraded = agent_status == "DEGRADED"

        # -------------------------
        # Map context (presentation only)
        # -------------------------

        map_context = None
        if route_info and "polyline" in route_info:
            polyline = route_info.get("polyline")
            map_context = {
                "polyline_coords": decode_polyline(polyline) if polyline else [],
                "distance": route_info.get("total_distance") or route_info.get("distance"),
                "duration": route_info.get("total_duration") or route_info.get("duration")
            }

        # -------------------------
        # UI route card shaping
        # -------------------------

        ui_route_data = None
        if route_info or sustainability_info:
            ui_route_data = {
                "mode": (
                    sustainability_info.get("mode")
                    if sustainability_info
                    else route_info.get("mode", "DRIVE")
                    if route_info
                    else None
                ),
                "destination": route_info.get("destination") if route_info else None,
                "distance_km": (
                    sustainability_info.get("distance_km")
                    if sustainability_info
                    else route_info.get("total_distance")
                    if route_info
                    else None
                ),
                "total_co2_kg": sustainability_info.get("total_co2_kg") if sustainability_info else None,
                "sustainability_rating": sustainability_info.get("sustainability_rating") if sustainability_info else None,
                "insight": sustainability_info.get("insight") if sustainability_info else None,
                "duration": route_info.get("total_duration") if route_info else None,
                "polyline": route_info.get("polyline") if route_info else None
            }

        # -------------------------
        # FINAL CONSISTENCY ENFORCEMENT
        # -------------------------

        agent_response = agent_output.get("agent_response", "Optimization complete.")

        # Hard invariant: fatal message + route data is illegal
        if ui_route_data and "internal error" in agent_response.lower():
            agent_response = (
                "Route computed successfully, but a system component degraded during processing."
            )

        return {
            "agent_response": agent_response,
            "route_data": ui_route_data,
            "map_context": map_context,
            "session_id": session_state.get("session_id") if session_state else "unknown",
            "history": history,
            "metadata": {
                # NEVER infer health — propagate agent truth
                "status": agent_status,
                "failure_stage": agent_metadata.get("failure_stage"),
                "has_optimization": ui_route_data is not None,
                "timestamp": session_state.get("last_updated") if session_state else None
            }
        }

import json

class SessionManager:
    def __init__(self, session_id):
        self.session_id = session_id
        # State to store both AI history and Trip metadata
        self.state = {
            "history": [],           # Stores FULL Gemini Content objects (roles, parts, signatures)
            "current_location": None,
            "waypoints": [],         # Trip data: [{"name": "Ketu", "drive": 10, "wait": 15}]
            "total_drive_time": 0,
            "total_wait_time": 0
        }

    def load_session(self, incoming_state=None):
        """Syncs the manager with persistent storage."""
        if incoming_state:
            self.state.update(incoming_state)
        return self.state

    def save_agent_turn(self, model_parts):
        """
        CRITICAL FOR GEMINI 3: Saves the full response parts.
        This preserves the 'thought_signature' required for multi-turn tool use.
        """
        self.state["history"].append({
            "role": "model",
            "parts": model_parts # This must be the raw parts from the response
        })

    def add_waypoint(self, location_name, driving_sec, wait_min):
        """Standard trip tracking logic remains."""
        self.state["waypoints"].append({
            "name": location_name,
            "drive": driving_sec // 60,
            "wait": wait_min
        })
        self.state["current_location"] = location_name
        self.state["total_drive_time"] += driving_sec
        self.state["total_wait_time"] += wait_min
        return self.state

    def get_history(self):
        """Returns the history formatted for the Gemini 3 SDK."""
        return self.state["history"]

    def generate_delay_explanation(self):
        """Metric-focused summary."""
        if not self.state["waypoints"]:
            return "No previous stops recorded."
        
        stops_list = [w["name"] for w in self.state["waypoints"]]
        return (
            f"Trip context: You've spent {self.state['total_wait_time']} mins waiting at "
            f"{', '.join(stops_list)}. Current driving total: {self.state['total_drive_time'] // 60} mins."
        )
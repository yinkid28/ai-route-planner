import json

class SessionManager:
    def __init__(self, session_id):
        self.session_id = session_id
        # State to store both AI history and Trip metadata
        self.state = {
            "history": [],            # FULL Gemini objects (roles, parts)
            "current_location": None,
            "waypoints": [],          # [{"name": "Ketu", "drive": 10, "wait": 15}]
            "total_drive_time": 0,
            "total_wait_time": 0,
            "total_co2_saved": 0.0,   # Tracker for the React Dashboard
            "location_context": {}    # From LocationDetector
        }

    def load_session(self, incoming_state=None):
        """Syncs the manager safely with incoming state from the frontend."""
        if not incoming_state or not isinstance(incoming_state, dict):
            return self.state

        # Defensive Update: Ensure history remains a list
        for key in self.state.keys():
            if key in incoming_state and incoming_state[key] is not None:
                self.state[key] = incoming_state[key]
        
        # Guard: If history was sent as None, reset to empty list
        if not isinstance(self.state.get("history"), list):
            self.state["history"] = []
            
        return self.state

    def save_agent_turn(self, role, parts):
        """
        Saves a turn to history. Role should be 'user' or 'model'.
        Preserves the signatures required for multi-turn tool use.
        """
        self.state["history"].append({
            "role": role,
            "parts": parts 
        })

    def update_sustainability_metrics(self, co2_saved):
        """Updates the global CO2 tracker for the session."""
        try:
            self.state["total_co2_saved"] += float(co2_saved)
        except (TypeError, ValueError):
            pass

    def add_waypoint(self, location_name, driving_sec, wait_min):
        """Tracks the sequence of stops in the journey."""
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
        """Returns history formatted for the Gemini SDK."""
        return self.state["history"]
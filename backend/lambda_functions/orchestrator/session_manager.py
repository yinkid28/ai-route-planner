import json

class SessionManager:
    def __init__(self, session_id):
        self.session_id = session_id
        # State to store everything Gemini needs to "remember"
        self.context = {
            "current_location": None,
            "waypoints": [],         # List of stops: [{"name": "Ketu", "wait": 15}, ...]
            "total_drive_time": 0,   # Seconds
            "total_wait_time": 0     # Minutes
        }

    def load_session(self, incoming_context):
        """Syncs the manager with the state sent from the Frontend/Lambda."""
        if incoming_context:
            self.context.update(incoming_context)
        return self.context

    def add_waypoint(self, location_name, driving_sec, wait_min):
        """Updates the session with the latest leg of the trip."""
        self.context["waypoints"].append({
            "name": location_name,
            "drive": driving_sec // 60, # Store as minutes for easy math
            "wait": wait_min
        })
        self.context["current_location"] = location_name
        self.context["total_drive_time"] += driving_sec
        self.context["total_wait_time"] += wait_min
        return self.context

    def generate_delay_explanation(self):
        """The data source for your 'Clarification Appropriateness' metric."""
        if not self.context["waypoints"]:
            return "No previous stops recorded."
        
        stops_list = [w["name"] for w in self.context["waypoints"]]
        return (
            f"You spent a total of {self.context['total_wait_time']} minutes at: "
            f"{', '.join(stops_list)}. This is why your total trip time increased."
        )
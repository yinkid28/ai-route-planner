import os
import requests
import json
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

class DirectionsManager:
    """
    Handles global routing using the high-performance Routes API v2.
    Replaces the legacy 'googlemaps' client for 2026 standards.
    """
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_MAPS_API_KEY")
        self.endpoint = "https://routes.googleapis.com/directions/v2:computeRoutes"

    def get_route(self, origin, destination, waypoints=None, mode="DRIVE", units="METRIC"):
        """
        Calculates routes with traffic-aware ETAs globally.
        """
        if not self.api_key:
            return {"error": "Google Maps API Key missing."}

        # 1. Prepare Request Body
        payload = {
            "origin": {"address": origin},
            "destination": {"address": destination},
            "travelMode": mode.upper(),
            "routingPreference": "TRAFFIC_AWARE",
            "computeAlternativeRoutes": False,
            "units": units.upper(),
            "languageCode": "en-US"
        }

        # Handle Intermediate Waypoints
        if waypoints:
            payload["intermediates"] = [{"address": w} for w in waypoints]

        # 2. Set Field Mask (Crucial for cost and speed)
        # We only request the fields we actually use
        headers = {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": self.api_key,
            "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.legs.duration,routes.legs.distanceMeters,routes.legs.startLocation,routes.legs.endLocation"
        }

        try:
            response = requests.post(self.endpoint, json=payload, headers=headers, timeout=10)
            data = response.json()

            if "routes" not in data or not data["routes"]:
                return {"error": f"No route found: {data.get('error', {}).get('message', 'Unknown error')}"}

            route = data["routes"][0]
            processed_legs = []

            # Routes API v2 structures legs slightly differently
            for leg in route.get('legs', []):
                processed_legs.append({
                    "distance": f"{leg['distanceMeters'] / 1000:.1f} km" if units == "METRIC" else f"{leg['distanceMeters'] * 0.000621371:.1f} mi",
                    "duration": leg['duration'],  # Returns as string like "1200s"
                    "traffic_status": "Traffic-Aware Analysis Applied"
                })

            return {
                "status": "success",
                "total_distance": f"{route['distanceMeters'] / 1000:.1f} km",
                "total_duration": route['duration'],
                "legs": processed_legs
            }

        except Exception as e:
            return {"error": f"Routes API Error: {str(e)}"}
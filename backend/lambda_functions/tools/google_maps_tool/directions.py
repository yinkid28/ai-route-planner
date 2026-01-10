import os
import requests
import json
from backend.shared.logger import LOG

class DirectionsManager:
    """
    Handles global routing using the high-performance Routes API v2.
    Enhanced to include polylines for map rendering.
    """
    
    @staticmethod
    def calculate_route(origin, destination, mode="DRIVE", units="METRIC"):
        api_key = os.getenv("GOOGLE_MAPS_API_KEY")
        endpoint = "https://routes.googleapis.com/directions/v2:computeRoutes"

        if not api_key:
            return {"status": "error", "message": "Google Maps API Key missing."}

        # 1. Prepare Request Body
        payload = {
            "origin": {"address": origin},
            "destination": {"address": destination},
            "travelMode": mode.upper() if mode.upper() != "TRANSIT" else "TRANSIT",
            "routingPreference": "TRAFFIC_AWARE" if mode.upper() == "DRIVE" else None,
            "units": units.upper(),
            "languageCode": "en-US"
        }

        # 2. Field Mask to include the Polyline
        headers = {
            "Content-Type": "application/json",
            "X-Goog-Api-Key": api_key,
            "X-Goog-FieldMask": "routes.duration,routes.distanceMeters,routes.polyline.encodedPolyline"
        }

        try:
            response = requests.post(endpoint, json=payload, headers=headers, timeout=10)
            data = response.json()

            if "routes" not in data or not data["routes"]:
                LOG.error(f"Routing Failed: {data.get('error', {}).get('message', 'No routes found')}")
                return {"status": "error", "message": "No route could be calculated."}

            route = data["routes"][0]
            
            raw_duration = route.get('duration', "0s").replace('s', '')
            total_duration_sec = int(raw_duration) if raw_duration.isdigit() else 0

            # This return object MUST match what your GeminiClient expects
            return {
                "status": "success",
                "origin": origin,
                "destination": destination,
                "total_distance": round(route.get('distanceMeters', 0) / 1000, 2),
                "total_duration": total_duration_sec,
                "polyline": route.get("polyline", {}).get("encodedPolyline"),
                "mode": mode.upper()
            }

        except Exception as e:
            LOG.error(f"Routes API Exception: {str(e)}")
            return {"status": "error", "message": str(e)}
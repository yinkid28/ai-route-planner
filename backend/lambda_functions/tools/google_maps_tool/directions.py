import os
from dotenv import load_dotenv
load_dotenv()
import googlemaps
from datetime import datetime

class DirectionsManager:
    """
    Handles multi-stop routing and traffic-aware travel times.
    Targets: 90% Parameter Accuracy & 8s Latency.
    """
    def __init__(self):
        # Uses the verified key from your .env / Environment Variables
        self.client = googlemaps.Client(key=os.getenv("GOOGLE_MAPS_API_KEY"))

    def get_route(self, origin, destination, waypoints=None):
        """
        Retrieves real-time traffic data for Lagos. 
        Supports the 'Why it took longer' feature.
        """
        try:
            now = datetime.now()
            
            # Fetching the route
            result = self.client.directions(
                origin,
                destination,
                waypoints=waypoints,
                mode="driving",
                departure_time=now,
                traffic_model="best_guess",
                optimize_waypoints=True
            )

            if not result:
                return {"error": "No route found between these points."}

            legs = result[0]['legs']
            processed_legs = []

            for leg in legs:
                processed_legs.append({
                    "start": leg['start_address'],
                    "end": leg['end_address'],
                    "distance": leg['distance']['text'],
                    "duration": leg['duration']['text'],
                    "duration_sec": leg['duration']['value'],
                    # Fulfills 'Traffic Awareness' metric:
                    "traffic_duration": leg.get('duration_in_traffic', {}).get('text', 'Normal flow')
                })

            return {
                "status": "success",
                "total_legs": len(processed_legs),
                "data": processed_legs
            }

        except Exception as e:
            return {"error": f"Directions Tool Error: {str(e)}"}
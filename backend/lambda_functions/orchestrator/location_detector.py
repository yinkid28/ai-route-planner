import requests
import os

class LocationDetector:
    @staticmethod
    def detect(event, user_input):
        # 1. Try to get location from headers (CloudFront/API Gateway)
        country = event.get("headers", {}).get("CloudFront-Viewer-Country", "Unknown")
        city = event.get("headers", {}).get("CloudFront-Viewer-City", "Unknown")
        
        # 2. Fallback: If user mentions a city, use Geocoding to confirm
        # This allows a user in Lagos to ask about "London routes"
        return f"City: {city}, Country: {country}"

    @staticmethod
    def geocode_address(address):
        """Converts any global address to Lat/Lng."""
        url = f"https://maps.googleapis.com/maps/api/geocode/json?address={address}&key={os.environ['GOOGLE_MAPS_API_KEY']}"
        response = requests.get(url).json()
        if response['status'] == 'OK':
            return response['results'][0]['geometry']['location']
        return None
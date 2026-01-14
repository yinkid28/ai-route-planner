import os
import requests
from backend.shared.logger import LOG

class LocationDetector:
    @staticmethod
    def detect(event, user_input):
        """
        Detects the user's location context without slowing down the request.
        Prioritizes AWS CloudFront headers for zero-latency detection.
        """
        headers = event.get("headers", {})
        
        # 1. Extract location from CloudFront headers (Automatic in AWS)
        country = headers.get("cloudfront-viewer-country-name") or headers.get("CloudFront-Viewer-Country", "Unknown")
        city = headers.get("cloudfront-viewer-city") or headers.get("CloudFront-Viewer-City", "Unknown")
        
        # 2. Simple Keyword Check (Zero Latency)
        # If the user mentions a major city, we note it for the AI's persona
        mentions = []
        common_cities = ["Lagos", "London", "New York", "Abuja", "Ikeja", "Ojodu"]
        for c in common_cities:
            if c.lower() in user_input.lower():
                mentions.append(c)
        
        detected_context = f"User Location: {city}, {country}."
        if mentions:
            detected_context += f" User mentioned: {', '.join(mentions)}."
            
        return detected_context

    @staticmethod
    def geocode_address(address):
        """
        Converts any global address to Lat/Lng.
        NOTE: This should only be called by tools, not the main handler loop.
        """
        if not address:
            return None
            
        api_key = os.environ.get('GOOGLE_MAPS_API_KEY')
        if not api_key:
            LOG.error("GOOGLE_MAPS_API_KEY missing in environment.")
            return None

        try:
            url = "https://maps.googleapis.com/maps/api/geocode/json"
            params = {"address": address, "key": api_key}
            response = requests.get(url, params=params, timeout=5)
            data = response.json()
            
            if data.get('status') == 'OK':
                return data['results'][0]['geometry']['location']
            
            LOG.warning(f"Geocoding failed for {address}: {data.get('status')}")
            return None
        except Exception as e:
            LOG.error(f"Geocoding exception: {str(e)}")
            return None
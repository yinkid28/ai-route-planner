import os
import requests
import json
import socket
from dotenv import load_dotenv

load_dotenv()

# Force IPv4 to prevent [Errno 11002] getaddrinfo failed on unstable DNS
old_getaddrinfo = socket.getaddrinfo
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = new_getaddrinfo

def handle_tool_call(tool_name: str, params: dict) -> dict:
    api_key = os.getenv("GOOGLE_MAPS_API_KEY")
    if not api_key:
        return {"status": "error", "message": "API Key missing"}

    origin = params.get("origin")
    destination = params.get("destination")
    
    url = "https://maps.googleapis.com/maps/api/directions/json"
    query_params = {
        "origin": origin,
        "destination": destination,
        "key": api_key
    }

    try:
        response = requests.get(url, params=query_params, timeout=(2, 3))
        
        # Guard against empty/HTML responses
        raw_text = response.text.strip() if response.text else ""
        if not raw_text or raw_text.startswith("<!DOCTYPE"):
            return {"status": "error", "message": "Empty or HTML response from Google"}

        data = response.json()
        
        if data.get("status") != "OK":
            return {"status": "error", "message": f"Google Error: {data.get('status')}"}

        # Return a DICTIONARY
        return {
            "status": "success",
            "distance": data["routes"][0]["legs"][0]["distance"]["text"],
            "duration": data["routes"][0]["legs"][0]["duration"]["text"],
            "data": data
        }
    except Exception as e:
        return {"status": "error", "message": str(e)}
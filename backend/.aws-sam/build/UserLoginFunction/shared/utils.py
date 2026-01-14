import json
from datetime import datetime
from typing import List, Tuple, Any, Dict

class DateTimeEncoder(json.JSONEncoder):
    """Custom encoder to handle datetime objects in tool responses."""
    def default(self, obj):
        if isinstance(obj, datetime):
            return obj.isoformat()
        return super().default(obj)

def decode_polyline(polyline_str: str) -> List[Tuple[float, float]]:
    """
    Decodes a Google-encoded polyline into a list of (lat, lng) tuples.
    Enhanced with safety checks for Python 3.11.
    """
    if not polyline_str:
        return []

    index, lat, lng = 0, 0, 0
    coordinates = []
    
    try:
        while index < len(polyline_str):
            # Decode Latitude
            shift, result = 0, 0
            while True:
                byte = ord(polyline_str[index]) - 63
                index += 1
                result |= (byte & 0x1f) << shift
                shift += 5
                if not byte >= 0x20: break
            lat += ~(result >> 1) if (result & 1) else (result >> 1)

            # Decode Longitude
            shift, result = 0, 0
            while True:
                byte = ord(polyline_str[index]) - 63
                index += 1
                result |= (byte & 0x1f) << shift
                shift += 5
                if not byte >= 0x20: break
            lng += ~(result >> 1) if (result & 1) else (result >> 1)

            coordinates.append((lat / 100000.0, lng / 100000.0))
    except Exception:
        # Return empty list rather than crashing if string is malformed
        return []

    return coordinates

def format_distance(meters: float, units: str = "METRIC") -> str:
    """Converts raw meters to km or miles."""
    if units.upper() == "IMPERIAL":
        miles = meters * 0.000621371
        return f"{miles:.1f} mi"
    
    km = meters / 1000
    return f"{km:.1f} km"

def format_duration(duration_str: str) -> str:
    """Converts '1200s' or numeric seconds to human-readable time."""
    try:
        # Strip 's' if present and convert to int
        seconds = int(str(duration_str).replace('s', ''))
        minutes = seconds // 60
        if minutes < 60:
            return f"{minutes} mins"
        
        hours = minutes // 60
        remaining_mins = minutes % 60
        return f"{hours}h {remaining_mins}m"
    except (ValueError, AttributeError):
        return str(duration_str)

def sanitize_for_gemini(data: Any) -> Any:
    """Removes polyline data to save tokens when passing back to AI."""
    if isinstance(data, dict):
        # Create a shallow copy to avoid modifying the original data used for the UI
        clean_data = data.copy()
        clean_data.pop('polyline', None)
        clean_data.pop('raw_data', None)
        return clean_data
    return data

def safe_json_dumps(data: Any) -> str:
    """Safely converts Python objects to JSON for AWS Lambda responses."""
    return json.dumps(data, cls=DateTimeEncoder)
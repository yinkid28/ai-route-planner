import json

def decode_polyline(polyline_str):
    """
    Decodes a Google-encoded polyline into a list of (lat, lng) tuples.
    Essential for rendering the route line on the Frontend map.
    """
    index, lat, lng = 0, 0, 0
    coordinates = []
    changes = {'latitude': 0, 'longitude': 0}

    while index < len(polyline_str):
        for unit in ['latitude', 'longitude']:
            shift, result = 0, 0

            while True:
                byte = ord(polyline_str[index]) - 63
                index += 1
                result |= (byte & 0x1f) << shift
                shift += 5
                if not byte >= 0x20:
                    break

            if (result & 1):
                changes[unit] = ~(result >> 1)
            else:
                changes[unit] = (result >> 1)

        lat += changes['latitude']
        lng += changes['longitude']

        coordinates.append((lat / 100000.0, lng / 100000.0))

    return coordinates

def format_distance(meters, units="METRIC"):
    """Converts raw meters to km or miles."""
    if units.upper() == "IMPERIAL":
        miles = meters * 0.000621371
        return f"{miles:.1f} mi"
    
    km = meters / 1000
    return f"{km:.1f} km"

def format_duration(duration_str):
    """
    Converts API duration strings (e.g., '1200s') to human-readable time.
    """
    try:
        seconds = int(duration_str.replace('s', ''))
        minutes = seconds // 60
        if minutes < 60:
            return f"{minutes} mins"
        
        hours = minutes // 60
        remaining_mins = minutes % 60
        return f"{hours}h {remaining_mins}m"
    except (ValueError, AttributeError):
        return duration_str

def sanitize_for_gemini(data):
    """
    Removes heavy binary or redundant fields before sending tool output 
    back to the LLM to save on token costs.
    """
    if isinstance(data, dict):
        # Remove the polyline from the LLM's view (it's too many tokens)
        data.pop('polyline', None)
        data.pop('raw_data', None)
    return data
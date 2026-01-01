# 🔌 API Documentation

## Endpoint: `/chat`
**Method:** `POST`  
**Description:** The primary entry point for sending messages to the AI Agent.

### Request Body
```json
{
  "message": "Start from Ikeja and go to Victoria Island",
  "session_id": "uuid-12345",
  "user_location": "Lagos, NG" 
}

# 🔌 Global API Documentation

## Route Request
**Action:** `get_route`  
**Parameters:**
- `origin` (string): Starting address or coordinates.
- `destination` (string): Ending address or coordinates.
- `units` (string): `metric` or `imperial` (Optional, defaults to `metric`).
- `mode` (string): `driving`, `walking`, `transit`, `bicycling` (Optional).

## Context Search
**Action:** `search_local_context`  
**Parameters:**
- `query` (string): The topic to search (e.g., "Paris traffic today").
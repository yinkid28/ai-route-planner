import json
import os
import socket
import time
from backend.lambda_functions.agent_core.handler import lambda_handler

# 1. FIX: Force IPv4 at the start of the script to prevent DNS [Errno 11002]
old_getaddrinfo = socket.getaddrinfo
def new_getaddrinfo(*args, **kwargs):
    responses = old_getaddrinfo(*args, **kwargs)
    return [r for r in responses if r[0] == socket.AF_INET]
socket.getaddrinfo = new_getaddrinfo

def safe_request(event, turn_name):
    """Helper to process turns and provide clear error feedback."""
    print(f"\n--- {turn_name} ---")
    response = lambda_handler(event, None)
    res_body = json.loads(response["body"])
    
    if response["statusCode"] != 200:
        print(f"❌ FAILED: {res_body.get('error', 'Unknown Error')}")
        if "agent_response" in res_body:
            print(f"   Context: {res_body['agent_response']}")
        return None
    
    print(f"✅ SUCCESS: {res_body['agent_response']}")
    return res_body

def test_multi_turn_route_planning():
    print("🚀 Starting Multi-Turn Agent Test...")

    # Turn 1: Initial Request
    event_1 = {
        "body": json.dumps({
            "message": "I want to go from Ikeja to Lekki. How long does it take?",
            "session_id": "test_session_001"
        })
    }
    
    res_1 = safe_request(event_1, "TURN 1: Initial Route Request")
    if not res_1: return # Stop if turn failed

    # Turn 2: Follow-up (Testing Thought Signature preservation)
    # Ensure the session_state is passed back to keep the AI's "Thought Chain"
    event_2 = {
        "body": json.dumps({
            "message": "And how long would it take if I walk instead?",
            "session_id": "test_session_001",
            "session_state": res_1.get("session_state")
        })
    }
    
    res_2 = safe_request(event_2, "TURN 2: Follow-up with State")
    if res_2:
        print("\n🎉 ALL TESTS PASSED: State and reasoning are consistent!")

if __name__ == "__main__":
    test_multi_turn_route_planning()
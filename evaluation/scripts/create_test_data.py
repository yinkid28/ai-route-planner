import json
import os

def generate_multi_stop_cases():
    # Templates to vary the user input (NLU stress test)
    templates = [
        "Take me from {start} to {end} but stop at {waypoint} for {time} mins.",
        "I'm at {start}. I need to go to {end} via {waypoint}. I'll spend {time} minutes there.",
        "Calculate a route: {start} -> {waypoint} ({time}m) -> {end}.",
    ]
    
    locations = [
        ("Ikorodu Garage", "Yaba Tech", "Ketu Market", "15"),
        ("Ojota", "Lekki Phase 1", "Maryland Mall", "30"),
        ("Ikeja Along", "Surulere", "Computer Village", "45"),
        # Add 12 more Lagos-specific location sets here...
    ]

    dataset = []
    for i, (start, end, way, t) in enumerate(locations):
        template = templates[i % len(templates)]
        dataset.append({
            "id": f"multi_{i+1:03}",
            "category": "multi_stop",  # <--- ADD THIS LINE
            "input": template.format(start=start, end=end, waypoint=way, time=t),
            "expected_tool": "get_directions",
            "expected_params": {
                "origin": start,
                "destination": end,
                "waypoints": [way]
            }
        })

    # Ensure the directory exists
    os.makedirs('evaluation/datasets', exist_ok=True)
    with open('evaluation/datasets/multi_stop.json', 'w') as f:
        json.dump(dataset, f, indent=2)
    print(f"✅ Generated {len(dataset)} multi-stop cases.")

if __name__ == "__main__":
    generate_multi_stop_cases()
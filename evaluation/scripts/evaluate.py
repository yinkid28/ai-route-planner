import json
import time
import os
from backend.lambda_functions.agent_core.handler import lambda_handler

def run_evaluation(dataset_path):
    results_dir = 'evaluation/results/final'
    results_path = os.path.join(results_dir, 'results.json')
    os.makedirs(results_dir, exist_ok=True)

    # 1. Load Existing Results (to resume)
    processed_ids = {}
    if os.path.exists(results_path):
        with open(results_path, 'r') as f:
            try:
                old_results = json.load(f)
                processed_ids = {r['id']: r for r in old_results}
            except json.JSONDecodeError:
                pass

    with open(dataset_path, 'r') as f:
        test_cases = json.load(f)

    print(f"--- 🧪 Total Cases: {len(test_cases)} | Already Done: {len(processed_ids)} ---")

    for case in test_cases:
        case_id = case['id']
        
        # Skip if already processed and successful
        if case_id in processed_ids and processed_ids[case_id].get('success'):
            continue

        print(f"🚀 Processing {case_id}...")
        
        # INCREASED WAIT: Free tier is sensitive to RPM
        time.sleep(15) 
        
        start_time = time.time()
        event = {"body": json.dumps({"message": case["input"], "session_id": "eval_session"})}
        
        try:
            response = lambda_handler(event, None)
            latency = time.time() - start_time
            
            body = json.loads(response["body"]) if isinstance(response.get("body"), str) else response.get("body", {})
            actual_output = body.get("agent_response", "")
            error_detail = body.get("error", "None")
            
            # Robust Grading
            has_dist = any(unit in actual_output.lower() for unit in ["km", "miles", " m ", "meters"])
            no_error = error_detail == "None" or error_detail is None
            is_success = bool(has_dist and no_error)

            # Update results map
            processed_ids[case_id] = {
                "id": case_id,
                "latency": round(latency, 2),
                "success": is_success,
                "category": case.get("category", "multi_stop")
            }
            
            # 2. SAVE AFTER EVERY CASE (Incremental Checkpointing)
            with open(results_path, 'w') as f:
                json.dump(list(processed_ids.values()), f, indent=2)
            
            print(f"   > {'✅ Success' if is_success else '❌ Failed'} | Latency: {latency:.2f}s")

        except Exception as e:
            if "429" in str(e):
                print(f"🛑 Quota Exhausted! Stopping for now. Progress saved.")
                break
            print(f"   > ❌ Error on {case_id}: {e}")

    print("--- Checkpoint saved to results.json ---")

if __name__ == "__main__":
    run_evaluation('evaluation/datasets/multi_stop.json')
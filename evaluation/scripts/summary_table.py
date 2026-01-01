import json
import os

def generate_summary():
    results_path = 'evaluation/results/final/results.json'
    if not os.path.exists(results_path):
        print("❌ Run evaluate.py first.")
        return

    with open(results_path, 'r') as f:
        data = json.load(f)

    total = len(data)
    # Flexible success counting: handles True, "True", or "true"
    successes = sum(1 for x in data if str(x.get('success')).lower() == 'true')
    
    avg_latency = sum(x['latency'] for x in data) / total if total > 0 else 0
    rate = (successes / total) * 100 if total > 0 else 0

    print("\n" + "="*45)
    print(f"{'METRIC':<25} | {'RESULT':<15}")
    print("-" * 45)
    print(f"{'Total Test Cases':<25} | {total:<15}")
    print(f"{'Success Rate':<25} | {rate:>6.1f}%")
    print(f"{'Avg Latency':<25} | {avg_latency:>6.2f}s")
    print(f"{'Model':<25} | {'Gemini 3 Flash':<15}")
    print("="*45 + "\n")

if __name__ == "__main__":
    generate_summary()
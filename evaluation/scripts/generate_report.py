import json
import os

def generate_markdown_report():
    results_path = 'evaluation/results/final/results.json'
    
    # Check if file exists AND isn't empty
    if not os.path.exists(results_path) or os.path.getsize(results_path) == 0:
        print(f"❌ Error: {results_path} not found or empty. Run evaluate.py first.")
        return

    with open(results_path, 'r', encoding='utf-8') as f:
        data = json.load(f)

    if not data:
        print("❌ Error: results.json is an empty list. No cases to report.")
        return

    # Calculate metrics safely
    total = len(data)
    successes = sum(1 for x in data if x.get('success', False))
    avg_latency = sum(x.get('latency', 0) for x in data) / total

    report = f"""# 📊 Evaluation Report: AI Route Planner
## Executive Summary
- **Total Cases Tested:** {total}
- **Success Rate:** {(successes/total)*100:.1f}% (Target: 95%)
- **Average Latency:** {avg_latency:.2f}s (Target: < 8s)

## Detailed Results
| Case ID | Category | Success | Latency (s) |
|:---|:---|:---:|:---|
"""
    for entry in data:
        status = "✅" if entry['success'] else "❌"
        report += f"| {entry['id']} | {entry['category']} | {status} | {entry['latency']} |\n"

    with open('evaluation/results/final/report.md', 'w') as f:
        f.write(report)
    print("✅ Professional report generated in evaluation/results/final/report.md")

if __name__ == "__main__":
    generate_markdown_report()
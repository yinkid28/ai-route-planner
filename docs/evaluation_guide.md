# Evaluation Guide

This project uses a 75-case dataset (`multi_stop.json`) to validate the AI's ability to handle complex Lagos routes.

## Running the Evaluation
1. Activate your virtual environment.
2. Run `python -m evaluation.scripts.evaluate`.

## Metrics Tracked
- **Success Rate:** Percentage of routes where distances were correctly fetched.
- **Latency:** End-to-end time from user query to response.
- **JSON Validity:** Ensuring the model strictly follows the tool-call schema.
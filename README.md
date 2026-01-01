# 🌍 Global Route Optimizer - Backend (Agent-Core)

This is the reasoning engine for the Global Route Optimizer, powered by **Gemini 3 Flash**. 
It uses a stateful agentic loop to process travel requests, calculate routes via Google Maps, 
and manage conversation context using Thought Signatures.

## 🛠 Tech Stack
- **LLM:** Gemini 3 Flash (`gemini-3-flash-preview`)
- **Runtime:** Python 3.11+ / AWS Lambda
- **Validation:** Pydantic 2.0
- **State:** Stateful sessions with Thought Signature preservation

## 🚀 Key Features
- **Multi-Turn Reasoning:** Preserves the AI's "Thought Chain" across requests.
- **Lagos-Aware Logic:** Specialized prompts and tools for navigating Lagos traffic.
- **Polyline Decoding:** Backend utility to transform raw map strings into GPS coordinates.
- **DNS Resilience:** Forced IPv4 resolution to prevent connection timeouts in restricted networks.

## 🔧 Installation & Setup
1. **Clone the repo:**
   ```bash
   git clone <repo-url>
   cd backend
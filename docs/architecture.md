# 🏗️ System Architecture: Global AI Route Planner

## Overview
This system is an agentic AI travel assistant that translates natural language into optimized travel itineraries. It uses a **ReAct (Reason + Act)** pattern to coordinate between an LLM and external geospatial tools.

## Core Components
1. **Orchestrator (The Receptionist):**
   - Handles session persistence via `SessionManager`.
   - Injects global context (Units, Timezones) via `LocationDetector`.
2. **Agent Core (The Brain):**
   - Powered by **Gemini 3 Flash**.
   - Processes `prompts.py` to determine which tool to call based on user intent.
3. **Tool Layer (The Limbs):**
   - **Google Maps Tool:** Fetches real-time distance and duration.
   - **Web Search Tool:** Provides situational context (holidays, weather, events).

## Data Flow


1. **Input:** User sends a message (e.g., "Best way from Paris to Lyon tomorrow morning?").
2. **Analysis:** Orchestrator detects the user is in France (Metric units) and passes the prompt to Gemini.
3. **Tool Call:** Gemini identifies the need for `get_route` with `mode: transit`.
4. **Execution:** `ToolOrchestrator` triggers the Google Maps Directions API.
5. **Final Output:** Agent synthesizes raw API data into a human-friendly response.
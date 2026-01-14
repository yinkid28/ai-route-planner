import os
from google import genai
from backend.shared.logger import LOG

def handle_web_search(params: dict) -> dict:
    """
    Performs real-time web search via Google Search Grounding.
    Used for detecting protests, weather, or events affecting travel.
    """
    # Ensure we extract the query from the params dict sent by ToolOrchestrator
    query = params.get("query", "")
    if not query:
        return {"status": "error", "message": "No search query provided."}

    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    
    try:
        # Use 1.5-Flash for high-speed grounding in Python 3.11
        response = client.models.generate_content(
            model="gemini-3-flash-preview",
            contents=f"Provide a brief summary of travel impacts, traffic alerts, or weather for: {query}",
            config={
                "tools": [{"google_search": {}}]
            }
        )
        
        # Clean the response text for the main agent to consume
        summary = response.text if response.text else "No specific travel impacts found."
        
        LOG.info(f"Web search successful for query: {query}")
        
        return {
            "status": "success",
            "search_summary": summary,
            "query": query,
            "source": "Google Search (Grounded)"
        }
    except Exception as e:
        LOG.error(f"Web Search Tool Error: {str(e)}")
        return {
            "status": "error",
            "message": f"Web search failed: {str(e)}"
        }
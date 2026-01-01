import os
from google import genai

def handle_web_search(query: str) -> dict:
    """
    Performs a real-time web search to provide global context 
    (e.g., weather, events, local news) that affects travel.
    """
    client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))
    
    try:
        # We use a smaller model call to summarize search results 
        # specifically for travel impact.
        response = client.models.generate_content(
            model="gemini-2.0-flash",
            contents=f"Search for and summarize travel impacts for: {query}",
            config={
                "tools": [{"google_search": {}}]
            }
        )
        
        return {
            "status": "success",
            "search_summary": response.text,
            "source": "Google Search"
        }
    except Exception as e:
        return {
            "status": "error",
            "message": f"Web search failed: {str(e)}"
        }
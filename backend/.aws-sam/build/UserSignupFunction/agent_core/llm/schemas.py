from pydantic import BaseModel, Field
from typing import List, Optional

class RouteRequestSchema(BaseModel):
    """
    Schema for Google Maps tool parameters.
    Ensures 18,000+ city support by standardizing location strings.
    """
    origin: str = Field(description="The starting point address or city name.")
    destination: str = Field(description="The final destination address or city name.")
    waypoints: Optional[List[str]] = Field(
        default=[], 
        description="List of intermediate stops along the route."
    )
    travel_mode: str = Field(default="driving", description="Mode of transport.")

class AgentResponseSchema(BaseModel):
    """The final structured output from Gemini to the Orchestrator."""
    action: str = Field(description="The tool to call, e.g., 'get_route'")
    parameters: RouteRequestSchema
    thought_process: str = Field(description="The AI's reasoning for this route.")
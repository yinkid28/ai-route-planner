class RouteOptimizerError(Exception):
    """Base class for all backend exceptions."""
    pass

class ToolExecutionError(RouteOptimizerError):
    """Raised when a specific tool (Maps/Search) fails."""
    def __init__(self, tool_name, message):
        self.tool_name = tool_name
        super().__init__(f"Error in {tool_name}: {message}")

class LLMTimeoutError(RouteOptimizerError):
    """Raised when Gemini takes too long to respond."""
    pass
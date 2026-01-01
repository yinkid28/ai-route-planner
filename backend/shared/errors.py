class AppError(Exception):
    """Base error class for the application."""
    def __init__(self, message, status_code=500):
        super().__init__(message)
        self.status_code = status_code

class LLMProcessingError(AppError):
    """Raised when Gemini fails to return valid JSON."""
    pass

class ToolExecutionError(AppError):
    """Raised when Google Maps API fails."""
    pass
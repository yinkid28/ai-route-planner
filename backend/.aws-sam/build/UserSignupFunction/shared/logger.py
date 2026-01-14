import logging
import json
import time
import os
import sys

# Configure the root logger for AWS Lambda
def setup_logging():
    logger = logging.getLogger()
    for handler in logger.handlers:
        logger.removeHandler(handler)
    
    handler = logging.StreamHandler(sys.stdout)
    # Custom Formatter for JSON output
    class JSONFormatter(logging.Formatter):
        def format(self, record):
            log_record = {
                "timestamp": self.formatTime(record, self.datefmt),
                "level": record.levelname,
                "logger": record.name,
                "message": record.getMessage(),
                "session_id": getattr(record, 'session_id', 'N/A'),
                "latency_ms": getattr(record, 'latency_ms', 0),
                "tool_name": getattr(record, 'tool_name', 'None')
            }
            if record.exc_info:
                log_record["exception"] = self.formatException(record.exc_info)
            return json.dumps(log_record)

    handler.setFormatter(JSONFormatter())
    logger.addHandler(handler)
    logger.setLevel(os.getenv("LOG_LEVEL", "INFO"))
    return logger

# Initialize the global logger
LOG = setup_logging()

class AgentLogger:
    """Helper class to inject metadata into logs."""
    @staticmethod
    def log_tool_usage(tool_name, session_id, duration, success=True):
        extra = {
            'tool_name': tool_name, 
            'session_id': session_id, 
            'latency_ms': round(duration * 1000, 2)
        }
        msg = f"Tool {tool_name} {'succeeded' if success else 'failed'}"
        LOG.info(msg, extra=extra)

    @staticmethod
    def log_error(message, session_id, error_details=None):
        LOG.error(f"{message}: {error_details}", extra={'session_id': session_id})
from backend.shared.logger import LOG

class ContextManager:
    """
    Manages the conversation memory to ensure Gemini stays within token limits.
    Handles history pruning and extraction of key travel parameters.
    """
    def __init__(self, max_history_turns=10):
        self.max_history_turns = max_history_turns

    def prepare_context(self, history):
        """
        Prunes the history to keep only the most recent relevant turns.
        Ensures the System Instruction (the first user/model pair) is always preserved.
        """
        if not history or len(history) <= self.max_history_turns:
            return history

        # 1. Always keep the first two entries (System Persona injection)
        persona = history[:2]
        
        # 2. Grab the most recent turns based on max_history_turns
        recent_turns = history[-(self.max_history_turns - 2):]
        
        pruned_history = persona + recent_turns
        LOG.info(f"Context pruned from {len(history)} to {len(pruned_history)} turns.")
        
        return pruned_history

    @staticmethod
    def extract_travel_entities(history):
        """
        Scans history to find previously mentioned locations or modes.
        This helps the 'LocationDetector' stay consistent across turns.
        """
        entities = {"last_origin": None, "last_destination": None}
        
        for turn in reversed(history):
            parts = turn.get("parts", [])
            for part in parts:
                text = part.get("text", "")
                # Simple logic to find the last known locations in the thread
                if "from" in text.lower() and not entities["last_origin"]:
                    entities["last_origin"] = text # Simplified extraction
                if "to" in text.lower() and not entities["last_destination"]:
                    entities["last_destination"] = text
                    
        return entities
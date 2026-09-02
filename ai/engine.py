class AIEngine:
    """
    Base interface for AICA's AI engine.

    Any AI provider used by AICA should implement
    this interface.
    """

    def generate_response(self, message) -> str:
        raise NotImplementedError(
            "AI providers must implement generate_response()"
        )

import os

from dotenv import load_dotenv

from ai.engine import AIEngine
from ai.groq_provider import GroqProvider
from ai.openai_provider import OpenAIProvider

load_dotenv()


def get_ai_provider() -> AIEngine:
    provider = os.getenv("AI_PROVIDER", "groq").lower()

    if provider == "groq":
        return GroqProvider()

    if provider == "openai":
        return OpenAIProvider()

    raise ValueError(
        f"Unsupported AI provider: {provider}"
    )
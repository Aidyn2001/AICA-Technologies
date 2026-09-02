import os

from dotenv import load_dotenv
from openai import OpenAI

from ai.engine import AIEngine
from config.ai_config import AICA_SYSTEM_PROMPT


load_dotenv()


class GroqProvider(AIEngine):
    """
    Groq implementation of AICA's AIEngine.

    Groq provides an OpenAI-compatible API, allowing AICA
    to use the same client interface while keeping the
    AI provider replaceable.
    """

    def __init__(self):
        api_key = os.getenv("GROQ_API_KEY")

        if not api_key:
            raise ValueError(
                "GROQ_API_KEY is not set. "
                "Please add it to your .env file."
            )

        self.client = OpenAI(
            api_key=api_key,
            base_url="https://api.groq.com/openai/v1"
        )

        self.model = os.getenv(
            "GROQ_MODEL",
            "openai/gpt-oss-20b"
        )

    def generate_response(self, message) -> str:
        """
        Generate a response using Groq.

        The incoming message can be either a normal string
        or a conversation history containing customer context.
        """

        instructions = AICA_SYSTEM_PROMPT

        # --------------------------------------------------
        # Extract customer context from the conversation
        # --------------------------------------------------

        if isinstance(message, list):

            customer_context = None
            conversation = []

            for item in message:

                if (
                    isinstance(item, dict)
                    and item.get("role") == "developer"
                ):
                    customer_context = item.get(
                        "content",
                        ""
                    )

                else:
                    conversation.append(item)

            # --------------------------------------------------
            # Add customer information to the AI instructions
            # --------------------------------------------------

            if customer_context:
                instructions = (
                    f"{AICA_SYSTEM_PROMPT}\n\n"
                    "CUSTOMER INFORMATION:\n"
                    f"{customer_context}\n\n"
                    "IMPORTANT:\n"
                    "Use the customer information above when "
                    "relevant to the conversation. Do not claim "
                    "that you do not have customer information "
                    "when it has been provided to you."
                )

            message = conversation

        # --------------------------------------------------
        # Send request to Groq
        # --------------------------------------------------

        response = self.client.responses.create(
            model=self.model,
            instructions=instructions,
            input=message
        )

        return response.output_text

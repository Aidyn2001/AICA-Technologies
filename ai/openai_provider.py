import os

from dotenv import load_dotenv
from openai import OpenAI

from ai.engine import AIEngine

load_dotenv()


class OpenAIProvider(AIEngine):

    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")

        if not api_key:
            raise ValueError(
                "OPENAI_API_KEY is not set. "
                "Please add it to your environment."
            )

        self.client = OpenAI(api_key=api_key)

        self.model = os.getenv("OPENAI_MODEL", "gpt-5.6-luna")

    def generate_response(self, message: str) -> str:
        response = self.client.responses.create(
            model=self.model,
            input=message
        )

        return response.output_text
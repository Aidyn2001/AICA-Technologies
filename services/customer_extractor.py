import json
import os

from dotenv import load_dotenv
from openai import OpenAI


load_dotenv()


class CustomerExtractor:
    """
    Uses Groq to extract customer information
    from normal conversation.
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

    def extract(self, message: str) -> dict:
        """
        Extract customer information from a message.
        """

        extraction_prompt = f"""
You are AICA's customer information extraction system.

Extract ONLY the following information from the customer message:

- name
- email
- phone

Rules:

1. Only extract information explicitly provided.
2. Never guess information.
3. If information is missing, use null.
4. Return ONLY JSON.
5. Do not use markdown.
6. Do not provide explanations.

Return exactly this structure:

{{
    "name": null,
    "email": null,
    "phone": null
}}

Customer message:

{message}
"""

        response = self.client.responses.create(
            model=self.model,
            instructions=(
                "Return only valid JSON. "
                "Do not include markdown or explanations."
            ),
            input=extraction_prompt
        )

        raw_response = response.output_text.strip()

        print("\n--- GROQ EXTRACTION OUTPUT ---")
        print(raw_response)
        print("--- END GROQ OUTPUT ---\n")

        try:
            extracted = json.loads(raw_response)

        except json.JSONDecodeError as error:
            print("JSON parsing failed:")
            print(error)

            return {
                "name": None,
                "email": None,
                "phone": None
            }

        return {
            "name": extracted.get("name"),
            "email": extracted.get("email"),
            "phone": extracted.get("phone")
        }


def extract_customer_information(message: str) -> dict:
    """
    Convenience function for customer information extraction.
    """

    extractor = CustomerExtractor()

    return extractor.extract(message)

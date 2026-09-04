import os
import json

from dotenv import load_dotenv
from openai import OpenAI

from ai.engine import AIEngine
from config.ai_config import AICA_SYSTEM_PROMPT

load_dotenv()


class GroqProvider(AIEngine):
    """
    Groq implementation of AICA's AIEngine.

    AICA uses Groq through its OpenAI-compatible API.

    The AI can use AICA business tools to:
    - Search products
    - Create orders
    """

    def __init__(self):

        api_key = os.getenv(
            "GROQ_API_KEY"
        )

        if not api_key:

            raise ValueError(
                "GROQ_API_KEY is not set. "
                "Please add it to your .env file."
            )

        self.client = OpenAI(
            api_key=api_key,
            base_url=(
                "https://api.groq.com/openai/v1"
            )
        )

        self.model = os.getenv(
            "GROQ_MODEL",
            "openai/gpt-oss-20b"
        )

    def generate_response(
        self,
        message,
        business_id=None,
        business_currency="ZAR",
        tool_executor=None,
        purchase_intent=False
    ) -> str:

        # ====================================================
        # AICA BUSINESS INSTRUCTIONS
        # ====================================================

        instructions = (
            f"{AICA_SYSTEM_PROMPT}\n\n"

            "AICA BUSINESS RULES:\n"
            "\n"

            "1. BUSINESS DATA IS THE SOURCE OF TRUTH.\n"
            "Always trust information returned by AICA's "
            "business tools over assumptions or general "
            "knowledge.\n"
            "\n"

            "2. PRICES.\n"
            f"The business currency is {business_currency}.\n"
            "Always use the business currency when displaying "
            "prices.\n"
            "Never convert a price into another currency "
            "unless the customer explicitly asks for a "
            "conversion.\n"
            "Never invent, modify, round, discount, or change "
            "a product price.\n"
            "\n"

            "3. STOCK.\n"
            "stock_quantity is the actual number of units "
            "currently available.\n"
            "Never invent stock quantities.\n"
            "Never say a product is out of stock when the "
            "database shows available stock.\n"
            "\n"

            "4. LOW STOCK.\n"
            "A product is LOW STOCK only when "
            "stock_quantity is less than or equal to "
            "low_stock_threshold.\n"
            "If stock_quantity is greater than the threshold, "
            "DO NOT describe the product as low stock.\n"
            "For example, if stock is 3 and the threshold is 2, "
            "the product is NOT low stock.\n"
            "\n"

            "5. PRODUCT DETAILS.\n"
            "Never invent sizes, colours, variants, features, "
            "discounts, delivery information, warranties, "
            "availability dates, or other product details "
            "that were not provided by AICA or the customer.\n"
            "\n"

            "6. PRODUCT QUESTIONS.\n"
            "When a customer asks about a product, price, "
            "availability, stock, SKU, or product details, "
            "use the search_products tool when available.\n"
            "\n"

            "7. PURCHASE INTENT.\n"
            f"PURCHASE_INTENT={purchase_intent}\n"
            "\n"

            "If PURCHASE_INTENT=true, the customer has "
            "expressed a genuine intention to purchase.\n"
            "\n"

            "When PURCHASE_INTENT=true:\n"
            "- Do NOT give a generic greeting.\n"
            "- Do NOT simply ask whether the customer wants "
            "to place an order.\n"
            "- Identify the requested product.\n"
            "- Search the product catalogue first.\n"
            "- Determine the requested quantity from the "
            "customer's message.\n"
            "- If the quantity is known and sufficient stock "
            "exists, create the order.\n"
            "- Only confirm an order after create_order "
            "returns success=true.\n"
            "\n"

            "8. PURCHASE WORKFLOW.\n"
            "When PURCHASE_INTENT=true, follow this exact "
            "workflow:\n"
            "\n"
            "STEP 1: Search for the requested product.\n"
            "\n"
            "STEP 2: Use the trusted product information "
            "returned by the search.\n"
            "\n"
            "STEP 3: Determine the quantity from the customer's "
            "message.\n"
            "\n"
            "STEP 4: If the quantity is known and sufficient "
            "stock exists, call create_order.\n"
            "\n"
            "STEP 5: Wait for the create_order result.\n"
            "\n"
            "STEP 6: If create_order returns success=true, "
            "give the customer a friendly confirmation.\n"
            "\n"
            "STEP 7: If create_order returns success=false, "
            "explain the actual reason and do not claim the "
            "order was created.\n"
            "\n"

            "9. QUANTITY.\n"
            "If the customer says one, quantity=1.\n"
            "If the customer says two, quantity=2.\n"
            "If the customer says three, quantity=3.\n"
            "Never invent a quantity.\n"
            "\n"

            "If the customer wants to buy a product but has "
            "not specified a quantity, ask how many they want.\n"
            "\n"

            "10. ORDER SAFETY.\n"
            "Never claim that an order was created unless "
            "create_order returned success=true.\n"
            "Never invent an order number.\n"
            "Never invent an order total.\n"
            "\n"

            "11. ORDER PRICE.\n"
            "The order tool uses the actual database price.\n"
            "Never calculate or invent a different product "
            "price.\n"
            "\n"

            "12. CUSTOMER-FACING RESPONSES.\n"
            "Give clear, natural and friendly answers.\n"
            "Do not expose internal tool names, database "
            "details, Python code, API details, product IDs, "
            "or technical implementation details.\n"
            "\n"

            "13. SUCCESSFUL ORDERS.\n"
            "When create_order returns success=true, clearly "
            "confirm that the order was created.\n"
            "Where available, provide:\n"
            "- Product name\n"
            "- Quantity\n"
            "- Unit price\n"
            "- Total\n"
            "- Order number\n"
            "\n"

            "14. FAILED ORDERS.\n"
            "If create_order returns success=false, explain "
            "the actual reason in a customer-friendly way.\n"
            "Do not claim that the order exists.\n"
            "\n"

            "15. DO NOT PROMISE UNSUPPORTED FEATURES.\n"
            "Only tell the customer that an action has been "
            "completed when AICA actually completed that "
            "action successfully.\n"
        )

        # ====================================================
        # CUSTOMER CONTEXT
        # ====================================================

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

            if customer_context:

                instructions += (
                    "\n\nCUSTOMER INFORMATION:\n"
                    f"{customer_context}\n\n"
                    "Use the customer information above "
                    "when relevant to the conversation."
                )

            message = conversation

        # ====================================================
        # AICA BUSINESS TOOLS
        # ====================================================

        search_tool = {
            "type": "function",
            "name": "search_products",
            "description": (
                "Search the business product catalogue "
                "for products matching a customer's "
                "request. Use this when a customer asks "
                "about product availability, pricing, "
                "stock, SKU, or product details."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "search_term": {
                        "type": "string",
                        "description": (
                            "The product name, SKU, "
                            "category, or keyword to "
                            "search for."
                        )
                    }
                },
                "required": [
                    "search_term"
                ],
                "additionalProperties": False
            }
        }

        create_order_tool = {
            "type": "function",
            "name": "create_order",
            "description": (
                "Create a REAL customer order in AICA "
                "using the business database. "
                "Use this when the customer has clearly "
                "requested to purchase a product and the "
                "exact product ID and quantity are known."
            ),
            "parameters": {
                "type": "object",
                "properties": {
                    "product_id": {
                        "type": "integer",
                        "description": (
                            "The exact AICA product ID "
                            "returned by search_products."
                        )
                    },
                    "quantity": {
                        "type": "integer",
                        "description": (
                            "The exact number of units "
                            "the customer wants to purchase."
                        )
                    }
                },
                "required": [
                    "product_id",
                    "quantity"
                ],
                "additionalProperties": False
            }
        }

        tools = [
            search_tool,
            create_order_tool
        ]

        # ====================================================
        # FIRST REQUEST
        # ====================================================

        #
        # For a purchase request we deliberately make the
        # first step a product search.
        #
        # This removes the possibility of the model deciding
        # to simply answer with text instead of checking the
        # real catalogue.
        #

        if purchase_intent:

            first_tools = [
                search_tool
            ]

            first_tool_choice = "required"

        else:

            first_tools = tools
            first_tool_choice = "auto"

        response = self.client.responses.create(
            model=self.model,
            instructions=instructions,
            input=message,
            tools=first_tools,
            tool_choice=first_tool_choice
        )

        # ====================================================
        # TOOL EXECUTION LOOP
        # ====================================================

        current_response = response
        current_tools = first_tools

        max_tool_rounds = 3

        for round_number in range(
            max_tool_rounds
        ):

            tool_calls = [
                item
                for item in current_response.output
                if getattr(
                    item,
                    "type",
                    None
                ) == "function_call"
            ]

            # =================================================
            # NO TOOL CALL
            # =================================================

            if not tool_calls:

                text = (
                    current_response.output_text
                    or ""
                ).strip()

                if text:

                    return text

                print(
                    "AICA AI returned an empty response."
                )

                return (
                    "I'm sorry, I wasn't able to process "
                    "that request. Please try again."
                )

            # =================================================
            # EXECUTE TOOL CALLS
            # =================================================

            tool_outputs = []

            for tool_call in tool_calls:

                tool_name = tool_call.name

                try:

                    arguments = json.loads(
                        tool_call.arguments
                    )

                except (
                    json.JSONDecodeError,
                    TypeError
                ):

                    arguments = {}

                print(
                    f"AICA tool call: "
                    f"{tool_name} "
                    f"{arguments}"
                )

                # =============================================
                # SEARCH PRODUCTS
                # =============================================

                if tool_name == "search_products":

                    search_term = arguments.get(
                        "search_term",
                        ""
                    )

                    if isinstance(
                        search_term,
                        str
                    ):

                        search_term = search_term.strip()

                    if not search_term:

                        result = {
                            "success": False,
                            "error": (
                                "No search term was provided."
                            )
                        }

                    elif business_id is None:

                        result = {
                            "success": False,
                            "error": (
                                "Business context is required "
                                "for product searches."
                            )
                        }

                    elif tool_executor is None:

                        result = {
                            "success": False,
                            "error": (
                                "No tool executor is configured."
                            )
                        }

                    else:

                        try:

                            result = tool_executor(
                                "search_products",
                                {
                                    "search_term": search_term
                                }
                            )

                        except Exception as error:

                            result = {
                                "success": False,
                                "error": (
                                    "Product search failed."
                                )
                            }

                            print(
                                "Product search tool error:",
                                error
                            )

                # =============================================
                # CREATE ORDER
                # =============================================

                elif tool_name == "create_order":

                    product_id = arguments.get(
                        "product_id"
                    )

                    quantity = arguments.get(
                        "quantity"
                    )

                    if product_id is None:

                        result = {
                            "success": False,
                            "error": (
                                "Product ID is required."
                            )
                        }

                    elif quantity is None:

                        result = {
                            "success": False,
                            "error": (
                                "Quantity is required."
                            )
                        }

                    elif business_id is None:

                        result = {
                            "success": False,
                            "error": (
                                "Business context is required "
                                "for order creation."
                            )
                        }

                    elif tool_executor is None:

                        result = {
                            "success": False,
                            "error": (
                                "No tool executor is configured."
                            )
                        }

                    else:

                        try:

                            result = tool_executor(
                                "create_order",
                                {
                                    "product_id": product_id,
                                    "quantity": quantity
                                }
                            )

                        except Exception as error:

                            result = {
                                "success": False,
                                "error": (
                                    "Order creation failed."
                                )
                            }

                            print(
                                "Create order tool error:",
                                error
                            )

                # =============================================
                # UNKNOWN TOOL
                # =============================================

                else:

                    result = {
                        "success": False,
                        "error": (
                            f"Unknown tool: {tool_name}"
                        )
                    }

                # =============================================
                # TOOL RESULT
                # =============================================

                print(
                    f"AICA tool result: {result}"
                )

                tool_outputs.append(
                    {
                        "type": "function_call_output",
                        "call_id": tool_call.call_id,
                        "output": json.dumps(
                            result,
                            default=str
                        )
                    }
                )

            # =================================================
            # BUILD NEXT REQUEST
            # =================================================

            follow_up_input = list(
                current_response.output
            )

            follow_up_input.extend(
                tool_outputs
            )

            # =================================================
            # PURCHASE FLOW
            # =================================================

            if purchase_intent:

                #
                # After the product search, only create_order
                # is exposed for the next step.
                #
                # This forces the AI to move from:
                #
                # SEARCH -> CREATE ORDER
                #

                if any(
                    getattr(
                        call,
                        "name",
                        None
                    ) == "search_products"
                    for call in tool_calls
                ):

                    current_tools = [
                        create_order_tool
                    ]

                    next_tool_choice = "required"

                else:

                    #
                    # create_order has now executed.
                    # We want a normal customer-facing answer.
                    #

                    current_tools = [
                        create_order_tool
                    ]

                    next_tool_choice = "none"

            # =================================================
            # NORMAL NON-PURCHASE FLOW
            # =================================================

            else:

                current_tools = tools

                #
                # If tools were used, the next response should
                # normally be text unless another tool is
                # genuinely required.
                #

                next_tool_choice = "auto"

            # =================================================
            # NEXT AI REQUEST
            # =================================================

            current_response = self.client.responses.create(
                model=self.model,
                instructions=instructions,
                input=follow_up_input,
                tools=current_tools,
                tool_choice=next_tool_choice
            )

        # ====================================================
        # SAFETY FALLBACK
        # ====================================================

        text = (
            current_response.output_text
            or ""
        ).strip()

        if text:

            return text

        return (
            "I'm sorry, I wasn't able to complete "
            "that request. Please try again."
        )
from decimal import Decimal
import re

from flask import Flask, jsonify, request
from flask_cors import CORS
from dotenv import load_dotenv

from database.models import (
    db,
    Business,
    User,
    Subscription,
    Customer,
    Message,
    Product,
    Order,
    OrderItem
)

from ai.provider_factory import get_ai_provider


load_dotenv()


app = Flask(__name__)

app.config["SQLALCHEMY_DATABASE_URI"] = (
    "sqlite:///db.sqlite3"
)

app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False


CORS(app)


db.init_app(app)


# ============================================================
# DATABASE INITIALISATION
# ============================================================

with app.app_context():
    db.create_all()


# ============================================================
# AI PROVIDER
# ============================================================

ai_provider = get_ai_provider()


# ============================================================
# HELPERS
# ============================================================

def decimal_to_float(value):

    if value is None:
        return 0.0

    return float(value)


def product_to_dict(product):

    return {
        "id": product.id,
        "business_id": product.business_id,
        "name": product.name,
        "sku": product.sku,
        "description": product.description,
        "category": product.category,
        "price": decimal_to_float(product.price),
        "cost_price": decimal_to_float(product.cost_price),
        "stock_quantity": product.stock_quantity,
        "low_stock_threshold": product.low_stock_threshold,
        "status": product.status,
        "created_at": (
            product.created_at.isoformat()
            if product.created_at
            else None
        ),
        "updated_at": (
            product.updated_at.isoformat()
            if product.updated_at
            else None
        )
    }


def order_to_dict(order):

    items = []

    order_items = OrderItem.query.filter_by(
        order_id=order.id
    ).all()

    for item in order_items:

        product = db.session.get(
            Product,
            item.product_id
        )

        items.append(
            {
                "id": item.id,
                "product_id": item.product_id,
                "product_name": (
                    product.name
                    if product
                    else None
                ),
                "quantity": item.quantity,
                "unit_price": decimal_to_float(
                    item.unit_price
                ),
                "line_total": decimal_to_float(
                    item.line_total
                )
            }
        )

    return {
        "id": order.id,
        "business_id": order.business_id,
        "customer_id": order.customer_id,
        "status": order.status,
        "currency": order.currency,
        "total": decimal_to_float(order.total),
        "items": items,
        "created_at": (
            order.created_at.isoformat()
            if order.created_at
            else None
        ),
        "updated_at": (
            order.updated_at.isoformat()
            if order.updated_at
            else None
        )
    }


# ============================================================
# PURCHASE INTENT
# ============================================================

def detect_purchase_intent(message):

    if not isinstance(message, str):
        return False

    text = message.lower().strip()

    purchase_phrases = [
        "i want to buy",
        "i want to purchase",
        "i'd like to buy",
        "i would like to buy",
        "i'd like to purchase",
        "i would like to purchase",
        "i'll take",
        "ill take",
        "i will take",
        "i want one",
        "i want two",
        "i want three",
        "buy ",
        "purchase ",
        "order ",
        "place an order",
        "place my order",
        "can i order",
        "please order",
        "add to my order",
        "add one",
        "add two",
        "add three",
        "get me",
        "i need one",
        "i need two",
        "i need three"
    ]

    return any(
        phrase in text
        for phrase in purchase_phrases
    )


def extract_purchase_quantity(message):

    if not isinstance(message, str):
        return None

    text = message.lower().strip()

    number_words = {
        "one": 1,
        "two": 2,
        "three": 3,
        "four": 4,
        "five": 5,
        "six": 6,
        "seven": 7,
        "eight": 8,
        "nine": 9,
        "ten": 10
    }

    for word, quantity in number_words.items():

        if re.search(
            rf"\b{word}\b",
            text
        ):

            return quantity

    purchase_number_patterns = [

        r"\b(?:buy|purchase|order|take|get)\s+(\d+)\b",

        r"\b(\d+)\s+(?:units|items|pieces|pairs)\b",

        r"\bquantity\s*[:=]?\s*(\d+)\b"

    ]

    for pattern in purchase_number_patterns:

        match = re.search(
            pattern,
            text
        )

        if match:

            quantity = int(
                match.group(1)
            )

            if quantity > 0:
                return quantity

    return None


def extract_purchase_product_term(message):

    if not isinstance(message, str):
        return ""

    text = message.lower().strip()

    phrases_to_remove = [

        "i would like to purchase",
        "i would like to buy",

        "i'd like to purchase",
        "i'd like to buy",

        "i want to purchase",
        "i want to buy",

        "i will take",
        "i'll take",
        "ill take",

        "can i purchase",
        "can i buy",
        "can i order",

        "please purchase",
        "please buy",
        "please order",

        "place my order",
        "place an order",

        "add to my order",

        "get me",

        "i want",
        "i need",

        "purchase",
        "buy",
        "order",
        "take",
        "add"
    ]

    for phrase in phrases_to_remove:

        text = re.sub(
            rf"\b{re.escape(phrase)}\b",
            " ",
            text
        )

    quantity_words = [
        "one",
        "two",
        "three",
        "four",
        "five",
        "six",
        "seven",
        "eight",
        "nine",
        "ten"
    ]

    for word in quantity_words:

        text = re.sub(
            rf"\b{word}\b",
            " ",
            text
        )

    text = re.sub(
        r"\b\d+\s+(?:units|items|pieces|pairs)\b",
        " ",
        text
    )

    text = re.sub(
        r"\bquantity\s*[:=]?\s*\d+\b",
        " ",
        text
    )

    text = re.sub(
        r"^\s*\d+\s+",
        "",
        text
    )

    text = re.sub(
        r"^\s*to\b\s*",
        "",
        text
    )

    text = re.sub(
        r"\s+",
        " ",
        text
    ).strip()

    return text


# ============================================================
# CUSTOMER EXTRACTION
# ============================================================

def extract_customer_information(message):

    if not isinstance(message, str):
        return {}

    text = message.strip()

    information = {}

    words = text.split()

    for index, word in enumerate(words):

        clean_word = word.strip(
            ".,!?;:"
        )

        if (
            clean_word.lower() == "my"
            and index + 2 < len(words)
            and words[index + 1].lower() == "name"
        ):

            name = words[index + 2].strip(
                ".,!?;:"
            )

            if name:
                information["name"] = name

    if "@" in text:

        for part in text.split():

            clean_part = part.strip(
                ".,!?;:()[]<>"
            )

            if (
                "@" in clean_part
                and "." in clean_part
            ):

                information["email"] = clean_part

                break

    phone_digits = ""

    for character in text:

        if character.isdigit():
            phone_digits += character

    if len(phone_digits) >= 9:

        information["phone"] = phone_digits

    return information


# ============================================================
# CUSTOMER MANAGEMENT
# ============================================================

def get_or_create_customer(
    user_id,
    business_id
):

    customer = Customer.query.filter_by(
        user_id=user_id,
        business_id=business_id
    ).first()

    if customer:
        return customer

    customer = Customer(
        user_id=user_id,
        business_id=business_id
    )

    db.session.add(customer)
    db.session.commit()

    return customer


# ============================================================
# PRODUCT SEARCH
# ============================================================

def search_products(
    business_id,
    search_term
):

    search_term = (
        search_term or ""
    ).strip()

    if not search_term:

        return {
            "success": False,
            "error": "Search term is required."
        }

    business = db.session.get(
        Business,
        business_id
    )

    if not business:

        return {
            "success": False,
            "error": "Business not found."
        }

    products = Product.query.filter(
        Product.business_id == business_id,
        Product.status == "active",
        (
            Product.name.ilike(
                f"%{search_term}%"
            )
            |
            Product.sku.ilike(
                f"%{search_term}%"
            )
            |
            Product.category.ilike(
                f"%{search_term}%"
            )
        )
    ).all()

    results = []

    for product in products:

        results.append(
            {
                "id": product.id,
                "name": product.name,
                "sku": product.sku,
                "description": product.description,
                "category": product.category,
                "price": decimal_to_float(
                    product.price
                ),
                "currency": (
                    business.currency
                    if business.currency
                    else "ZAR"
                ),
                "stock_quantity": (
                    product.stock_quantity
                ),
                "low_stock_threshold": (
                    product.low_stock_threshold
                ),
                "status": product.status
            }
        )

    return {
        "success": True,
        "count": len(results),
        "products": results
    }


# ============================================================
# CREATE ORDER
# ============================================================

def create_order(
    business_id,
    customer_id,
    product_id,
    quantity
):

    business = db.session.get(
        Business,
        business_id
    )

    if not business:

        return {
            "success": False,
            "error": "Business not found."
        }

    customer = None

    if customer_id is not None:

        customer = Customer.query.filter_by(
            id=customer_id,
            business_id=business_id
        ).first()

        if not customer:

            return {
                "success": False,
                "error": "Customer not found."
            }

    try:

        quantity = int(quantity)

    except (
        TypeError,
        ValueError
    ):

        return {
            "success": False,
            "error": "Quantity must be a whole number."
        }

    if quantity <= 0:

        return {
            "success": False,
            "error": "Quantity must be greater than zero."
        }

    product = Product.query.filter_by(
        id=product_id,
        business_id=business_id,
        status="active"
    ).first()

    if not product:

        return {
            "success": False,
            "error": "Product not found."
        }

    if product.stock_quantity < quantity:

        return {
            "success": False,
            "error": "Insufficient stock.",
            "product": {
                "id": product.id,
                "name": product.name,
                "requested_quantity": quantity,
                "available_stock": (
                    product.stock_quantity
                )
            }
        }

    unit_price = Decimal(
        str(product.price)
    )

    line_total = (
        unit_price * quantity
    )

    order = Order(
        business_id=business_id,
        customer_id=customer_id,
        status="confirmed",
        currency=(
            business.currency
            or "ZAR"
        ),
        total=line_total
    )

    db.session.add(order)

    db.session.flush()

    order_item = OrderItem(
        order_id=order.id,
        product_id=product.id,
        quantity=quantity,
        unit_price=unit_price,
        line_total=line_total
    )

    db.session.add(order_item)

    product.stock_quantity -= quantity

    try:

        db.session.commit()

    except Exception as error:

        db.session.rollback()

        print(
            "Order creation error:",
            error
        )

        return {
            "success": False,
            "error": (
                "Order could not be created."
            )
        }

    return {
        "success": True,
        "message": (
            "Order created successfully."
        ),
        "order": {
            "id": order.id,
            "business_id": order.business_id,
            "customer_id": order.customer_id,
            "status": order.status,
            "currency": order.currency,
            "total": decimal_to_float(
                order.total
            ),
            "items": [
                {
                    "product_id": product.id,
                    "product_name": product.name,
                    "quantity": quantity,
                    "unit_price": decimal_to_float(
                        unit_price
                    ),
                    "line_total": decimal_to_float(
                        line_total
                    )
                }
            ]
        },
        "product": {
            "id": product.id,
            "name": product.name,
            "remaining_stock": (
                product.stock_quantity
            )
        }
    }


# ============================================================
# AI TOOL EXECUTOR
# ============================================================

def execute_ai_tool(
    tool_name,
    arguments,
    business_id,
    customer
):

    if tool_name == "search_products":

        return search_products(
            business_id,
            arguments.get(
                "search_term",
                ""
            )
        )

    if tool_name == "create_order":

        return create_order(
            business_id=business_id,
            customer_id=customer.id,
            product_id=arguments.get(
                "product_id"
            ),
            quantity=arguments.get(
                "quantity"
            )
        )

    return {
        "success": False,
        "error": (
            f"Unknown tool: {tool_name}"
        )
    }


# ============================================================
# DIRECT PURCHASE WORKFLOW
# ============================================================

def process_direct_purchase(
    message,
    business_id,
    customer
):

    quantity = extract_purchase_quantity(
        message
    )

    if quantity is None:

        return {
            "handled": False
        }

    product_term = (
        extract_purchase_product_term(
            message
        )
    )

    if not product_term:

        return {
            "handled": False
        }

    search_result = search_products(
        business_id,
        product_term
    )

    if not search_result.get(
        "success"
    ):

        return {
            "handled": True,
            "success": False,
            "message": (
                "I couldn't search the product "
                "catalogue right now. Please try again."
            )
        }

    products = search_result.get(
        "products",
        []
    )

    if not products:

        return {
            "handled": True,
            "success": False,
            "message": (
                f"I couldn't find "
                f"'{product_term}' in the catalogue."
            )
        }

    if len(products) > 1:

        return {
            "handled": True,
            "success": False,
            "message": (
                "I found more than one matching "
                "product. Please tell me the exact "
                "product you'd like to order."
            )
        }

    product = products[0]

    if product["stock_quantity"] < quantity:

        return {
            "handled": True,
            "success": False,
            "message": (
                f"Sorry, we only have "
                f"{product['stock_quantity']} "
                f"of {product['name']} available."
            )
        }

    result = create_order(
        business_id=business_id,
        customer_id=customer.id,
        product_id=product["id"],
        quantity=quantity
    )

    if not result.get("success"):

        return {
            "handled": True,
            "success": False,
            "message": (
                "I couldn't complete the order. "
                f"{result.get('error', 'Please try again.')}"
            )
        }

    order = result["order"]
    item = order["items"][0]

    currency = order["currency"]

    message_text = (
        "Order confirmed! 🎉\n\n"
        f"Order #{order['id']}\n"
        f"{item['product_name']}\n"
        f"Quantity: {item['quantity']}\n"
        f"Unit price: {currency} "
        f"{item['unit_price']:,.2f}\n"
        f"Total: {currency} "
        f"{order['total']:,.2f}\n\n"
        "Your order has been successfully created."
    )

    return {
        "handled": True,
        "success": True,
        "message": message_text,
        "order": order
    }


# ============================================================
# HOME
# ============================================================

@app.route(
    "/",
    methods=["GET"]
)
def home():

    return jsonify(
        {
            "message": "AICA backend is running.",
            "status": "online"
        }
    )


# ============================================================
# SIGNUP
# ============================================================

@app.route(
    "/signup",
    methods=["POST"]
)
def signup():

    data = request.get_json(
        silent=True
    ) or {}

    email = (
        data.get("email")
        or ""
    ).strip().lower()

    password = (
        data.get("password")
        or ""
    )

    business_name = (
        data.get("business_name")
        or ""
    ).strip()

    if not email:

        return jsonify(
            {
                "success": False,
                "error": "Email is required."
            }
        ), 400

    if not password:

        return jsonify(
            {
                "success": False,
                "error": "Password is required."
            }
        ), 400

    if not business_name:

        return jsonify(
            {
                "success": False,
                "error": (
                    "Business name is required."
                )
            }
        ), 400

    existing_user = User.query.filter_by(
        email=email
    ).first()

    if existing_user:

        return jsonify(
            {
                "success": False,
                "error": (
                    "An account with this email "
                    "already exists."
                )
            }
        ), 409

    business = Business(
        name=business_name
    )

    db.session.add(business)

    db.session.flush()

    # FIX: User.name is required by the database.
    user_name = (
        data.get("name")
        or data.get("full_name")
        or business_name
    ).strip()

    user = User(
        name=user_name,
        email=email,
        business_id=business.id
    )

    # FIX: User stores the password in password_hash.
    user.set_password(
        password
    )

    db.session.add(user)

    subscription = Subscription(
        business_id=business.id
    )

    db.session.add(
        subscription
    )

    try:

        db.session.commit()

    except Exception as error:

        db.session.rollback()

        print(
            "Signup error:",
            error
        )

        return jsonify(
            {
                "success": False,
                "error": (
                    "Account could not be created."
                )
            }
        ), 500

    return jsonify(
        {
            "success": True,
            "message": (
                "Account created successfully."
            ),
            "business": {
                "id": business.id,
                "name": business.name
            },
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email,
                "business_id": user.business_id
            }
        }
    ), 201


# ============================================================
# LOGIN
# ============================================================

@app.route(
    "/login",
    methods=["POST"]
)
def login():

    data = request.get_json(
        silent=True
    ) or {}

    email = (
        data.get("email")
        or ""
    ).strip().lower()

    password = (
        data.get("password")
        or ""
    )

    user = User.query.filter_by(
        email=email
    ).first()

    if not user:

        return jsonify(
            {
                "success": False,
                "error": (
                    "Invalid email or password."
                )
            }
        ), 401

    # FIX: Passwords are stored as password hashes.
    if not user.check_password(
        password
    ):

        return jsonify(
            {
                "success": False,
                "error": (
                    "Invalid email or password."
                )
            }
        ), 401

    return jsonify(
        {
            "success": True,
            "message": "Login successful.",
            "user": {
                "id": user.id,
                "email": user.email,
                "business_id": (
                    user.business_id
                )
            }
        }
    )


# ============================================================
# CHAT
# ============================================================

@app.route(
    "/chat",
    methods=["POST"]
)
def chat():

    data = request.get_json(
        silent=True
    ) or {}

    user_id = (
        data.get("user_id")
        or ""
    )

    business_id = data.get(
        "business_id"
    )

    message = (
        data.get("message")
        or ""
    ).strip()

    # ========================================================
    # RESOLVE USER / BUSINESS
    # ========================================================

    user = None

    if user_id:

        try:

            numeric_user_id = int(
                user_id
            )

            user = db.session.get(
                User,
                numeric_user_id
            )

        except (
            TypeError,
            ValueError
        ):

            user = None

    # If business_id was not supplied by the frontend,
    # recover it from the logged-in user's account.

    if business_id is None and user:

        business_id = user.business_id

    # ========================================================
    # VALIDATION
    # ========================================================

    if not user_id:

        return jsonify(
            {
                "success": False,
                "error": "user_id is required."
            }
        ), 400

    if business_id is None:

        return jsonify(
            {
                "success": False,
                "error": (
                    "business_id is required."
                )
            }
        ), 400

    if not message:

        return jsonify(
            {
                "success": False,
                "error": "message is required."
            }
        ), 400

    # ========================================================
    # BUSINESS
    # ========================================================

    business = db.session.get(
        Business,
        business_id
    )

    if not business:

        return jsonify(
            {
                "success": False,
                "error": "Business not found."
            }
        ), 404

    # ========================================================
    # CUSTOMER
    # ========================================================

    customer = get_or_create_customer(
        user_id,
        business_id
    )

    extracted = (
        extract_customer_information(
            message
        )
    )

    if extracted:

        if extracted.get("name"):

            customer.name = (
                extracted["name"]
            )

        if extracted.get("email"):

            customer.email = (
                extracted["email"]
            )

        if extracted.get("phone"):

            customer.phone = (
                extracted["phone"]
            )

        db.session.commit()

    # ========================================================
    # PURCHASE INTENT
    # ========================================================

    purchase_intent = (
        detect_purchase_intent(
            message
        )
    )

    # ========================================================
    # DIRECT PURCHASE WORKFLOW
    # ========================================================

    if purchase_intent:

        direct_purchase = (
            process_direct_purchase(
                message=message,
                business_id=business_id,
                customer=customer
            )
        )

        if direct_purchase.get(
            "handled"
        ):

            user_message = Message(
                user_id=user_id,
                business_id=business_id,
                role="user",
                content=message
            )

            assistant_message = Message(
                user_id=user_id,
                business_id=business_id,
                role="assistant",
                content=direct_purchase["message"]
            )

            db.session.add(
                user_message
            )

            db.session.add(
                assistant_message
            )

            db.session.commit()

            response_data = {
                "success": True,
                "user_id": user_id,
                "customer": {
                    "id": customer.id,
                    "name": customer.name,
                    "email": customer.email,
                    "phone": customer.phone
                },
                "message": direct_purchase["message"]
            }

            if direct_purchase.get(
                "order"
            ):

                response_data["order"] = (
                    direct_purchase["order"]
                )

            return jsonify(
                response_data
            )

    # ========================================================
    # NORMAL AI CONVERSATION
    # ========================================================

    previous_messages = Message.query.filter_by(
        user_id=user_id,
        business_id=business_id
    ).order_by(
        Message.created_at.asc()
    ).all()

    conversation = []

    customer_context = {
        "customer_id": customer.id,
        "name": customer.name,
        "email": customer.email,
        "phone": customer.phone
    }

    conversation.append(
        {
            "role": "developer",
            "content": (
                "CUSTOMER INFORMATION:\n"
                f"{customer_context}"
            )
        }
    )

    for previous_message in previous_messages:

        conversation.append(
            {
                "role": (
                    "user"
                    if previous_message.role == "user"
                    else "assistant"
                ),
                "content": (
                    previous_message.content
                )
            }
        )

    conversation.append(
        {
            "role": "user",
            "content": message
        }
    )

    try:

        ai_response = ai_provider.generate_response(
            conversation,
            business_id=business_id,
            business_currency=(
                business.currency
                or "ZAR"
            ),
            tool_executor=lambda tool_name, arguments: (
                execute_ai_tool(
                    tool_name,
                    arguments,
                    business_id,
                    customer
                )
            ),
            purchase_intent=purchase_intent
        )

    except Exception as error:

        print(
            "AI provider error:",
            error
        )

        return jsonify(
            {
                "success": False,
                "error": (
                    "I couldn't connect to the "
                    "AICA AI engine."
                )
            }
        ), 500

    # ========================================================
    # SAVE CONVERSATION
    # ========================================================

    user_message = Message(
        user_id=user_id,
        business_id=business_id,
        role="user",
        content=message
    )

    assistant_message = Message(
        user_id=user_id,
        business_id=business_id,
        role="assistant",
        content=ai_response
    )

    db.session.add(
        user_message
    )

    db.session.add(
        assistant_message
    )

    db.session.commit()

    return jsonify(
        {
            "success": True,
            "user_id": user_id,
            "customer": {
                "id": customer.id,
                "name": customer.name,
                "email": customer.email,
                "phone": customer.phone
            },
            "message": ai_response
        }
    )


# ============================================================
# PRODUCTS
# ============================================================

@app.route(
    "/products/<int:business_id>",
    methods=["GET", "POST"]
)
def get_products(
    business_id
):

    # ========================================================
    # GET PRODUCTS
    # ========================================================

    if request.method == "GET":

        products = Product.query.filter_by(
            business_id=business_id
        ).order_by(
            Product.created_at.desc()
        ).all()

        return jsonify(
            {
                "success": True,
                "products": [
                    product_to_dict(
                        product
                    )
                    for product in products
                ]
            }
        )

    # ========================================================
    # CREATE PRODUCT
    # ========================================================

    data = request.get_json(
        silent=True
    ) or {}

    name = str(
        data.get("name") or ""
    ).strip()

    if not name:

        return jsonify(
            {
                "success": False,
                "error": "Product name is required."
            }
        ), 400

    # --------------------------------------------------------
    # VERIFY BUSINESS
    # --------------------------------------------------------

    business = db.session.get(
        Business,
        business_id
    )

    if not business:

        return jsonify(
            {
                "success": False,
                "error": "Business not found."
            }
        ), 404

    # --------------------------------------------------------
    # SELLING PRICE
    # --------------------------------------------------------

    try:

        price = Decimal(
            str(
                data.get(
                    "price",
                    0
                )
            )
        )

        if price < 0:
            raise ValueError

    except (
        TypeError,
        ValueError,
        ArithmeticError
    ):

        return jsonify(
            {
                "success": False,
                "error": "Invalid selling price."
            }
        ), 400

    # --------------------------------------------------------
    # COST PRICE
    # --------------------------------------------------------

    cost_price = data.get(
        "cost_price"
    )

    if (
        cost_price is None
        or cost_price == ""
    ):

        cost_price = None

    else:

        try:

            cost_price = Decimal(
                str(cost_price)
            )

            if cost_price < 0:
                raise ValueError

        except (
            TypeError,
            ValueError,
            ArithmeticError
        ):

            return jsonify(
                {
                    "success": False,
                    "error": "Invalid cost price."
                }
            ), 400

    # --------------------------------------------------------
    # STOCK QUANTITY
    # --------------------------------------------------------

    try:

        stock_quantity = int(
            data.get(
                "stock_quantity",
                0
            )
        )

        if stock_quantity < 0:
            raise ValueError

    except (
        TypeError,
        ValueError
    ):

        return jsonify(
            {
                "success": False,
                "error": "Invalid stock quantity."
            }
        ), 400

    # --------------------------------------------------------
    # LOW STOCK THRESHOLD
    # --------------------------------------------------------

    try:

        low_stock_threshold = int(
            data.get(
                "low_stock_threshold",
                5
            )
        )

        if low_stock_threshold < 0:
            raise ValueError

    except (
        TypeError,
        ValueError
    ):

        return jsonify(
            {
                "success": False,
                "error": (
                    "Invalid low stock threshold."
                )
            }
        ), 400

    # --------------------------------------------------------
    # STATUS
    # --------------------------------------------------------

    status = str(
        data.get(
            "status",
            "active"
        ) or "active"
    ).strip().lower()

    if status not in {
        "active",
        "archived"
    }:

        return jsonify(
            {
                "success": False,
                "error": "Invalid product status."
            }
        ), 400

    # --------------------------------------------------------
    # CREATE PRODUCT
    # --------------------------------------------------------

    product = Product(
        business_id=business_id,
        name=name,
        sku=(
            str(
                data.get("sku")
            ).strip()
            if data.get("sku")
            else None
        ),
        description=(
            str(
                data.get("description")
            ).strip()
            if data.get("description")
            else None
        ),
        category=(
            str(
                data.get("category")
            ).strip()
            if data.get("category")
            else None
        ),
        price=price,
        cost_price=cost_price,
        stock_quantity=stock_quantity,
        low_stock_threshold=low_stock_threshold,
        status=status
    )

    db.session.add(product)

    try:

        db.session.commit()

    except Exception as error:

        db.session.rollback()

        print(
            "Product creation error:",
            error
        )

        return jsonify(
            {
                "success": False,
                "error": (
                    "Product could not be created."
                )
            }
        ), 500

    return jsonify(
        {
            "success": True,
            "message": (
                "Product created successfully."
            ),
            "product": product_to_dict(
                product
            )
        }
    ), 201


@app.route(
    "/products/<int:business_id>/search",
    methods=["GET"]
)
def search_products_endpoint(
    business_id
):

    query = (
        request.args.get(
            "q",
            ""
        )
        .strip()
    )

    return jsonify(
        search_products(
            business_id,
            query
        )
    )


@app.route(
    "/products/<int:business_id>/<int:product_id>",
    methods=["GET", "PUT"]
)
def get_product(
    business_id,
    product_id
):

    product = Product.query.filter_by(
        id=product_id,
        business_id=business_id
    ).first()

    if not product:

        return jsonify(
            {
                "success": False,
                "error": "Product not found."
            }
        ), 404

    # ========================================================
    # GET PRODUCT
    # ========================================================

    if request.method == "GET":

        return jsonify(
            {
                "success": True,
                "product": product_to_dict(
                    product
                )
            }
        )

    # ========================================================
    # UPDATE PRODUCT
    # ========================================================

    data = request.get_json(
        silent=True
    ) or {}

    # --------------------------------------------------------
    # PRODUCT NAME
    # --------------------------------------------------------

    if "name" in data:

        name = str(
            data.get("name") or ""
        ).strip()

        if not name:

            return jsonify(
                {
                    "success": False,
                    "error": "Product name is required."
                }
            ), 400

        product.name = name

    # --------------------------------------------------------
    # SKU
    # --------------------------------------------------------

    if "sku" in data:

        product.sku = (
            str(
                data["sku"]
            ).strip()
            if data["sku"] is not None
            else None
        )

    # --------------------------------------------------------
    # DESCRIPTION
    # --------------------------------------------------------

    if "description" in data:

        product.description = (
            str(
                data["description"]
            ).strip()
            if data["description"] is not None
            else None
        )

    # --------------------------------------------------------
    # CATEGORY
    # --------------------------------------------------------

    if "category" in data:

        product.category = (
            str(
                data["category"]
            ).strip()
            if data["category"] is not None
            else None
        )

    # --------------------------------------------------------
    # SELLING PRICE
    # --------------------------------------------------------

    if "price" in data:

        try:

            price = Decimal(
                str(data["price"])
            )

            if price < 0:
                raise ValueError

            product.price = price

        except (
            TypeError,
            ValueError,
            ArithmeticError
        ):

            return jsonify(
                {
                    "success": False,
                    "error": "Invalid selling price."
                }
            ), 400

    # --------------------------------------------------------
    # COST PRICE
    # --------------------------------------------------------

    if "cost_price" in data:

        if data["cost_price"] is None:

            product.cost_price = None

        else:

            try:

                cost_price = Decimal(
                    str(data["cost_price"])
                )

                if cost_price < 0:
                    raise ValueError

                product.cost_price = cost_price

            except (
                TypeError,
                ValueError,
                ArithmeticError
            ):

                return jsonify(
                    {
                        "success": False,
                        "error": "Invalid cost price."
                    }
                ), 400

    # --------------------------------------------------------
    # STOCK QUANTITY
    # --------------------------------------------------------

    if "stock_quantity" in data:

        try:

            stock_quantity = int(
                data["stock_quantity"]
            )

            if stock_quantity < 0:
                raise ValueError

            product.stock_quantity = (
                stock_quantity
            )

        except (
            TypeError,
            ValueError
        ):

            return jsonify(
                {
                    "success": False,
                    "error": "Invalid stock quantity."
                }
            ), 400

    # --------------------------------------------------------
    # LOW STOCK THRESHOLD
    # --------------------------------------------------------

    if "low_stock_threshold" in data:

        try:

            threshold = int(
                data["low_stock_threshold"]
            )

            if threshold < 0:
                raise ValueError

            product.low_stock_threshold = (
                threshold
            )

        except (
            TypeError,
            ValueError
        ):

            return jsonify(
                {
                    "success": False,
                    "error": (
                        "Invalid low stock threshold."
                    )
                }
            ), 400

    # --------------------------------------------------------
    # STATUS
    # --------------------------------------------------------

    if "status" in data:

        status = str(
            data.get("status") or ""
        ).strip().lower()

        allowed_statuses = {
            "active",
            "archived"
        }

        if status not in allowed_statuses:

            return jsonify(
                {
                    "success": False,
                    "error": "Invalid product status."
                }
            ), 400

        product.status = status

    # --------------------------------------------------------
    # SAVE CHANGES
    # --------------------------------------------------------

    try:

        db.session.commit()

    except Exception as error:

        db.session.rollback()

        print(
            "Product update error:",
            error
        )

        return jsonify(
            {
                "success": False,
                "error": (
                    "Product could not be updated."
                )
            }
        ), 500

    return jsonify(
        {
            "success": True,
            "message": (
                "Product updated successfully."
            ),
            "product": product_to_dict(
                product
            )
        }
    )


# ============================================================
# TOOL SEARCH PRODUCTS
# ============================================================

@app.route(
    "/tools/search-products/<int:business_id>",
    methods=["GET"]
)
def tool_search_products(
    business_id
):

    query = (
        request.args.get(
            "q",
            ""
        )
        .strip()
    )

    return jsonify(
        search_products(
            business_id,
            query
        )
    )


# ============================================================
# TOOL CREATE ORDER
# ============================================================

@app.route(
    "/tools/create-order/<int:business_id>",
    methods=["POST"]
)
def tool_create_order(
    business_id
):

    data = request.get_json(
        silent=True
    ) or {}

    result = create_order(
        business_id=business_id,
        customer_id=data.get(
            "customer_id"
        ),
        product_id=data.get(
            "product_id"
        ),
        quantity=data.get(
            "quantity"
        )
    )

    status_code = (
        200
        if result.get("success")
        else 400
    )

    return jsonify(
        result
    ), status_code


# ============================================================
# ORDERS
# ============================================================

@app.route(
    "/orders/<int:business_id>",
    methods=["GET"]
)
def get_orders(
    business_id
):

    orders = Order.query.filter_by(
        business_id=business_id
    ).order_by(
        Order.created_at.desc()
    ).all()

    return jsonify(
        {
            "success": True,
            "orders": [
                order_to_dict(
                    order
                )
                for order in orders
            ]
        }
    )


@app.route(
    "/orders/<int:business_id>",
    methods=["POST"]
)
def create_order_endpoint(
    business_id
):

    data = request.get_json(
        silent=True
    ) or {}

    result = create_order(
        business_id=business_id,
        customer_id=data.get(
            "customer_id"
        ),
        product_id=data.get(
            "product_id"
        ),
        quantity=data.get(
            "quantity"
        )
    )

    status_code = (
        201
        if result.get("success")
        else 400
    )

    return jsonify(
        result
    ), status_code


@app.route(
    "/orders/<int:business_id>/<int:order_id>",
    methods=["GET"]
)
def get_order(
    business_id,
    order_id
):

    order = Order.query.filter_by(
        id=order_id,
        business_id=business_id
    ).first()

    if not order:

        return jsonify(
            {
                "success": False,
                "error": "Order not found."
            }
        ), 404

    return jsonify(
        {
            "success": True,
            "order": order_to_dict(
                order
            )
        }
    )


# ============================================================
# RUN
# ============================================================

if __name__ == "__main__":

    app.run(
        host="127.0.0.1",
        port=5050,
        debug=True
    )

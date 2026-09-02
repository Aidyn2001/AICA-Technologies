from flask import Flask, jsonify, request
from datetime import datetime, timedelta

from flask_cors import CORS

from ai.provider_factory import get_ai_provider

from database.models import (
    db,
    Business,
    User,
    Subscription,
    Customer,
    Message
)

from services.customer_extractor import extract_customer_information


app = Flask(__name__)


CORS(app)


# --------------------------------------------------
# Database configuration
# --------------------------------------------------

app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///db.sqlite3"
app.config["SQLALCHEMY_TRACK_MODIFICATIONS"] = False

db.init_app(app)


# --------------------------------------------------
# AI provider
# --------------------------------------------------

ai = get_ai_provider()


# ==================================================
# HOME
# ==================================================


@app.route("/")
def home():

    return "AICA Technologies AI Agent is running!"


# ==================================================
# BUSINESS MANAGEMENT
# ==================================================


@app.route("/businesses", methods=["POST"])
def create_business():

    data = request.get_json()

    if not data:
        return jsonify({
            "error": "Request data is required."
        }), 400


    name = data.get("name")
    email = data.get("email")
    phone = data.get("phone")


    if not name or not name.strip():

        return jsonify({
            "error": "Business name is required."
        }), 400


    try:

        business = Business(

            name=name.strip(),

            email=(
                email.strip().lower()
                if email
                else None
            ),

            phone=(
                phone.strip()
                if phone
                else None
            )

        )


        db.session.add(business)

        db.session.flush()


        # ------------------------------------------
        # Start 7-day free trial
        # ------------------------------------------

        trial_started = datetime.utcnow()

        trial_ends = (
            trial_started +
            timedelta(days=7)
        )


        subscription = Subscription(

            business_id=business.id,

            plan="trial",

            status="active",

            trial_started_at=trial_started,

            trial_ends_at=trial_ends

        )


        db.session.add(subscription)

        db.session.commit()


        return jsonify({

            "message": (
                "Business created successfully "
                "with a 7-day free trial."
            ),

            "business": {

                "id": business.id,

                "name": business.name,

                "email": business.email,

                "phone": business.phone

            },

            "subscription": {

                "plan": subscription.plan,

                "status": subscription.status,

                "trial_started_at": (
                    subscription.trial_started_at.isoformat()
                ),

                "trial_ends_at": (
                    subscription.trial_ends_at.isoformat()
                )

            }

        }), 201


    except Exception as error:

        db.session.rollback()

        return jsonify({
            "error": str(error)
        }), 500


# ==================================================
# GET BUSINESS
# ==================================================


@app.route(
    "/businesses/<int:business_id>",
    methods=["GET"]
)
def get_business(business_id):

    business = Business.query.get(
        business_id
    )


    if not business:

        return jsonify({
            "error": "Business not found."
        }), 404


    subscription = Subscription.query.filter_by(
        business_id=business.id
    ).first()


    return jsonify({

        "business": {

            "id": business.id,

            "name": business.name,

            "email": business.email,

            "phone": business.phone

        },

        "subscription": (

            {

                "plan": subscription.plan,

                "status": subscription.status,

                "trial_started_at": (
                    subscription.trial_started_at.isoformat()
                    if subscription.trial_started_at
                    else None
                ),

                "trial_ends_at": (
                    subscription.trial_ends_at.isoformat()
                    if subscription.trial_ends_at
                    else None
                )

            }

            if subscription

            else None

        )

    }), 200


# ==================================================
# USER REGISTRATION
# ==================================================


@app.route("/signup", methods=["POST"])
def signup():

    data = request.get_json()


    if not data:

        return jsonify({
            "error": "Request data is required."
        }), 400


    # ------------------------------------------
    # Get signup information
    # ------------------------------------------

    business_name = data.get("business_name")
    name = data.get("name")
    email = data.get("email")
    password = data.get("password")
    confirm_password = data.get("confirm_password")


    # ------------------------------------------
    # Validate required fields
    # ------------------------------------------

    if not business_name:

        return jsonify({
            "error": "Business name is required."
        }), 400


    if not name:

        return jsonify({
            "error": "Name is required."
        }), 400


    if not email:

        return jsonify({
            "error": "Email is required."
        }), 400


    if not password:

        return jsonify({
            "error": "Password is required."
        }), 400


    if not confirm_password:

        return jsonify({
            "error": "Password confirmation is required."
        }), 400


    # ------------------------------------------
    # Clean fields
    # ------------------------------------------

    business_name = business_name.strip()

    name = name.strip()

    email = email.strip().lower()


    if not business_name:

        return jsonify({
            "error": "Business name is required."
        }), 400


    if not name:

        return jsonify({
            "error": "Name is required."
        }), 400


    # ------------------------------------------
    # Validate password
    # ------------------------------------------

    if len(password) < 8:

        return jsonify({
            "error": "Password must be at least 8 characters."
        }), 400


    if password != confirm_password:

        return jsonify({
            "error": "Passwords do not match."
        }), 400


    try:

        # ------------------------------------------
        # Check existing account
        # ------------------------------------------

        existing_user = User.query.filter_by(
            email=email
        ).first()


        if existing_user:

            return jsonify({
                "error": (
                    "An account with this email "
                    "already exists."
                )
            }), 409


        # ------------------------------------------
        # Create business
        # ------------------------------------------

        business = Business(

            name=business_name,

            email=email

        )


        db.session.add(business)

        db.session.flush()


        # ------------------------------------------
        # Create 7-day trial
        # ------------------------------------------

        trial_started = datetime.utcnow()

        trial_ends = (
            trial_started +
            timedelta(days=7)
        )


        subscription = Subscription(

            business_id=business.id,

            plan="trial",

            status="active",

            trial_started_at=trial_started,

            trial_ends_at=trial_ends

        )


        db.session.add(subscription)


        # ------------------------------------------
        # Create user
        # ------------------------------------------

        user = User(

            business_id=business.id,

            name=name,

            email=email

        )


        user.set_password(password)


        db.session.add(user)


        # ------------------------------------------
        # Save everything
        # ------------------------------------------

        db.session.commit()


        # ------------------------------------------
        # Return account information
        # ------------------------------------------

        return jsonify({

            "message": (
                "AICA account created successfully. "
                "Your 7-day free trial has started."
            ),

            "user": {

                "id": user.id,

                "name": user.name,

                "email": user.email,

                "business_id": user.business_id

            },

            "business": {

                "id": business.id,

                "name": business.name,

                "email": business.email

            },

            "subscription": {

                "plan": subscription.plan,

                "status": subscription.status,

                "trial_started_at": (
                    subscription.trial_started_at.isoformat()
                ),

                "trial_ends_at": (
                    subscription.trial_ends_at.isoformat()
                )

            }

        }), 201


    except Exception as error:

        db.session.rollback()

        return jsonify({
            "error": str(error)
        }), 500


# ==================================================
# USER LOGIN
# ==================================================


@app.route("/login", methods=["POST"])
def login():

    data = request.get_json()


    if not data:

        return jsonify({
            "error": "Request data is required."
        }), 400


    email = data.get("email")
    password = data.get("password")


    if not email or not password:

        return jsonify({
            "error": "Email and password are required."
        }), 400


    email = email.strip().lower()


    try:

        user = User.query.filter_by(
            email=email
        ).first()


        if not user:

            return jsonify({
                "error": "Invalid email or password."
            }), 401


        if not user.check_password(password):

            return jsonify({
                "error": "Invalid email or password."
            }), 401


        return jsonify({

            "message": "Login successful.",

            "user": {

                "id": user.id,

                "name": user.name,

                "email": user.email,

                "business_id": user.business_id

            }

        }), 200


    except Exception as error:

        return jsonify({
            "error": str(error)
        }), 500


# ==================================================
# AI CHAT
# ==================================================


@app.route("/chat", methods=["POST"])
def chat():

    data = request.get_json()


    if not data or "message" not in data:

        return jsonify({
            "error": "Message is required."
        }), 400


    message = data["message"]


    user_id = data.get(
        "user_id",
        "default_user"
    )


    name = data.get("name")

    email = data.get("email")

    phone = data.get("phone")


    try:

        # ------------------------------------------
        # Find or create customer
        # ------------------------------------------

        customer = Customer.query.filter_by(
            user_id=user_id
        ).first()


        if not customer:

            customer = Customer(

                user_id=user_id,

                name=name,

                email=email,

                phone=phone

            )

            db.session.add(customer)


        else:

            if name:
                customer.name = name

            if email:
                customer.email = email

            if phone:
                customer.phone = phone


        # ------------------------------------------
        # Extract customer information
        # ------------------------------------------

        extracted = extract_customer_information(
            message
        )


        if extracted.get("name"):

            customer.name = extracted["name"]


        if extracted.get("email"):

            customer.email = extracted["email"]


        if extracted.get("phone"):

            customer.phone = extracted["phone"]


        db.session.commit()


        # ------------------------------------------
        # Save incoming message
        # ------------------------------------------

        user_message = Message(

            user_id=user_id,

            role="user",

            content=message

        )


        db.session.add(user_message)

        db.session.commit()


        # ------------------------------------------
        # Conversation history
        # ------------------------------------------

        messages = Message.query.filter_by(
            user_id=user_id
        ).order_by(
            Message.id.asc()
        ).all()


        conversation = [

            {

                "role": msg.role,

                "content": msg.content

            }

            for msg in messages

        ]


        # ------------------------------------------
        # Customer context
        # ------------------------------------------

        customer_context = (

            "Customer information:\n"

            f"Name: "
            f"{customer.name or 'Not provided'}\n"

            f"Email: "
            f"{customer.email or 'Not provided'}\n"

            f"Phone: "
            f"{customer.phone or 'Not provided'}"

        )


        ai_input = [

            {

                "role": "developer",

                "content": customer_context

            }

        ]


        ai_input.extend(
            conversation
        )


        # ------------------------------------------
        # Generate AI response
        # ------------------------------------------

        response = ai.generate_response(
            ai_input
        )


        # ------------------------------------------
        # Save AICA response
        # ------------------------------------------

        assistant_message = Message(

            user_id=user_id,

            role="assistant",

            content=response

        )


        db.session.add(
            assistant_message
        )


        db.session.commit()


        return jsonify({

            "user_id": user_id,

            "customer": {

                "name": customer.name,

                "email": customer.email,

                "phone": customer.phone

            },

            "message": message,

            "response": response

        })


    except Exception as error:

        db.session.rollback()

        return jsonify({
            "error": str(error)
        }), 500


# ==================================================
# CREATE DATABASE TABLES
# ==================================================


with app.app_context():

    db.create_all()


# ==================================================
# START APPLICATION
# ==================================================


if __name__ == "__main__":

    app.run(

        host="127.0.0.1",

        port=5050,

        debug=False,

        use_reloader=False

    )
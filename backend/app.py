from flask import Flask, jsonify, request
from flask_cors import CORS

from ai.provider_factory import get_ai_provider
from database.models import db, Customer, Message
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


# --------------------------------------------------
# Routes
# --------------------------------------------------

@app.route("/")
def home():
    return "AICA Technologies AI Agent is running!"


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

    # These fields are optional.
    #
    # They are still supported so that external systems
    # such as WhatsApp can provide known customer details.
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
            # --------------------------------------
            # Update explicitly supplied information
            # --------------------------------------

            if name:
                customer.name = name

            if email:
                customer.email = email

            if phone:
                customer.phone = phone

        # ------------------------------------------
        # Extract customer information from message
        # ------------------------------------------

        extracted = extract_customer_information(
            message
        )

        # ------------------------------------------
        # Save extracted information
        #
        # Only update fields when the extractor
        # actually found a value.
        # ------------------------------------------

        if extracted.get("name"):
            customer.name = extracted["name"]

        if extracted.get("email"):
            customer.email = extracted["email"]

        if extracted.get("phone"):
            customer.phone = extracted["phone"]

        db.session.commit()

        # ------------------------------------------
        # Save incoming user message
        # ------------------------------------------

        user_message = Message(
            user_id=user_id,
            role="user",
            content=message
        )

        db.session.add(user_message)
        db.session.commit()

        # ------------------------------------------
        # Retrieve conversation history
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
        # Build customer context
        # ------------------------------------------

        customer_context = (
            "Customer information:\n"
            f"Name: {customer.name or 'Not provided'}\n"
            f"Email: {customer.email or 'Not provided'}\n"
            f"Phone: {customer.phone or 'Not provided'}"
        )

        # ------------------------------------------
        # Add customer context to AI conversation
        # ------------------------------------------

        ai_input = [
            {
                "role": "developer",
                "content": customer_context
            }
        ]

        ai_input.extend(conversation)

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

        db.session.add(assistant_message)
        db.session.commit()

        # ------------------------------------------
        # Return API response
        # ------------------------------------------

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


# --------------------------------------------------
# Create database tables
# --------------------------------------------------

with app.app_context():
    db.create_all()


# --------------------------------------------------
# Start application
# --------------------------------------------------

if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=5050,
        debug=False,
        use_reloader=False
    )

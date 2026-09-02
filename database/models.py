from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash


db = SQLAlchemy()


# ==================================================
# BUSINESS
# ==================================================


class Business(db.Model):
    """
    Represents a business using AICA.

    Each business has its own customers, products,
    orders, invoices, messages, AI configuration,
    subscription, and WhatsApp connection.
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    name = db.Column(
        db.String(255),
        nullable=False
    )

    email = db.Column(
        db.String(255),
        nullable=True
    )

    phone = db.Column(
        db.String(30),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )


# ==================================================
# USER
# ==================================================


class User(db.Model):
    """
    Stores AICA application users.

    Each user belongs to a business.

    Passwords are never stored directly.
    They are stored as secure password hashes.
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    business_id = db.Column(
        db.Integer,
        db.ForeignKey("business.id"),
        nullable=True
    )

    name = db.Column(
        db.String(255),
        nullable=False
    )

    email = db.Column(
        db.String(255),
        unique=True,
        nullable=False
    )

    password_hash = db.Column(
        db.String(255),
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )


    def set_password(self, password):
        """
        Hash and store a user's password.
        """

        self.password_hash = generate_password_hash(
            password
        )


    def check_password(self, password):
        """
        Check a password against the stored hash.
        """

        return check_password_hash(
            self.password_hash,
            password
        )


# ==================================================
# SUBSCRIPTION
# ==================================================


class Subscription(db.Model):
    """
    Stores the subscription status for a business.

    Every AICA business starts with a 7-day free trial.

    The subscription system is kept separate from the
    Business model so AICA can later support:

    - Free trials
    - Monthly subscriptions
    - Annual subscriptions
    - Different pricing plans
    - Cancelled subscriptions
    - Expired subscriptions
    - Suspended accounts
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    business_id = db.Column(
        db.Integer,
        db.ForeignKey("business.id"),
        nullable=False,
        unique=True
    )

    plan = db.Column(
        db.String(50),
        nullable=False,
        default="trial"
    )

    status = db.Column(
        db.String(50),
        nullable=False,
        default="active"
    )

    trial_started_at = db.Column(
        db.DateTime,
        nullable=True
    )

    trial_ends_at = db.Column(
        db.DateTime,
        nullable=True
    )

    subscription_started_at = db.Column(
        db.DateTime,
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )


# ==================================================
# CUSTOMER
# ==================================================


class Customer(db.Model):
    """
    Stores information about a customer.

    Customers belong to a specific business.
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    business_id = db.Column(
        db.Integer,
        db.ForeignKey("business.id"),
        nullable=True
    )

    user_id = db.Column(
        db.String(100),
        unique=True,
        nullable=False
    )

    name = db.Column(
        db.String(100),
        nullable=True
    )

    email = db.Column(
        db.String(255),
        nullable=True
    )

    phone = db.Column(
        db.String(30),
        nullable=True
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )

    updated_at = db.Column(
        db.DateTime,
        server_default=db.func.now(),
        onupdate=db.func.now()
    )


# ==================================================
# MESSAGE
# ==================================================


class Message(db.Model):
    """
    Stores individual messages exchanged
    between a customer and AICA.

    Messages belong to a specific business.
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    business_id = db.Column(
        db.Integer,
        db.ForeignKey("business.id"),
        nullable=True
    )

    user_id = db.Column(
        db.String(100),
        nullable=False
    )

    role = db.Column(
        db.String(20),
        nullable=False
    )

    content = db.Column(
        db.Text,
        nullable=False
    )

    created_at = db.Column(
        db.DateTime,
        server_default=db.func.now()
    )
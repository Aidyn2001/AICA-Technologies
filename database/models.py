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

    business_type = db.Column(
        db.String(100),
        nullable=True
    )

    description = db.Column(
        db.Text,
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

    country = db.Column(
        db.String(100),
        nullable=True,
        default="South Africa"
    )

    currency = db.Column(
        db.String(10),
        nullable=True,
        default="ZAR"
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


# ==================================================
# PRODUCT
# ==================================================


class Product(db.Model):
    """
    Stores products belonging to an AICA business.

    Products are the source of truth for AICA's
    catalogue and inventory system.

    Products can eventually be created through:

    - Manual entry
    - Excel/CSV imports
    - Shopify integrations
    - WooCommerce integrations
    - POS integrations
    - Other external systems
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    business_id = db.Column(
        db.Integer,
        db.ForeignKey("business.id"),
        nullable=False
    )

    name = db.Column(
        db.String(255),
        nullable=False
    )

    sku = db.Column(
        db.String(100),
        nullable=True
    )

    description = db.Column(
        db.Text,
        nullable=True
    )

    category = db.Column(
        db.String(100),
        nullable=True
    )

    price = db.Column(
        db.Numeric(10, 2),
        nullable=False,
        default=0
    )

    cost_price = db.Column(
        db.Numeric(10, 2),
        nullable=True
    )

    stock_quantity = db.Column(
        db.Integer,
        nullable=False,
        default=0
    )

    low_stock_threshold = db.Column(
        db.Integer,
        nullable=False,
        default=5
    )

    status = db.Column(
        db.String(20),
        nullable=False,
        default="active"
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
# ORDER
# ==================================================


class Order(db.Model):
    """
    Stores customer orders.

    An order belongs to a specific business and can
    optionally be linked to a customer.

    The order total is stored so historical orders
    remain accurate even if product prices change later.
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    business_id = db.Column(
        db.Integer,
        db.ForeignKey("business.id"),
        nullable=False
    )

    customer_id = db.Column(
        db.Integer,
        db.ForeignKey("customer.id"),
        nullable=True
    )

    status = db.Column(
        db.String(30),
        nullable=False,
        default="pending"
    )

    currency = db.Column(
        db.String(10),
        nullable=False,
        default="ZAR"
    )

    total = db.Column(
        db.Numeric(10, 2),
        nullable=False,
        default=0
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
# ORDER ITEM
# ==================================================


class OrderItem(db.Model):
    """
    Stores individual products within an order.

    The unit price is stored at the time of purchase
    so historical orders remain accurate even when
    product prices change later.
    """

    id = db.Column(
        db.Integer,
        primary_key=True
    )

    order_id = db.Column(
        db.Integer,
        db.ForeignKey("order.id"),
        nullable=False
    )

    product_id = db.Column(
        db.Integer,
        db.ForeignKey("product.id"),
        nullable=False
    )

    quantity = db.Column(
        db.Integer,
        nullable=False
    )

    unit_price = db.Column(
        db.Numeric(10, 2),
        nullable=False
    )

    line_total = db.Column(
        db.Numeric(10, 2),
        nullable=False
    )
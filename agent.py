import re
from tools import get_order_status, get_order_details


def ecommerce_agent(message):

    message_lower = message.lower()

    # Find order number
    match = re.search(r"ORD\d+", message.upper())

    order_id = match.group() if match else None

    # Track order
    if order_id and (
        "where" in message_lower
        or "track" in message_lower
        or "status" in message_lower
    ):
        result = get_order_status(order_id)

        if "error" in result:
            return "Sorry, I couldn't find that order."

        return (
            f"Order {order_id} contains {result['product']}.\n"
            f"Status: {result['status']}\n"
            f"Expected delivery: {result['delivery']}"
        )

    # Order details
    if order_id and (
        "details" in message_lower
        or "information" in message_lower
    ):
        result = get_order_details(order_id)

        if "error" in result:
            return "Sorry, I couldn't find that order."

        return (
            f"Order ID: {order_id}\n"
            f"Product: {result['product']}\n"
            f"Price: ₹{result['price']}\n"
            f"Status: {result['status']}\n"
            f"Delivery: {result['delivery']}"
        )

    # Return
    if "return" in message_lower:
        return (
            "I can help you with your return. "
            "Please provide your order number, for example ORD1001."
        )

    # Refund
    if "refund" in message_lower:
        return (
            "I can help you with your refund. "
            "Please provide your order number."
        )

    # Greeting
    if "hello" in message_lower or "hi" in message_lower:
        return (
            "Hello! I am your E-commerce AI Support Agent. "
            "I can help with orders, returns and refunds."
        )

    return (
        "Sorry, I don't understand that yet. "
        "You can ask me about order tracking, returns or refunds."
    )
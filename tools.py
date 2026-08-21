import json


def get_order_status(order_id):
    with open("orders.json", "r") as file:
        orders = json.load(file)

    order = orders.get(order_id)

    if order:
        return {
            "order_id": order_id,
            "product": order["product"],
            "status": order["status"],
            "delivery": order["delivery"]
        }

    return {
        "error": "Order not found"
    }


def get_order_details(order_id):
    with open("orders.json", "r") as file:
        orders = json.load(file)

    order = orders.get(order_id)

    if order:
        return order

    return {
        "error": "Order not found"
    }
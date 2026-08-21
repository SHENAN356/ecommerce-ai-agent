from flask import Flask, render_template, request, jsonify
from agent import ecommerce_agent
from tools import get_order_status

app = Flask(__name__)


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        user_message = data.get("message", "").strip()

        if not user_message:
            return jsonify({
                "response": "Please enter a message."
            }), 400

        response = ecommerce_agent(user_message)

        return jsonify({
            "response": response
        })

    except Exception as e:
        print("Chat error:", e)

        return jsonify({
            "response": "Sorry, something went wrong. Please try again."
        }), 500


@app.route("/api/order", methods=["POST"])
def api_order():
    try:
        data = request.get_json()
        order_id = data.get("order_id", "").strip()

        if not order_id:
            return jsonify({
                "success": False,
                "message": "Please enter an order ID."
            }), 400

        order = get_order_status(order_id)

        if "error" in order:
            return jsonify({
                "success": False,
                "message": "Order not found."
            }), 404

        return jsonify({
            "success": True,
            "order_id": order["order_id"],
            "product": order["product"],
            "status": order["status"],
            "delivery": order["delivery"]
        })

    except Exception as e:
        print("Order API error:", e)

        return jsonify({
            "success": False,
            "message": "Something went wrong while checking the order."
        }), 500


if __name__ == "__main__":
    app.run(debug=True)
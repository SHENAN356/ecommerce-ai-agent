const ORDER_ENDPOINT = "/api/order";
const CHAT_ENDPOINT = "/chat";

const STATUS_FLOW = ["Processing", "Shipped", "Delivered"];

const BADGE_CLASSES = {
    "processing": "badge-processing",
    "shipped": "badge-shipped",
    "delivered": "badge-delivered",
    "cancelled": "badge-cancelled"
};

/* ---------- Helpers ---------- */

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function badgeClassFor(status) {
    const key = String(status).toLowerCase();
    return BADGE_CLASSES[key] || "badge-default";
}

function setLoading(isLoading) {
    const button = document.getElementById("checkBtn");
    button.disabled = isLoading;
    button.classList.toggle("loading", isLoading);
    button.querySelector(".btn-label").textContent =
        isLoading ? "Checking..." : "Check Order";
}

function showError(message) {
    const banner = document.getElementById("orderError");
    banner.innerHTML = `
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             stroke-linecap="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="12" y1="8" x2="12" y2="12"></line>
            <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
        <span>${escapeHtml(message)}</span>
    `;
    banner.hidden = false;
}

function clearMessages() {
    document.getElementById("orderError").hidden = true;
    document.getElementById("orderResult").innerHTML = "";
}

function fillOrderId(orderId) {
    const input = document.getElementById("orderId");
    input.value = orderId;
    input.focus();
    checkOrder();
}

/* ---------- Order tracking ---------- */

function renderSteps(status) {
    const currentIndex = STATUS_FLOW.findIndex(
        step => step.toLowerCase() === String(status).toLowerCase()
    );

    if (currentIndex === -1) {
        return "";
    }

    const stepsHtml = STATUS_FLOW.map((step, index) => {
        const isDone = index <= currentIndex;
        const isCurrent = index === currentIndex;

        const lineBefore = index === 0
            ? ""
            : `<div class="step-line ${index <= currentIndex ? "done" : ""}"></div>`;

        return `
            ${lineBefore}
            <div class="step ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}">
                <span class="step-dot">${isDone ? "&#10003;" : ""}</span>
                <span class="step-name">${step}</span>
            </div>
        `;
    }).join("");

    return `<div class="order-steps">${stepsHtml}</div>`;
}

function renderOrderCard(data) {
    document.getElementById("orderResult").innerHTML = `
        <article class="order-card">
            <div class="order-card-top">
                <div>
                    <span class="order-eyebrow">&#10003; Order found</span>
                    <h3 class="order-title">${escapeHtml(data.order_id)}</h3>
                    <p class="order-product">${escapeHtml(data.product)}</p>
                </div>
                <span class="badge ${badgeClassFor(data.status)}">${escapeHtml(data.status)}</span>
            </div>

            ${renderSteps(data.status)}

            <div class="order-details">
                <div class="detail-item">
                    <span class="detail-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path>
                            <polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline>
                            <line x1="12" y1="22.08" x2="12" y2="12"></line>
                        </svg>
                    </span>
                    <div>
                        <span class="detail-label">Product</span>
                        <strong>${escapeHtml(data.product)}</strong>
                    </div>
                </div>
                <div class="detail-item">
                    <span class="detail-icon">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                             stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <rect x="1" y="3" width="15" height="13"></rect>
                            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
                            <circle cx="5.5" cy="18.5" r="2.5"></circle>
                            <circle cx="18.5" cy="18.5" r="2.5"></circle>
                        </svg>
                    </span>
                    <div>
                        <span class="detail-label">Delivery</span>
                        <strong>${escapeHtml(data.delivery)}</strong>
                    </div>
                </div>
            </div>
        </article>
    `;
}

function renderNotFound(orderId) {
    document.getElementById("orderResult").innerHTML = `
        <article class="order-card order-card-empty">
            <span class="empty-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
                     stroke-linecap="round" aria-hidden="true">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                    <line x1="8.8" y1="8.8" x2="13.2" y2="13.2"></line>
                    <line x1="13.2" y1="8.8" x2="8.8" y2="13.2"></line>
                </svg>
            </span>
            <h3>No match for &ldquo;${escapeHtml(orderId)}&rdquo;</h3>
            <p>We couldn't find this order. Please double-check the ID —
               it looks like ORD followed by numbers (e.g. ORD1001).</p>
            <div class="tracker-hint center">
                <button type="button" class="chip" onclick="fillOrderId('ORD1001')">Try ORD1001</button>
                <button type="button" class="chip" onclick="fillOrderId('ORD1003')">Try ORD1003</button>
            </div>
        </article>
    `;
}

async function checkOrder() {
    const input = document.getElementById("orderId");
    const orderId = input.value.trim();

    clearMessages();

    if (!orderId) {
        showError("Please enter an order ID — for example ORD1001.");
        input.classList.add("shake");
        setTimeout(() => input.classList.remove("shake"), 500);
        input.focus();
        return;
    }

    setLoading(true);

    try {

        const response = await fetch(ORDER_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                order_id: orderId
            })
        });

        const data = await response.json();

        if (data.success) {
            renderOrderCard(data);
        } else {
            renderNotFound(orderId);
        }

    } catch (error) {

        console.error(error);
        showError("Something went wrong while contacting the server. Please try again.");

    } finally {
        setLoading(false);
    }
}

/* ---------- AI assistant chat ---------- */

function appendChatMessage(role, text) {
    const chatBox = document.getElementById("chatBox");

    const bubble = document.createElement("div");
    bubble.className = `message ${role}`;
    bubble.textContent = text;

    chatBox.appendChild(bubble);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function showTypingIndicator() {
    const chatBox = document.getElementById("chatBox");

    const typing = document.createElement("div");
    typing.className = "message bot typing";
    typing.id = "typingIndicator";
    typing.innerHTML = "<span></span><span></span><span></span>";

    chatBox.appendChild(typing);
    chatBox.scrollTop = chatBox.scrollHeight;
}

function removeTypingIndicator() {
    const typing = document.getElementById("typingIndicator");
    if (typing) {
        typing.remove();
    }
}

async function sendMessage() {
    const input = document.getElementById("chatInput");
    const text = input.value.trim();

    if (!text) {
        input.focus();
        return;
    }

    appendChatMessage("user", text);
    input.value = "";
    showTypingIndicator();

    try {

        const response = await fetch(CHAT_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                message: text
            })
        });

        const data = await response.json();

        removeTypingIndicator();
        appendChatMessage(
            "bot",
            data.response || "Sorry, something went wrong. Please try again."
        );

    } catch (error) {

        console.error(error);
        removeTypingIndicator();
        appendChatMessage(
            "bot",
            "I'm having trouble connecting right now. Please try again in a moment."
        );

    }
}

function sendQuickMessage(text) {
    const input = document.getElementById("chatInput");
    input.value = text;
    sendMessage();
}

/* ---------- Keyboard support ---------- */

document.addEventListener("DOMContentLoaded", () => {

    document.getElementById("orderId").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            checkOrder();
        }
    });

    document.getElementById("chatInput").addEventListener("keydown", event => {
        if (event.key === "Enter") {
            sendMessage();
        }
    });

});

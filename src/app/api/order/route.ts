import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { BUSINESS_CONFIG } from "@/config/business";

export const dynamic = "force-dynamic";

export interface OrderPayload {
  customerName: string;
  customerPhone: string;
  city: string;
  address: string;
  deliveryMethod?: "delivery" | "pickup";
  vehicle?: {
    make: string;
    model: string;
    year?: string | number;
  } | null;
  items: {
    id: string;
    name: string;
    quantity: number;
    price: number;
    variant?: string;
    beam?: string;
    socket?: string;
  }[];
  totalPrice: number;
  notes?: string;
}

// Helper to save order to local disk for persistence
function saveOrderLocally(order: Record<string, unknown>) {
  try {
    const dataDir = path.join(process.cwd(), "data");
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    const ordersFile = path.join(dataDir, "orders.json");
    let orders: unknown[] = [];
    if (fs.existsSync(ordersFile)) {
      try {
        orders = JSON.parse(fs.readFileSync(ordersFile, "utf-8"));
      } catch {
        orders = [];
      }
    }
    orders.unshift(order);
    fs.writeFileSync(ordersFile, JSON.stringify(orders.slice(0, 100), null, 2));
  } catch (err) {
    console.error("Local order persistence error:", err);
  }
}

// Function to dispatch direct WhatsApp message via API without user app redirect
async function sendDirectWhatsAppMessage(recipientPhone: string, messageText: string) {
  // Option 1: Meta WhatsApp Cloud API (Graph API)
  const metaToken = process.env.WHATSAPP_CLOUD_API_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;

  if (metaToken && phoneNumberId) {
    try {
      const res = await fetch(`https://graph.facebook.com/v19.0/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${metaToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          recipient_type: "individual",
          to: recipientPhone.replace(/\D/g, ""),
          type: "text",
          text: { preview_url: false, body: messageText },
        }),
      });
      const data = await res.json();
      return { success: res.ok, provider: "meta", data };
    } catch (err) {
      console.error("Meta WhatsApp Cloud API error:", err);
    }
  }

  // Option 2: UltraMsg API
  const ultraInstance = process.env.ULTRAMSG_INSTANCE_ID;
  const ultraToken = process.env.ULTRAMSG_TOKEN;
  if (ultraInstance && ultraToken) {
    try {
      const res = await fetch(`https://api.ultramsg.com/${ultraInstance}/messages/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
          token: ultraToken,
          to: recipientPhone.replace(/\D/g, ""),
          body: messageText,
        }),
      });
      const data = await res.json();
      return { success: res.ok, provider: "ultramsg", data };
    } catch (err) {
      console.error("UltraMsg API error:", err);
    }
  }

  // Option 3: Green-API
  const greenInstance = process.env.GREEN_API_INSTANCE_ID;
  const greenToken = process.env.GREEN_API_TOKEN;
  if (greenInstance && greenToken) {
    try {
      const chatId = `${recipientPhone.replace(/\D/g, "")}@c.us`;
      const res = await fetch(`https://api.green-api.com/waInstance${greenInstance}/sendMessage/${greenToken}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chatId, message: messageText }),
      });
      const data = await res.json();
      return { success: res.ok, provider: "green-api", data };
    } catch (err) {
      console.error("Green-API error:", err);
    }
  }

  // Option 4: Custom Webhook
  const customWebhook = process.env.ORDER_WEBHOOK_URL;
  if (customWebhook) {
    try {
      await fetch(customWebhook, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ recipientPhone, messageText }),
      });
      return { success: true, provider: "webhook" };
    } catch (err) {
      console.error("Webhook order notification error:", err);
    }
  }

  return { success: false, reason: "No active WhatsApp gateway credentials configured yet" };
}

export async function POST(req: NextRequest) {
  try {
    const body: OrderPayload = await req.json();

    if (!body.customerPhone || !body.items || body.items.length === 0) {
      return NextResponse.json(
        { error: "Phone number and items are required." },
        { status: 400 }
      );
    }

    const orderId = `HA-${Math.floor(10000 + Math.random() * 90000)}`;
    const createdAt = new Date().toISOString();

    const itemsSummary = body.items
      .map((it, idx) => {
        const extra = [it.variant, it.beam, it.socket].filter(Boolean).join(" · ");
        return `${idx + 1}. *${it.name}*${extra ? ` [${extra}]` : ""} × ${it.quantity} = Rs. ${(it.price * it.quantity).toLocaleString()}`;
      })
      .join("\n");

    const vehicleText = body.vehicle && body.vehicle.make
      ? `${body.vehicle.make} ${body.vehicle.model} ${body.vehicle.year || ""}`.trim()
      : "Not Specified";

    const deliveryMethodText = body.deliveryMethod === "pickup"
      ? "🏬 Saddar Showroom Pickup (Free Fitting)"
      : `🚚 Cash on Delivery (COD) to ${body.city || "Pakistan"}`;

    // Message sent to Hasnain Auto WhatsApp (+92 312 5127096)
    const storeNotificationText = `🔔 *NEW DIRECT WEBSITE ORDER #${orderId}*
----------------------------------------
*Customer:* ${body.customerName || "Customer"}
*Phone:* ${body.customerPhone}
*Delivery Address:* ${body.address || "Pending Address"} (${body.city || "Rawalpindi"})
*Vehicle:* ${vehicleText}
*Delivery Method:* ${deliveryMethodText}
${body.notes ? `*Customer Notes:* ${body.notes}\n` : ""}
*Items Ordered:*
${itemsSummary}
----------------------------------------
*Total Payable:* Rs. ${body.totalPrice.toLocaleString()}

⚡ Order received directly from HasnainAuto.com website without external app redirect.`;

    // Save order locally
    const orderRecord = {
      orderId,
      createdAt,
      customerName: body.customerName,
      customerPhone: body.customerPhone,
      city: body.city,
      address: body.address,
      deliveryMethod: body.deliveryMethod || "delivery",
      vehicle: body.vehicle,
      items: body.items,
      totalPrice: body.totalPrice,
      notes: body.notes,
      status: "pending_confirmation",
    };

    saveOrderLocally(orderRecord);

    // Send direct WhatsApp message to store owner's number (+92 312 5127096)
    const storeNumber = BUSINESS_CONFIG.phoneRaw || "923125127096";
    const storeDispatch = await sendDirectWhatsAppMessage(storeNumber, storeNotificationText);

    return NextResponse.json({
      success: true,
      orderId,
      message: "Order placed successfully! We will contact you directly to confirm delivery.",
      storeNotification: storeDispatch,
    });
  } catch (err: unknown) {
    console.error("Order processing error:", err);
    return NextResponse.json(
      { error: "Failed to process order. Please try again." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const ordersFile = path.join(process.cwd(), "data", "orders.json");
    if (fs.existsSync(ordersFile)) {
      const data = JSON.parse(fs.readFileSync(ordersFile, "utf-8"));
      return NextResponse.json({ success: true, orders: data });
    }
    return NextResponse.json({ success: true, orders: [] });
  } catch (err) {
    return NextResponse.json({ success: false, error: String(err) }, { status: 500 });
  }
}

const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json());

const WHATSAPP_TOKEN =
  process.env.WHATSAPP_TOKEN ||
  "EAAXsjCZAxf5QBTK3UdzG3Exjjk3xnf7iTwZCYRi25Bjl4NbuWLwQXqZBF2ZBsNXZA2WhjjmDmQlEGg0tugsbjqV9pTqfnZC2GIM1snm0LwZBkqruidF1lb9379VQ9gEXnkt2azz7a1tKjJ6fpQbBrO7MPc481M2lZCpi6yX1Wg5ZBNaCpQZAkEf4eZBeeCdfDPFL3HYMRc6yjUA3MNH3BR87Plzrf7iyBq8vGQsVMI9D3i7p7Suh7ZBZAOfzbA8bcLSRgZCZAsJU7T9wIyUU5rcJK7K733ZBEQZDZD";

const PHONE_NUMBER_ID =
  process.env.PHONE_NUMBER_ID || "1358933883978839";

const VERIFY_TOKEN = process.env.VERIFY_TOKEN || "narrow_group_123";
const CONTACT_PHONE = "919117954871";

const SHARED_IMAGE =
  "https://plain-apac-prod-public.komododecks.com/202611/30/Mni4FFZU9vhyJ7dDQDs8/image.jpg";

const CATALOG = {
  cat_sofa: [
    {
      title: "Royal 5-Seater Sofa",
      price: "₹24,999",
      desc: "Solid wood frame, soft fabric, comfortable seating.",
      image: SHARED_IMAGE,
      website: "https://narrowgroup.in/sofa"
    }
  ],
  cat_bed: [
    {
      title: "King Size Storage Bed",
      price: "₹18,500",
      desc: "Strong storage box and clean modern finish.",
      image: SHARED_IMAGE,
      website: "https://narrowgroup.in/bed"
    }
  ],
  cat_chair: [
    {
      title: "Comfort Chair",
      price: "₹3,999",
      desc: "Daily use aur office ke liye sturdy chair.",
      image: SHARED_IMAGE,
      website: "https://narrowgroup.in/chair"
    }
  ]
};

app.get("/", (req, res) => {
  res.status(200).send("Narrow Group WhatsApp Bot Server is running.");
});

app.get("/webhook", (req, res) => {
  const mode = req.query["hub.mode"];
  const token = req.query["hub.verify_token"];
  const challenge = req.query["hub.challenge"];

  if (mode === "subscribe" && token === VERIFY_TOKEN) {
    return res.status(200).send(challenge);
  }
  return res.sendStatus(403);
});

app.post("/webhook", async (req, res) => {
  try {
    const message =
      req.body?.entry?.[0]?.changes?.[0]?.value?.messages?.[0];
    if (!message) return res.sendStatus(200);

    const from = message.from;

    if (message.type === "text") {
      const text = (message.text?.body || "").trim().toLowerCase();
      if (["hi", "hello", "namaste", "menu"].includes(text)) {
        await sendWelcome(from);
      }
    } else if (message.type === "interactive") {
      const buttonId = message.interactive?.button_reply?.id;
      if (CATALOG[buttonId]) {
        await sendCards(from, CATALOG[buttonId]);
      }
    }

    res.sendStatus(200);
  } catch (err) {
    console.error("Webhook error:", err?.response?.data || err.message);
    res.sendStatus(200);
  }
});

async function sendWelcome(to) {
  await axios.post(
    `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
    {
      messaging_product: "whatsapp",
      to,
      type: "interactive",
      interactive: {
        type: "button",
        header: { type: "text", text: "Narrow Group" },
        body: {
          text: "Namaste! Narrow Group mein aapka swagat hai.\nAap kya dekhna chahenge?"
        },
        action: {
          buttons: [
            { type: "reply", reply: { id: "cat_sofa", title: "Sofa" } },
            { type: "reply", reply: { id: "cat_bed", title: "Bed" } },
            { type: "reply", reply: { id: "cat_chair", title: "Chair" } }
          ]
        }
      }
    },
    {
      headers: {
        Authorization: `Bearer ${WHATSAPP_TOKEN}`,
        "Content-Type": "application/json"
      }
    }
  );
}

async function sendCards(to, items) {
  for (const item of items) {
    await axios.post(
      `https://graph.facebook.com/v21.0/${PHONE_NUMBER_ID}/messages`,
      {
        messaging_product: "whatsapp",
        to,
        type: "interactive",
        interactive: {
          type: "cta_url",
          header: {
            type: "image",
            image: { link: item.image }
          },
          body: {
            text: `*${item.title}*\nCheck Price: *${item.price}*\n${item.desc}\nContact Us: https://wa.me/${CONTACT_PHONE}`
          },
          footer: { text: "Narrow Group" },
          action: {
            name: "cta_url",
            parameters: {
              display_text: "View Website",
              url: item.website
            }
          }
        }
      },
      {
        headers: {
          Authorization: `Bearer ${WHATSAPP_TOKEN}`,
          "Content-Type": "application/json"
        }
      }
    );
  }
}

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on ${PORT}`));


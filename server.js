const express = require("express");
const axios = require("axios");
const crypto = require("crypto");

const app = express();
const PORT = process.env.PORT || 3000;

// --- CONFIG ---
const CHANNEL_ID = "UC5UzvQNY2Al3hLmyftrXDJQ"; // renuwrld channel ID
const API_KEY = "YOUR_YOUTUBE_API_KEY"; // You must replace this
let lastSubscriberCount = 0;

// HMAC secret (for webhook security - optional)
const SECRET = "roblox_secret_key";

// --- ROUTE ---
app.get("/check-subscriber", async (req, res) => {
    try {
        const response = await axios.get("https://www.googleapis.com/youtube/v3/channels", {
            params: {
                part: "statistics",
                id: CHANNEL_ID,
                key: API_KEY
            }
        });

        const subCount = parseInt(response.data.items[0].statistics.subscriberCount, 10);
        const newSubscriber = subCount > lastSubscriberCount;
        lastSubscriberCount = subCount;

        const data = {
            newSubscriber,
            timestamp: new Date().toISOString(),
            subscriberCount: subCount
        };

        // Optional: Add HMAC signature (e.g. if Roblox wants to verify)
        const signature = crypto.createHmac("sha256", SECRET)
                                .update(JSON.stringify(data))
                                .digest("hex");

        res.json({ ...data, signature });
    } catch (error) {
        console.error("YouTube API error:", error.message);
        res.status(500).json({ error: "Failed to fetch subscriber count" });
    }
});

// --- START SERVER ---
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
import { createClient } from "@supabase/supabase-js";
import { Redis } from "@upstash/redis";

// =========================
// Supabase
// =========================
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// =========================
// Upstash Redis
// =========================
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_REST_URL,
  token: process.env.UPSTASH_REDIS_REST_TOKEN,
});

// =========================
// Serverless Function
// =========================
export default async function handler(req, res) {
  // CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const cacheKey = "contacts";

    // 🔥 1. Check Redis first
    const cachedData = await redis.get(cacheKey);

    if (cachedData) {
      console.log("✅ CACHE HIT");
      return res.status(200).json(cachedData);
    }

    console.log("❌ CACHE MISS");

    // 🔥 2. Fetch from Supabase
    const { data, error } = await supabase
      .from("contacts")
      .select("*");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (error) {
      return res.status(500).json({
        error: error.message,
      });
    }

    // 🔥 3. Save to Redis (TTL 60 sec)
    await redis.set(cacheKey, data, { ex: 60 });

    return res.status(200).json(data || []);

  } catch (err) {
    return res.status(500).json({
      error: err.message,
    });
  }
}

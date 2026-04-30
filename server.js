import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

export default async function handler(req, res) {
  // CORS (important for frontend)
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  try {
    const { data, error } = await supabase
      .from("contacts")
      .select("*");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (error) {
      return res.status(500).json({
        error: error.message || JSON.stringify(error),
      });
    }

    return res.status(200).json(data || []);

  } catch (err) {
    return res.status(500).json({
      error: err.message,
    });
  }
}

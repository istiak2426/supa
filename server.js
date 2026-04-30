import express from "express";
import cors from "cors";
import { createClient } from "@supabase/supabase-js";
import dotenv from "dotenv";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ✅ CORRECT CLIENT (IMPORTANT)
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_ANON_KEY
);

// =========================
// API
// =========================
app.get("/api/data", async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("contacts")
      .select("*");

    console.log("DATA:", data);
    console.log("ERROR:", error);

    if (error) {
      return res.status(500).json({
        error: error.message || JSON.stringify(error)
      });
    }

    return res.json(data || []);

  } catch (err) {
    return res.status(500).json({
      error: err.message
    });
  }
});

// =========================
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});

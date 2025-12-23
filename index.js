import express from "express";
import cors from "cors";
import nodemailer from "nodemailer";
import fetch from "node-fetch"; // ✅ REQUIRED

const app = express();
const PORT = 3000;

/* ================= MIDDLEWARE ================= */
app.use(cors());
app.use(express.json());

/* ================= EMAIL SETUP ================= */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS
  }
});

/* ================= STAFF APPLY API ================= */
app.post("/api/staff/apply", async (req, res) => {
  try {
    const data = req.body;

    console.log("📩 New ZeroStar Staff Application:", data);

    /* EMAIL (TO YOU) */
    await transporter.sendMail({
      from: `"ZeroStar Team" <${process.env.MAIL_USER}>`,
      to: process.env.MAIL_USER,
      subject: "New ZeroStar Staff Application",
      html: `
        <h2>ZeroStar Support Team Application</h2>
        <pre>${JSON.stringify(data, null, 2)}</pre>
      `
    });

    /* DISCORD WEBHOOK */
    await fetch(process.env.DISCORD_WEBHOOK, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        content: `
🛡 **New ZeroStar Staff Application**

**Name:** ${data.name}
**Age:** ${data.age}
**Gender:** ${data.gender}
**Nationality:** ${data.nationality}
**Role:** ${data.role}

**Experience:**  
${data.experience}

**Availability:** ${data.availability}

**Why ZeroStar:**  
${data.why}
        `
      })
    });

    res.json({ success: true });

  } catch (err) {
    console.error("❌ Backend error:", err);
    res.status(500).json({ success: false });
  }
});

/* ================= START ================= */
app.listen(PORT, () => {
  console.log(`✅ ZeroStar backend running on http://localhost:${PORT}`);
});

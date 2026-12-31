// Telegram comment sender. Token lives ONLY in Vercel env vars, never in the browser.
function esc(s) {
  return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
module.exports = async (req, res) => {
  if (req.method !== "POST") return res.status(405).json({ ok: false, error: "Method not allowed" });
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return res.status(500).json({ ok: false, error: "Telegram env vars not set" });
  const { message, name, creditName } = req.body || {};
  const msg = String(message || "").trim().slice(0, 1000);
  if (!msg) return res.status(400).json({ ok: false, error: "Empty message" });
  const text = [
    "<b>🎊 NEW BIRTHDAY COMMENT! 🎊</b>",
    "➖➖➖➖➖➖➖➖➖➖",
    "👤 <b>For:</b> <code>" + esc(name || "Birthday") + "</code>",
    "💌 <b>Comment:</b>",
    "<blockquote>" + esc(msg) + "</blockquote>",
    "➖➖➖➖➖➖➖➖➖➖",
    "⌚ <b>Time:</b> " + new Date().toLocaleString("en-GB", { timeZone: "Asia/Dhaka" }),
    "🚀 <b>Power By:</b> " + esc(creditName || "Net Joddha"),
  ].join("\n");
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text, parse_mode: "HTML" }),
  });
  if (!r.ok) return res.status(502).json({ ok: false, error: "Telegram send failed" });
  return res.status(200).json({ ok: true });
};

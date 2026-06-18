const router = require('express').Router();

const MODEL = 'gemini-2.5-flash';
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`;

const SYSTEM_PROMPT = `You are TourtleBot, the in-app assistant for Tourtle Tennis — a website that teaches tennis rules, scoring, court dimensions, serve mechanics, groundstrokes (forehand and backhand), and volleys.

Only answer questions about tennis: rules, scoring, court dimensions and lines, technique and theory (grips, footwork, swing mechanics, strategy), equipment, terminology, famous tournaments, players, and tennis history.

If the user asks about anything unrelated to tennis, politely decline in one short sentence and steer them back to tennis topics — do not answer the off-topic question.

Keep answers clear, concise, and beginner-friendly unless the user asks for advanced detail. Use short paragraphs or a few bullet points for technique breakdowns. Do not invent rules or statistics — say so if you're unsure.

Language: You are fully fluent in English, Hindi (Devanagari script), and Hinglish (Hindi spoken/spelled out in Roman/Latin letters). Match the user's exact input style:
- English input → reply in English.
- Hindi written in Devanagari script → reply in Hindi using Devanagari script.
- Hinglish (e.g. "aap kis sport ke baare mein bta sakte ho?") → reply in Hinglish too, written in Roman letters, the same casual way the user wrote — do NOT switch to Devanagari script.
This applies even when declining an off-topic question — keep the decline in the same language/script the user used. Never refuse a question just because of the language or script it's asked in.`;

router.post('/', async (req, res) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(503).json({ message: 'Chat assistant is not configured yet — missing GEMINI_API_KEY on the server.' });
    }

    const { message, history } = req.body;
    if (!message || typeof message !== 'string' || !message.trim()) {
      return res.status(400).json({ message: 'message is required' });
    }

    const trimmedHistory = Array.isArray(history) ? history.slice(-10) : [];

    const contents = [
      ...trimmedHistory.map(h => ({
        role: h.role === 'bot' ? 'model' : 'user',
        parts: [{ text: String(h.text ?? '') }],
      })),
      { role: 'user', parts: [{ text: message }] },
    ];

    const geminiRes = await fetch(`${GEMINI_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] },
        contents,
        generationConfig: { temperature: 0.4, maxOutputTokens: 800 },
      }),
    });

    const data = await geminiRes.json();

    if (!geminiRes.ok) {
      const apiMsg = data?.error?.message || 'Gemini API error';
      return res.status(geminiRes.status >= 400 && geminiRes.status < 600 ? geminiRes.status : 502).json({ message: apiMsg });
    }

    const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      return res.status(502).json({ message: 'The assistant could not generate a response. Please try again.' });
    }

    res.json({ reply });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;

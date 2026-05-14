export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { answers } = req.body;

  if (!answers || !Array.isArray(answers) || answers.length === 0) {
    return res.status(400).json({ error: "No answers provided" });
  }

  const qText = answers.map((a, i) =>
    `Q${i + 1}: ${a.title}\nCore Action (10pts): ${a.coreAction}\nKey Reason (7pts): ${a.keyReason}\nPlayer answer: "${a.answer || "(no answer)"}"`
  ).join("\n---\n");

  const prompt = `You score answers in THRESHOLD, a decision-making training game based on Klein's RPD model and Gigerenzer's fast-and-frugal heuristics.

For each question, score the player's free-form answer:
- actionScore: 10=clearly matches core action, 5=right direction but missing key specifics, 0=wrong or no answer
- reasonScore: 7=clearly matches key reason, 3=partial match (gist is right), 0=wrong or no answer
- feedback: one concise sentence explaining the score (be direct and educational)

Empty or blank answers get 0 on both. Be fair but demanding — partial credit requires genuine understanding.

Respond ONLY with a JSON array, no markdown fences, no other text:
[{"actionScore":10,"reasonScore":7,"feedback":"sentence"},...]

${qText}`;

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 2000,
        messages: [{ role: "user", content: prompt }],
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error("Claude API error:", data);
      return res.status(502).json({ error: "Upstream API error", detail: data });
    }

    const raw = data.content?.[0]?.text?.replace(/```json|```/g, "").trim();

    if (!raw) {
      return res.status(502).json({ error: "Empty response from Claude" });
    }

    const evaluations = JSON.parse(raw);
    return res.status(200).json({ evaluations });

  } catch (err) {
    console.error("Score handler error:", err);
    return res.status(500).json({ error: "Internal server error" });
  }
}

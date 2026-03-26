exports.handler = async function(event) {
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;
  if (!ANTHROPIC_API_KEY) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: "API key not configured on server." })
    };
  }

  let body;
  try {
    body = JSON.parse(event.body);
  } catch(e) {
    return { statusCode: 400, body: JSON.stringify({ error: "Invalid request body." }) };
  }

  const { category, product, pain, offer, period, origin } = body;

  const sys = "You are a Korean copywriter for Danggeun Market. Target: women 40-60 in Seoul metro area. Write warm, empathetic Korean copy in this exact 12-step structure: (1) sold-out social proof badge, (2) pain layer 1 - timing fear gently, (3) urgent limited offer with quantities/dates, (4) pain layer 2 - deeper fear silent damage inside, (5) solution positioning what medicine cannot do this product does, (6) research evidence with specific percentages, (7) real customer story with bulk order episode, (8) quality proof with origin method personalization husband harvests I brew, (9) competition comparison Chinese vs domestic, (10) re-urgency scarcity herbs run out, (11) rational justification cheaper than treating illness, (12) low-barrier CTA chat inquiry not buy. Use emojis naturally, divider lines, short punchy sentences, no exaggerated medical claims, 1000-1500 Korean chars. Output only post body.";

  let usr = "Category: " + category + "\nProduct: " + product;
  if (pain) usr += "\nTarget pain: " + pain;
  if (offer) usr += "\nOffer: " + offer;
  if (period) usr += "\nPeriod: " + period;
  if (origin) usr += "\nOrigin/feature: " + origin;
  usr += "\n\nWrite the full 12-step Danggeun sosik post in Korean. Post body only.";

  try {
    const res = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1500,
        system: sys,
        messages: [{ role: "user", content: usr }]
      })
    });

    const data = await res.json();
    if (data.error) throw new Error(data.error.message);

    const text = (data.content && data.content[0]) ? data.content[0].text : "";
    return {
      statusCode: 200,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text })
    };
  } catch(e) {
    return {
      statusCode: 500,
      body: JSON.stringify({ error: e.message })
    };
  }
};

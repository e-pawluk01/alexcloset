// One image request to an OpenRouter image model (same key and endpoint as
// os's lib/listing-ai.ts). Returns the picture plus what it cost, in dollars,
// or null if OpenRouter didn't say.

export const DEFAULT_MODEL = "google/gemini-3.1-flash-image";

// Gemini now and then answers without a picture, so that gets one retry.
export async function generateImage(opts) {
  try {
    return await requestImage(opts);
  } catch (e) {
    if (!e.noImage) throw e;
    return requestImage(opts);
  }
}

async function requestImage({ prompt, images = [], model = DEFAULT_MODEL, aspectRatio = "2:3" }) {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error("OPENROUTER_API_KEY is empty. Put it in alexs-closet/.env.local.");

  const content = [
    { type: "text", text: prompt },
    ...images.map(({ buf, mime }) => ({ type: "image_url", image_url: { url: `data:${mime};base64,${buf.toString("base64")}` } })),
  ];
  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model,
      messages: [{ role: "user", content }],
      modalities: ["image", "text"],
      image_config: { aspect_ratio: aspectRatio },
    }),
  });
  if (!res.ok) throw new Error(`OpenRouter answered ${res.status}: ${(await res.text()).slice(0, 300)}`);

  const data = await res.json();
  // Blocks come back as a 200 with an error inside. Gemini blocks the word
  // "lolita", so prompts describe the clothes without it.
  if (data.error) throw new Error(`OpenRouter: ${data.error.message}`);
  const msg = data.choices?.[0]?.message;
  const url = msg?.images?.[0]?.image_url?.url
    ?? (Array.isArray(msg?.content) ? msg.content.find(p => p.type === "image_url")?.image_url?.url : undefined);
  if (!url) {
    const said = typeof msg?.content === "string" && msg.content ? msg.content.slice(0, 300) : "nothing";
    throw Object.assign(new Error(`No image came back (finish reason: ${data.choices?.[0]?.native_finish_reason ?? data.choices?.[0]?.finish_reason ?? "unknown"}). The model said: ${said}`), { noImage: true });
  }

  return { buf: Buffer.from(url.split(",")[1], "base64"), cost: typeof data.usage?.cost === "number" ? data.usage.cost : null };
}

import * as cheerio from "cheerio";

export default async function handler(req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  try {
    const rawUrl = typeof req.query.url === "string" ? req.query.url.trim() : "";
    const candidate = rawUrl.match(/https?:\/\/[^/]*amazon\.com[^\s]*/i)?.[0] ?? rawUrl;
    const parsed = new URL(candidate);
    if (!["amazon.com", "www.amazon.com", "m.amazon.com"].includes(parsed.hostname)) {
      return res.status(400).json({ error: "Please provide a valid Amazon.com product URL" });
    }

    const response = await fetch(parsed.toString().split("?")[0].split("#")[0], {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; Alchemazon/1.0)",
        "Accept": "text/html,application/xhtml+xml",
        "Accept-Language": "en-US,en;q=0.9"
      }
    });
    if (!response.ok) throw new Error(`Amazon returned HTTP ${response.status}`);

    const $ = cheerio.load(await response.text());
    const firstText = (selectors: string[]) => {
      for (const selector of selectors) {
        const value = $(selector).first().text().trim();
        if (value) return value;
      }
      return "";
    };
    const name = firstText(["#productTitle", ".product-title-word-break", "#title"]);
    let price = firstText([".a-price .a-offscreen", "#priceblock_ourprice", "#priceblock_dealprice", "#price_inside_buybox", ".a-color-price", "#price"]);
    const match = price.match(/\$?\d+(?:[.,]\d{1,2})?/);
    price = match ? (match[0].startsWith("$") ? match[0] : `$${match[0]}`) : "";
    const imageElement = $("#landingImage, #imgBlkFront, #main-image, .a-dynamic-image").first();
    let image = imageElement.attr("data-old-hires") || imageElement.attr("src") || "";
    if (!image && imageElement.attr("data-a-dynamic-image")) {
      try { image = Object.keys(JSON.parse(imageElement.attr("data-a-dynamic-image")!))[0] || ""; } catch {}
    }
    if (!name || !price || !image) throw new Error("Could not extract complete product information. Amazon may be blocking automated access.");
    return res.status(200).json({ name, price, image });
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : "Product lookup failed" });
  }
}

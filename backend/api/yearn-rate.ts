export default async function handler(_req: any, res: any) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  try {
    const response = await fetch("https://yields.llama.fi/chart/2abd1b2e-1a34-4507-922f-3435d766caf4", {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) throw new Error(`DeFiLlama returned HTTP ${response.status}`);
    const data = await response.json();
    const latest = data.data?.[data.data.length - 1];
    if (!latest || !Number.isFinite(latest.apy)) throw new Error("No APY data available");
    return res.status(200).json({ apy: Number(latest.apy.toFixed(2)) });
  } catch (error) {
    return res.status(502).json({ error: error instanceof Error ? error.message : "Rate lookup failed" });
  }
}

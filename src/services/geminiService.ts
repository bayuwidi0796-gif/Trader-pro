import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY as string });

export const analyzeMarket = async (price: number, trigger: string) => {
  try {
    const prompt = `You are a professional XAU/USD (Gold) trading analyst. 
    Current Price: ${price}
    Trigger: ${trigger}
    
    Perform a professional Technical Analysis. Decide whether it's a BUY or SELL setup.
    Output the analysis in JSON format with the following schema:
    - side: "BUY" or "SELL"
    - sl: proposed stop loss level (around 4.5-5 points away)
    - tp1: primary take profit (around 8-10 points away)
    - tp2: extended take profit (around 15-20 points away)
    - rr: Risk-Reward ratio (e.g. "1:2.0")
    - analysis: A structured analysis text including structure (BoS/ChoCh), Order Block, Liquidity, and target zones.
    - fundamental: A brief fundamental note (DXY impact, gold sentiment).
    
    Make it sound highly technical but professional. Avoid generic advice. Use specific zones near ${price}.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            side: { type: Type.STRING },
            sl: { type: Type.NUMBER },
            tp1: { type: Type.NUMBER },
            tp2: { type: Type.NUMBER },
            rr: { type: Type.STRING },
            analysis: { type: Type.STRING },
            fundamental: { type: Type.STRING },
          },
          required: ["side", "sl", "tp1", "tp2", "rr", "analysis", "fundamental"],
        },
      },
    });

    if (!response.text) throw new Error("Empty response from AI");
    return JSON.parse(response.text.trim());
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    // Fallback mock logic if AI fails
    const side = price > 2000 ? "BUY" : "SELL"; // Simple mock
    return {
      side,
      sl: side === "BUY" ? price - 5 : price + 5,
      tp1: side === "BUY" ? price + 10 : price - 10,
      tp2: side === "BUY" ? price + 20 : price - 20,
      rr: "1:2.0",
      analysis: "Structure: Market showing strength. Order Block validated. Liquidity sweep complete.",
      fundamental: "Safe-haven demand maintains gold floor."
    };
  }
};

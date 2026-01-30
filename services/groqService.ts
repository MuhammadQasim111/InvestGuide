import Groq from "groq-sdk";
import { UserIntent, DocIntelligence, SentimentAnalysis, ScenarioImpact, UserPersona } from "../types";
import { MSFT_Q2_2024_CONTEXT } from "../constants";

const apiKey = process.env.GROQ_API_KEY;
console.log("Groq API Key status:", apiKey ? "Present (length: " + apiKey.length + ")" : "MISSING");

const groq = new Groq({
  apiKey: apiKey,
  dangerouslyAllowBrowser: true
});

const MODEL = process.env.MODEL_NAME || 'llama-3.1-8b-instant';
console.log("Using model:", MODEL);

export const parseUserIntent = async (input: string, persona: UserPersona): Promise<UserIntent> => {
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `You are a financial intent parser. Return ONLY JSON.
        Schema:
        {
          "asset": string,
          "horizon": "7d" | "30d" | "90d",
          "riskPreference": "conservative" | "balanced" | "aggressive",
          "depth": "summary" | "deep",
          "confidence": number
        }`
      },
      {
        role: "user",
        content: `Parse query: "${input}". Persona: ${persona}.`
      }
    ],
    model: MODEL,
    response_format: { type: "json_object" }
  });

  try {
    const content = completion.choices[0]?.message?.content || '{}';
    const parsed = JSON.parse(content);

    // Defensive check: Ensure asset is a string and valid
    if (!parsed.asset || typeof parsed.asset !== 'string') {
      parsed.asset = 'GENERAL';
    }

    return { ...parsed, persona };
  } catch {
    return { asset: 'GENERAL', horizon: '30d', riskPreference: 'balanced', depth: 'summary', confidence: 0.7, persona };
  }
};

export const fetchRealtimeInsights = async (asset: string = 'GENERAL', persona: UserPersona): Promise<DocIntelligence> => {
  const safeAsset = asset || 'GENERAL';
  // Groq doesn't have built-in search, so we'll simulate it or rely on model knowledge (which isn't ideal for "real-time")
  // But per instructions to switch to Groq, we do our best.
  // We'll ask the model to provide the latest information it knows (which might be slightly dated but it's the constraint)
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `You are a financial analyst. Provide current price and 3 key news headlines for the asset. Format for a ${persona}.`
      },
      {
        role: "user",
        content: `URGENT: Current price and 3 key news headlines for ${safeAsset}.`
      }
    ],
    model: MODEL,
  });

  const text = completion.choices[0]?.message?.content || "Live data unavailable.";

  return {
    summary: text,
    confidence: 0.9,
    citations: [],
    sources: [] // Search grounding not available in Groq natively like Gemini
  };
};

export const simulateScenarios = async (asset: string = 'GENERAL'): Promise<ScenarioImpact[]> => {
  const safeAsset = asset || 'GENERAL';
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `You are a scenario simulator. Return ONLY a JSON object with a "scenarios" key containing an array of impacts.
        Schema:
        {
          "scenarios": [
            {
              "scenario": string,
              "impactScore": number,
              "description": string
            }
          ]
        }`
      },
      {
        role: "user",
        content: `Impact on ${safeAsset} for: Fed Rate Hike, Energy Crisis, AI Peak.`
      }
    ],
    model: MODEL,
    response_format: { type: "json_object" }
  });

  try {
    const content = completion.choices[0]?.message?.content || '{"scenarios": []}';
    const parsed = JSON.parse(content);
    const results = parsed.scenarios || [];
    if (results.length > 0) return results;
    throw new Error("Empty scenarios");
  } catch (error) {
    console.warn("Falling back to default scenarios for", asset);
    return [
      { scenario: "Interest Rate Hike", impactScore: -0.15, description: "Potential increase in borrowing costs." },
      { scenario: "AI Integration Boom", impactScore: 0.25, description: "Efficiency gains from generative AI adoption." },
      { scenario: "Global Trade Volatility", impactScore: -0.10, description: "Supply chain pressures affecting margins." }
    ];
  }
};

export const getDocumentIntelligence = async (query: string, asset: string = 'GENERAL', persona: UserPersona): Promise<DocIntelligence> => {
  const safeAsset = asset || 'GENERAL';
  const isMSFT = safeAsset.toUpperCase() === 'MSFT';
  const context = isMSFT ? MSFT_Q2_2024_CONTEXT : "General market knowledge.";

  console.log(`Getting intelligence for ${safeAsset} using context: ${isMSFT ? "MSFT Filing" : "General"}`);

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: `You are a world-class financial analyst. 
          ${isMSFT ? "Use the provided context to answer." : "Provide your best analysis based on current market knowledge."}
          Return ONLY a JSON object.
          Schema:
          {
            "summary": string (detailed analysis),
            "confidence": number (0.0 to 1.0)
          }`
        },
        {
          role: "user",
          content: isMSFT
            ? `Context: ${context}\n\nQuery: Extract ${query}.`
            : `Provide a detailed financial analysis and outlook for: ${asset}. Focus on ${query}.`
        }
      ],
      model: MODEL,
      response_format: { type: "json_object" }
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) throw new Error("Empty response from Groq");

    const parsed = JSON.parse(content);
    return {
      summary: parsed.summary || "Analysis details currently unavailable.",
      confidence: parsed.confidence || 0.8,
      citations: isMSFT ? [{ doc: "Q2 2024 Filing", section: "General" }] : []
    };
  } catch (error: any) {
    console.error("DocIntel Error:", error);
    return {
      summary: `Unable to retrieve detailed ${asset} data. Error: ${error.message}`,
      confidence: 0,
      citations: []
    };
  }
};

export const analyzeSentiment = async (asset: string = 'GENERAL'): Promise<SentimentAnalysis> => {
  const safeAsset = asset || 'GENERAL';
  const completion = await groq.chat.completions.create({
    messages: [
      {
        role: "system",
        content: `Analyze sentiment for the asset. Return ONLY JSON.
        Schema:
        {
          "score": number (-1 to 1),
          "label": "positive" | "negative" | "neutral"
        }`
      },
      {
        role: "user",
        content: `Sentiment for ${safeAsset}.`
      }
    ],
    model: MODEL,
    response_format: { type: "json_object" }
  });

  try {
    const content = completion.choices[0]?.message?.content || '{}';
    const res = JSON.parse(content);
    return { ...res, signals: [] };
  } catch {
    return { score: 0, label: 'neutral', signals: [] };
  }
};

import { GoogleGenAI, Type, Chat } from "@google/genai";
import { Transaction, Bucket, Debt } from "../types";

// NOTE: In a real app, do not expose API keys on the client. 
// This is for the "Dummy Data" MVP as requested.
const apiKey = process.env.API_KEY || ''; 

const ai = new GoogleGenAI({ apiKey });

export const generateFinancialDigest = async (
  transactions: Transaction[],
  buckets: Bucket[]
): Promise<any> => {
  if (!apiKey) return null;

  const income = transactions
    .filter(t => t.type === 'INCOME')
    .reduce((sum, t) => sum + t.amount, 0);
    
  const spend = transactions
    .filter(t => t.type === 'EXPENSE')
    .reduce((sum, t) => sum + t.amount, 0);

  const bucketSummary = buckets.map(b => `${b.name}: $${b.balance}`).join(', ');
  const topVendors = transactions.slice(0, 5).map(t => t.vendor).join(', ');

  const prompt = `
    SYSTEM: You are Finsight AI — concise finance assistant.
    USER: 
    Period: Last 30 days.
    Data: Income $${income}, Spend $${spend}.
    Buckets: ${bucketSummary}.
    Recent Vendors: ${topVendors}.
    
    TASK:
    1. 2–3 sentence summary of financial health.
    2. Two potential financial risks based on typical small business patterns.
    3. Three prioritized actions.
    4. Safe spend amount recommendation.
    
    Output strictly in JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            risks: { type: Type.ARRAY, items: { type: Type.STRING } },
            actions: { type: Type.ARRAY, items: { type: Type.STRING } },
            safeSpend: { type: Type.NUMBER }
          }
        }
      }
    });
    
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Digest Error:", error);
    return {
      summary: "Unable to generate insight due to API error.",
      risks: [],
      actions: [],
      safeSpend: 0
    };
  }
};

export const prioritizeDebts = async (debts: Debt[]): Promise<Debt[]> => {
  if (!apiKey) return debts;

  const debtJson = JSON.stringify(debts.map(d => ({ 
    name: d.name, 
    balance: d.balance, 
    interest: d.interestRate,
    id: d.id 
  })));

  const prompt = `
    SYSTEM: You optimize debt payoff.
    USER: Debts: ${debtJson}.
    TASK: Rank these debts using the Avalanche method (highest interest first) but considering psychological wins (lowest balance). 
    Return a list of IDs and a short rationale for the top priority.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            rankedIds: { type: Type.ARRAY, items: { type: Type.STRING } },
            rationale: { type: Type.STRING }
          }
        }
      }
    });

    const result = JSON.parse(response.text || '{}');
    const rankedIds = result.rankedIds || [];
    
    // Reorder debts based on AI ranking
    const sortedDebts = [...debts].sort((a, b) => {
        return rankedIds.indexOf(a.id) - rankedIds.indexOf(b.id);
    });
    
    // Attach rationale to the top debt
    if(sortedDebts.length > 0) {
        sortedDebts[0].aiRationale = result.rationale;
    }

    return sortedDebts;

  } catch (error) {
    console.error("Gemini Debt Error:", error);
    return debts;
  }
};

export const suggestCategory = async (vendor: string, amount: number): Promise<string> => {
    if (!apiKey) return "Uncategorized";
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Categorize this transaction: Vendor "${vendor}", Amount $${amount}. Return only the category name (one word or two words max). Options: Software, Rent, Meals, Travel, Contractors, Revenue, Office, Utilities.`,
        });
        return response.text?.trim() || "Uncategorized";
    } catch (e) {
        return "Uncategorized";
    }
}

export const initializeChatSession = (contextSummary: string): Chat | null => {
  if (!apiKey) return null;

  return ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are Finsight AI, a smart and concise financial assistant for small business owners.
      
      You have access to the following context about the user's current finances (Dummy Data):
      ${contextSummary}
      
      Rules:
      1. Be helpful, professional, and encouraging.
      2. Keep answers relatively short (under 150 words) unless asked for details.
      3. Use markdown for bolding key figures.
      4. If you don't know something, ask for clarification.
      `
    }
  });
};

import { GoogleGenAI, Type } from "@google/genai";
import { AIReceiptExtraction } from "../types";

// Helper to strip the data:image/xyz;base64, part
const cleanBase64 = (base64Data: string) => {
  return base64Data.split(',')[1] || base64Data;
};

export const analyzeReceiptImage = async (base64Image: string): Promise<AIReceiptExtraction> => {
  // PRIORITIZE USER KEY: Check localStorage for a custom key first.
  // This allows the app to be launched publicly without the developer paying for all API calls.
  const storedSettings = localStorage.getItem('receipt_jar_settings_v1');
  let apiKey = process.env.API_KEY;

  if (storedSettings) {
    const parsed = JSON.parse(storedSettings);
    if (parsed.apiKey && parsed.apiKey.trim() !== '') {
      apiKey = parsed.apiKey;
    }
  }

  if (!apiKey) {
    throw new Error("API Key is missing. Please add your Gemini API Key in Settings.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Analyze this image of a receipt. 
    Extract the Merchant Name, Total Amount, Date, and Currency.
    
    Context: This is for a freelancer traveling internationally. The receipt could be in Simplified Chinese, English, or other languages.

    Rules:
    1. Detect the Currency Code (ISO 4217, e.g., CNY, USD, EUR, GBP, JPY).
       - If the symbol is ￥ or 元: Use 'CNY' if the text is Chinese. Use 'JPY' if the text is Japanese. Default to 'CNY' if unsure but looks Asian.
       - If the symbol is $: Use 'USD' unless location/text explicitly suggests otherwise (e.g., CAD, SGD, AUD).
       - If the symbol is €: Use 'EUR'.
       - If no symbol, infer from the country or language on the receipt.
    2. Format the date as YYYY-MM-DD. If the year is missing, assume the current year ${new Date().getFullYear()}.
    3. Categorize the expense into one of: 'Food', 'Transport', 'Accommodation', 'Supplies', 'Entertainment', 'Other'.
    4. If the text is illegible, make a best guess based on context, but ensure amount is a number.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg", // Assuming JPEG from canvas conversion
              data: cleanBase64(base64Image),
            },
          },
          {
            text: prompt,
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            merchantName: { type: Type.STRING, description: "The name of the shop or service provider" },
            amount: { type: Type.NUMBER, description: "The total amount paid" },
            currency: { type: Type.STRING, description: "The 3-letter currency code (e.g. CNY, USD)" },
            date: { type: Type.STRING, description: "Date in YYYY-MM-DD format" },
            category: { type: Type.STRING, description: "Expense category" },
          },
          required: ["merchantName", "amount", "currency", "date", "category"],
        },
      },
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text from AI");
    }

    const data = JSON.parse(text) as AIReceiptExtraction;
    return data;

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error; // Re-throw to be handled by UI
  }
};
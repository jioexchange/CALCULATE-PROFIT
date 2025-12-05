import { GoogleGenAI } from "@google/genai";
import { CalculationResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getFinancialInsights = async (
  result: CalculationResult, 
  language: 'en' | 'hi' = 'en'
): Promise<string> => {
  // Correctly mapping currency symbols based on the Currency type 'INR' | 'PKR' | 'PAL'
  const currencySymbol = result.currency === 'INR' ? '₹' : result.currency === 'PKR' ? '₨' : 'P';
  
  let prompt = "";
  
  // Only PROFIT_LOSS is currently supported in CalculatorMode and inputs
  if (result.mode === 'PROFIT_LOSS') {
    prompt = `
      Analyze this simple trade/investment scenario:
      Initial Investment: ${currencySymbol}${result.inputs.amount}
      Outcome: ${result.inputs.isLoss ? 'Loss' : 'Profit'}
      Percentage: ${result.inputs.rate}%
      Net Amount: ${currencySymbol}${result.outputs.totalValue}
      
      Provide 3 short, actionable financial tips for this investor. Focus on risk management and future allocation.
      Output format: Plain text with bullet points. Language: ${language === 'hi' ? 'Hindi' : 'English'}.
    `;
  } else {
    // Fallback for any future modes
    prompt = `
      Analyze this financial scenario:
      Amount: ${currencySymbol}${result.inputs.amount}
      Net Value: ${currencySymbol}${result.outputs.totalValue}
      
      Provide general financial advice.
      Output format: Plain text with bullet points. Language: ${language === 'hi' ? 'Hindi' : 'English'}.
    `;
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 0 } // Low latency preferred for simple insights
      }
    });
    return response.text || "Could not generate insights at this time.";
  } catch (error) {
    console.error("Error fetching AI insights:", error);
    return "AI service is currently unavailable. Please try again later.";
  }
};
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisData, AIFeedback, Scores } from '../types';

const getApiKey = (): string => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API_KEY environment variable not set. Please add it to your environment variables.");
  }
  return apiKey;
};


export const getFeedback = async (analysisData: AnalysisData, scores: Scores): Promise<AIFeedback> => {
  const ai = new GoogleGenAI({ apiKey: getApiKey() });

  const systemInstruction = `You are an expert AI assistant specializing in graphic design critique. Your task is to analyze poster design metrics and provide helpful, concise, and deterministic feedback. The same input data must always produce the exact same output. Your tone should be encouraging and constructive.`;

  const prompt = `
    Poster Analysis Data:
    - Text Readability Score: ${scores.textReadability.toFixed(0)}/40 (based on a text density of ${analysisData.textDensity.toFixed(2)})
    - Color Balance Score: ${scores.colorBalance.toFixed(0)}/30 (based on a color contrast ratio of ${analysisData.colorContrast.toFixed(1)})
    - Layout Simplicity Score: ${scores.layoutSimplicity.toFixed(0)}/30 (based on an object count of ${analysisData.objectCount})
    - Final Poster Score: ${scores.total.toFixed(0)}/100

    Based on this data, provide your feedback in the specified JSON format. The feedback must be identical for identical input data.
  `;
  
  try {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: prompt,
        config: {
            systemInstruction: systemInstruction,
            temperature: 0, // Set temperature to 0 for deterministic output
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    posterScore: {
                        type: Type.INTEGER,
                        description: "The total score of the poster, rounded to the nearest integer."
                    },
                    summary: {
                        type: Type.STRING,
                        description: "A short, one-line summary of the poster's design quality."
                    },
                    suggestions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.STRING
                        },
                        description: "An array of exactly three specific, actionable suggestions for improvement."
                    },
                    scoreExplanation: {
                        type: Type.STRING,
                        description: "A brief explanation connecting the analysis data to the final score."
                    }
                },
                required: ["posterScore", "summary", "suggestions", "scoreExplanation"]
            }
        }
    });

    const jsonText = response.text.trim();
    const parsedFeedback: AIFeedback = JSON.parse(jsonText);
    
    // Ensure the score from AI matches the calculated one for consistency
    parsedFeedback.posterScore = Math.round(scores.total);
    
    return parsedFeedback;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('API key not valid')) {
       throw new Error("The provided Gemini API key is not valid. Please check your key.");
    }
    throw new Error("Could not get feedback from AI. The service may be temporarily unavailable.");
  }
};
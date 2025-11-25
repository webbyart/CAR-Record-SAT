import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const analyzeLicensePlate = async (base64Image: string): Promise<{ plate: string | null; type: string | null }> => {
  if (!process.env.API_KEY) {
    console.warn("No API Key provided for Gemini. Returning mock data.");
    return { plate: "1ABC123", type: "car" };
  }

  try {
    const model = 'gemini-2.5-flash';
    
    const prompt = `
      Analyze this image. It is likely a vehicle at a security checkpoint.
      Extract the license plate number visible in the image.
      Also determine if it is a 'car' or 'motorbike'.
      Return ONLY a JSON object: { "plate": "string", "type": "car" | "motorbike" }.
      Remove spaces and hyphens from the plate number.
      If no plate is visible, return null for plate.
    `;

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: [
          { inlineData: { mimeType: 'image/jpeg', data: base64Image } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json"
      }
    });

    const text = response.text;
    if (!text) return { plate: null, type: null };

    const result = JSON.parse(text);
    return {
        plate: result.plate ? result.plate.replace(/[^a-zA-Z0-9]/g, '').toUpperCase() : null,
        type: result.type || null
    };

  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    return { plate: null, type: null };
  }
};

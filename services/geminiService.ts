
import { GoogleGenAI } from "@google/genai";

export async function transformToProfessionalPhoto(
  base64Image: string,
  style: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  // Extract just the base64 data without the prefix
  const base64Data = base64Image.split(',')[1];
  
  const prompt = `
    Transform this casual photo into a high-quality professional studio-style portrait suitable for a formal resume.
    Requirements:
    1. Professional Attire: Change the clothing to a ${style}.
    2. Background: Replace the background with a clean, solid, neutral studio background (light grey or white).
    3. Lighting: Apply professional studio lighting (soft-box style) with subtle shadows for depth.
    4. Quality: Ensure the final output looks like a high-resolution photo taken at a professional photography studio.
    5. Integrity: Maintain the person's facial features and identity accurately.
    6. Framing: Head and shoulders shot, centered, with proper eye contact.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: base64Data,
              mimeType: 'image/jpeg',
            },
          },
          {
            text: prompt,
          },
        ],
      },
    });

    let imageUrl = '';
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        imageUrl = `data:image/png;base64,${part.inlineData.data}`;
        break;
      }
    }

    if (!imageUrl) {
      throw new Error("이미지를 생성하지 못했습니다. 다시 시도해 주세요.");
    }

    return imageUrl;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

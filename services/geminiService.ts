
import { GoogleGenAI } from "@google/genai";

export async function transformToStartupProfessional(
  base64Image: string
): Promise<string> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const base64Data = base64Image.split(',')[1];
  
  // IT 스타트업 배경과 비즈니스 캐주얼 의상을 위한 구체적인 프롬프트
  const prompt = `
    Portrait transformation of the person in the image.
    1. Face Integrity: Keep the person's face, features, and identity EXACTLY the same as the original photo.
    2. Background: Replace the background with a 'sophisticated, modern IT startup office'. Include elements like glass walls, warm indoor lighting, and a clean minimalist workspace with a slight depth-of-field blur (bokeh).
    3. Outfit: Change the clothing to 'clean, high-end business casual'. Examples: a premium polo shirt, a stylish knit sweater, or a modern blazer over a simple tee.
    4. Lighting: Apply natural, professional indoor lighting that matches the startup office environment.
    5. Overall Style: High-resolution, professional photography, cinematic look, minimalist and hip aesthetic.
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
      throw new Error("이미지를 생성하지 못했습니다.");
    }

    return imageUrl;
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}

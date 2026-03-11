
import { GoogleGenAI, Modality } from "@google/genai";
import type { GenerateContentResponse } from "@google/genai";

/**
 * Generates a creative prompt for image editing.
 * @param angle The camera angle to be included in the prompt.
 * @returns A promise that resolves to a string containing the generated prompt.
 */
export async function generatePrompt(angle: string): Promise<string> {
  // Always use a new GoogleGenAI instance for fresh API key access from environment variable.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const promptBooster = `Based on the camera angle "${angle}", create a short, creative prompt for an AI image generator to modify a user's photo. The prompt must describe a completely new and random pose, facial expression, and emotion. The style should be photorealistic. For example: "A photorealistic image of the person with a joyful laugh, head tilted back, seen from a ${angle}." Only return the final prompt text.`;

  // Use gemini-3-flash-preview for basic text tasks.
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: promptBooster,
  });

  return response.text.trim();
}

/**
 * Generates an image using the gemini-2.5-flash-image model.
 * @param base64ImageData The base64 encoded source image data.
 * @param mimeType The MIME type of the source image.
 * @param prompt The text prompt to guide the image generation.
 * @returns A promise that resolves to the base64 encoded string of the generated image.
 */
export async function generateImage(base64ImageData: string, mimeType: string, prompt: string): Promise<string> {
    // Always use a new GoogleGenAI instance for fresh API key access from environment variable.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const response: GenerateContentResponse = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
            parts: [
                {
                    inlineData: {
                        data: base64ImageData,
                        mimeType: mimeType,
                    },
                },
                { text: prompt },
            ],
        },
        // Removed unsupported responseModalities for nano banana models.
    });

    if (!response.candidates?.[0]?.content?.parts) {
         throw new Error("No response parts received from API.");
    }

    // Iterate through parts to find the image part, do not assume it is the first part.
    for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
            return part.inlineData.data;
        }
    }
    
    throw new Error("Image generation failed, no image data received.");
}


import { GoogleGenAI, GenerateContentResponse, Part } from "@google/genai";
import { FileAttachment } from "../types";

const MODEL_NAME = 'gemini-3-flash-preview';

export const generateGeminiResponse = async (
  prompt: string,
  attachment?: FileAttachment,
  history: { role: 'user' | 'model', parts: Part[] }[] = []
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  
  const parts: Part[] = [{ text: prompt }];

  if (attachment) {
    parts.push({
      inlineData: {
        mimeType: attachment.mimeType,
        data: attachment.data
      }
    });
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: [
        ...history,
        { role: 'user', parts }
      ],
      config: {
        temperature: 0.7,
        topP: 0.95,
        topK: 64,
        maxOutputTokens: 2048,
        systemInstruction: "Você é um assistente prestativo e responde sempre em Português Brasileiro (PT-BR) de forma natural e amigável.",
      }
    });

    return response.text || "Nenhuma resposta foi gerada.";
  } catch (error: any) {
    console.error("Erro na API Gemini:", error);
    throw new Error(error.message || "Ocorreu um erro inesperado ao contactar o Gemini.");
  }
};

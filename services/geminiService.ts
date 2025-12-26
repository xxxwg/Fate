
import { GoogleGenAI, Type, GenerateContentResponse } from "@google/genai";
import { SYSTEM_PROMPT } from "../constants";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

/**
 * 分析动作并生成解读
 */
export const analyzeMovementAndRead = async (
  question: string,
  frames: string[], 
  spreadType: string
): Promise<string> => {
  const model = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: [
      {
        parts: [
          { text: `用户的问题是: "${question}"。以下是用户抽牌过程的视频关键帧序列。
          请分析用户的每一个细微动作特质，并将其转化为灵性解读。` },
          ...frames.slice(-6).map(frame => ({
            inlineData: {
              data: frame.split(',')[1],
              mimeType: 'image/jpeg'
            }
          })),
          { text: `牌阵要求: ${spreadType}` }
        ]
      }
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      temperature: 0.85,
    }
  });

  return model.text || "命运之镜暂时模糊，请再次尝试。";
};

/**
 * 将用户照片转换为动漫风格
 */
export const generateAnimeVision = async (frameBase64: string): Promise<string | null> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          {
            inlineData: {
              data: frameBase64.split(',')[1],
              mimeType: 'image/jpeg',
            },
          },
          {
            text: 'Transform this person into a celestial anime-style seeker. Aesthetics: Ethereal, shimmering mystical particles, Studio Ghibli meets modern fantasy. The person is surrounded by glowing tarot card patterns. High quality, detailed lighting.',
          },
        ],
      },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
        },
      },
    });

    for (const part of response.candidates[0].content.parts) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Anime transformation failed:", error);
    return null;
  }
};

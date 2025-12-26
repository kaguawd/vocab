
import { GoogleGenAI, Type } from "@google/genai";
import { VocabularyItem } from "../types";

// Khởi tạo AI sử dụng API Key từ môi trường
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const extractVocabFromImage = async (base64Image: string): Promise<VocabularyItem[]> => {
  const model = "gemini-3-flash-preview";
  
  const imagePart = {
    inlineData: {
      mimeType: "image/jpeg",
      data: base64Image,
    },
  };

  const prompt = `
    Phân tích ảnh và trích xuất danh sách từ vựng.
    Yêu cầu cực kỳ nghiêm ngặt:
    1. Chỉ lấy các từ vựng rõ ràng, bỏ qua các vết mực lem, ký tự nhiễu hoặc rác văn bản.
    2. Chuyển đổi về đúng định dạng: Từ tiếng Anh, Loại từ (n, v, adj, adv), Phiên âm chuẩn, và Nghĩa tiếng Việt ngắn gọn.
    3. Không thêm bất kỳ văn bản giải thích nào ngoài JSON.
    4. Nếu phiên âm có ký tự không đọc được, hãy để trống.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: { parts: [imagePart, { text: prompt }] },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              english: { type: Type.STRING, description: "Từ vựng tiếng Anh sạch" },
              partOfSpeech: { type: Type.STRING, description: "Loại từ viết tắt" },
              transcription: { type: Type.STRING, description: "Phiên âm IPA" },
              meaning: { type: Type.STRING, description: "Nghĩa tiếng Việt chuẩn" },
            },
            required: ["english", "meaning"],
          },
        },
      },
    });

    const results = JSON.parse(response.text || "[]");
    return results.map((item: any, index: number) => ({
      ...item,
      id: `ai-${Date.now()}-${index}`,
    }));
  } catch (error) {
    console.error("Lỗi trích xuất AI:", error);
    throw error;
  }
};

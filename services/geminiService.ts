import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

export const initializeAI = (apiKey: string) => {
  if (apiKey) {
    ai = new GoogleGenAI({ apiKey });
  }
};

// Try to init from local storage on load
const savedKey = localStorage.getItem('gemini_api_key');
if (savedKey) {
  initializeAI(savedKey);
}

export const getTaskAdvice = async (taskTitle: string): Promise<string> => {
  if (!ai) return "请点击右上角设置图标配置 API Key 以获取 AI 建议。";

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Provide a very short, punchy, and motivating one-sentence tip (max 15 words) for completing the task: "${taskTitle}". Tone: Friendly, energetic work partner. Language: Chinese.`,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "加油！你能搞定这个！(API 可能额度不足)"; 
  }
};

export const getDailyQuote = async (): Promise<string> => {
  if (!ai) return "Work hard, play hard! (配置 Key 获取每日金句)";
  
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: "Generate a short, humorous, and warm quote about earning money while working. Language: Chinese. Max 20 words.",
    });
    return response.text.trim();
  } catch (error) {
    return "薪水是最好的安眠药。";
  }
};
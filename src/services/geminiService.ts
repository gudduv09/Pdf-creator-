import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const generateBookOutline = async (title: string, niche: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Create a professional eBook outline for a book titled "${title}" in the "${niche}" niche. Include 5-7 chapters with brief descriptions for each. Return the response in JSON format with "title", "subtitle", and "chapters" (array of {title, description}).`,
    config: {
      responseMimeType: "application/json",
    },
  });
  return JSON.parse(response.text || "{}");
};

export const generateChapterContent = async (bookTitle: string, chapterTitle: string, context: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Write a detailed, engaging chapter for an eBook. 
    Book Title: ${bookTitle}
    Chapter Title: ${chapterTitle}
    Context/Outline: ${context}
    
    Write at least 500 words. Use professional formatting with headers and bullet points where appropriate.`,
  });
  return response.text;
};

export const rewriteContent = async (content: string, tone: string) => {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Rewrite the following content to be more ${tone}. Maintain the original meaning but improve flow, grammar, and impact:
    
    ${content}`,
  });
  return response.text;
};

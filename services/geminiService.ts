import { GoogleGenAI, Chat, Content, Part } from "@google/genai";
import { Message, Attachment, Role } from "../types";

const API_KEY = process.env.API_KEY || '';

class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;
  private modelId: string = "gemini-3-pro-preview";

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY });
  }

  public startChat(history: Message[] = []) {
    // Convert app message history to API Content format
    const historyContent: Content[] = history.map(msg => {
        const parts: Part[] = [];
        
        // Add text if present
        if (msg.text) {
            parts.push({ text: msg.text });
        }
        
        // Add attachments if present (as inlineData)
        msg.attachments.forEach(att => {
            parts.push({
                inlineData: {
                    mimeType: att.mimeType,
                    data: att.data
                }
            });
        });

        return {
            role: msg.role === Role.USER ? 'user' : 'model',
            parts: parts
        };
    });

    this.chatSession = this.ai.chats.create({
      model: this.modelId,
      history: historyContent,
      config: {
        systemInstruction: "You are Hacktiv8 Chatbot, a helpful AI assistant developed by Muhammad Zahid Abdillah as part of a Hacktiv8 Final Project. Format your responses using Markdown. Be concise, friendly, and helpful. You can analyze images and documents if provided.",
      }
    });
  }

  public async sendMessage(text: string, attachments: Attachment[] = []): Promise<string> {
    if (!this.chatSession) {
      this.startChat();
    }

    if (!this.chatSession) {
        throw new Error("Failed to initialize chat session");
    }

    const parts: Part[] = [];
    
    // Add text part
    if (text.trim()) {
        parts.push({ text: text });
    }

    // Add attachment parts
    for (const att of attachments) {
        parts.push({
            inlineData: {
                mimeType: att.mimeType,
                data: att.data
            }
        });
    }

    if (parts.length === 0) {
        throw new Error("Cannot send an empty message");
    }

    try {
        // We use sendMessage (not stream) for simplicity in state management for this demo,
        // but streaming is supported by changing this to sendMessageStream.
        // Fix: Use 'message' parameter instead of 'content' to comply with @google/genai SDK guidelines
        const response = await this.chatSession.sendMessage({
            message: { parts }
        });

        return response.text || "I didn't receive a text response.";
    } catch (error) {
        console.error("Gemini API Error:", error);
        throw error;
    }
  }
}

export const geminiService = new GeminiService();
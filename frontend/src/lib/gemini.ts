// Stubbed out: Gemini client removed. Chat now uses the backend AI endpoint `/api/ai/chat`.
// Keep a small exported placeholder so any lingering imports fail with a clear message.
import { ChatResponse } from "./api";

export async function generateMessageFromGemini(): Promise<ChatResponse> {
  throw new Error("generateMessageFromGemini was removed: chat now uses the backend AI endpoint /api/ai/chat");
}

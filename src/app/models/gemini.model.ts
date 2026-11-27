import { MessageRole } from './message.model';

export interface GeminiPart {
  text: string;
}

export interface GeminiContent {
  role: MessageRole;
  parts: GeminiPart[];
}

export interface GeminiGenerateContentRequest {
  contents: GeminiContent[];
}

export interface GeminiCandidate {
  content: {
    parts: GeminiPart[];
    role: MessageRole;
  };
  finishReason?: string;
}

export interface GeminiGenerateContentResponse {
  candidates?: GeminiCandidate[];
  error?: {
    code: number;
    message: string;
    status: string;
  };
}

import Constants from 'expo-constants';

const BACKEND_URL =
  process.env.EXPO_PUBLIC_BACKEND_URL ||
  (Constants.expoConfig?.extra?.backendUrl as string) ||
  'http://localhost:3000';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatRequest {
  sessionId: string;
  messages: ChatMessage[];
  userId?: string;
  nickname: string;
  concerns: string[];
  isFirstMessage: boolean;
}

export type ChatStreamEvent =
  | { type: 'text'; delta: string }
  | { type: 'crisis'; detected: boolean; severity: string }
  | { type: 'done'; sessionId: string }
  | { type: 'error'; message: string };

export async function* streamChat(
  request: ChatRequest,
  accessToken?: string
): AsyncGenerator<ChatStreamEvent> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (accessToken) {
    headers['Authorization'] = `Bearer ${accessToken}`;
  }

  const response = await fetch(`${BACKEND_URL}/api/chat`, {
    method: 'POST',
    headers,
    body: JSON.stringify(request),
  });

  if (!response.ok || !response.body) {
    yield { type: 'error', message: `サーバーエラー: ${response.status}` };
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() ?? '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6)) as ChatStreamEvent;
        } catch {
          // 不正なJSONは無視
        }
      }
    }
  }
}

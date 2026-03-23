import { MAX_HISTORY_MESSAGES } from './client';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export function truncateHistory(messages: Message[], maxMessages = MAX_HISTORY_MESSAGES): Message[] {
  if (messages.length <= maxMessages) return messages;
  // 最初のメッセージ（文脈設定）+ 直近 (maxMessages - 1) 件を保持
  return [messages[0], ...messages.slice(-(maxMessages - 1))];
}

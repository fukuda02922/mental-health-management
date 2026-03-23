import { useState, useCallback } from 'react';
import { streamChat, ChatMessage } from '../lib/api';

export interface Message extends ChatMessage {
  id: string;
  isCrisis?: boolean;
}

interface SessionState {
  messages: Message[];
  isLoading: boolean;
  crisisDetected: boolean;
  sendMessage: (content: string, opts: {
    sessionId: string;
    nickname: string;
    concerns: string[];
    userId?: string;
    accessToken?: string;
  }) => Promise<void>;
}

export function useSession(): SessionState {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [crisisDetected, setCrisisDetected] = useState(false);

  const sendMessage = useCallback(async (
    content: string,
    opts: {
      sessionId: string;
      nickname: string;
      concerns: string[];
      userId?: string;
      accessToken?: string;
    }
  ) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      role: 'user',
      content,
    };

    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    // AI応答プレースホルダー
    const aiMsgId = (Date.now() + 1).toString();
    setMessages((prev) => [
      ...prev,
      { id: aiMsgId, role: 'assistant', content: '' },
    ]);

    const allMessages: ChatMessage[] = [
      ...messages.map((m) => ({ role: m.role, content: m.content })),
      { role: 'user', content },
    ];

    const isFirstMessage = messages.length === 0;

    try {
      for await (const event of streamChat(
        {
          sessionId: opts.sessionId,
          messages: allMessages,
          userId: opts.userId,
          nickname: opts.nickname,
          concerns: opts.concerns,
          isFirstMessage,
        },
        opts.accessToken
      )) {
        if (event.type === 'text') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, content: m.content + event.delta } : m
            )
          );
        } else if (event.type === 'crisis' && event.detected) {
          setCrisisDetected(true);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === aiMsgId ? { ...m, isCrisis: true } : m
            )
          );
        }
      }
    } finally {
      setIsLoading(false);
    }
  }, [messages]);

  return { messages, isLoading, crisisDetected, sendMessage };
}

import { NextRequest } from 'next/server';
import { z } from 'zod';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export async function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS_HEADERS });
}
import { anthropic, CLAUDE_MODEL, MAX_TOKENS } from '@/lib/ai/client';
import { buildSystemPrompt } from '@/lib/ai/systemPrompt';
import { truncateHistory } from '@/lib/ai/tokenBudget';
import { detectCrisis } from '@/lib/crisis/detector';
import { supabase } from '@/lib/supabase';

const ChatRequestSchema = z.object({
  sessionId: z.string().uuid(),
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string(),
    })
  ),
  userId: z.string().uuid().optional(),
  nickname: z.string().min(1).max(20),
  concerns: z.array(z.string()),
  isFirstMessage: z.boolean(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response('Invalid JSON', { status: 400 });
  }

  const parsed = ChatRequestSchema.safeParse(body);
  if (!parsed.success) {
    return new Response(JSON.stringify(parsed.error.flatten()), { status: 422 });
  }

  const { sessionId, messages, userId, nickname, concerns, isFirstMessage } = parsed.data;

  // 最新のユーザーメッセージで危機検出
  const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
  const crisis = lastUserMessage ? detectCrisis(lastUserMessage.content) : null;
  const crisisDetected = crisis?.detected ?? false;

  const systemPrompt = buildSystemPrompt({
    nickname,
    concerns,
    isFirstMessage,
    crisisDetected,
  });

  const truncated = truncateHistory(
    messages.map((m) => ({ role: m.role, content: m.content }))
  );

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const sendEvent = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      // 危機フラグをクライアントに通知
      if (crisisDetected) {
        sendEvent({ type: 'crisis', detected: true, severity: crisis?.severity });
      }

      let fullContent = '';

      try {
        const stream = await anthropic.messages.stream({
          model: CLAUDE_MODEL,
          max_tokens: MAX_TOKENS,
          system: systemPrompt,
          messages: truncated,
        });

        for await (const chunk of stream) {
          if (
            chunk.type === 'content_block_delta' &&
            chunk.delta.type === 'text_delta'
          ) {
            const delta = chunk.delta.text;
            fullContent += delta;
            sendEvent({ type: 'text', delta });
          }
        }

        // Supabase へのメッセージ永続化（userId がある場合のみ）
        if (userId) {
          await persistMessages(sessionId, userId, messages, fullContent);
        }

        sendEvent({ type: 'done', sessionId });
      } catch (err) {
        console.error('[chat/route] stream error:', err);
        sendEvent({ type: 'error', message: 'AI応答に失敗しました' });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
      ...CORS_HEADERS,
    },
  });
}

async function persistMessages(
  sessionId: string,
  userId: string,
  messages: { role: 'user' | 'assistant'; content: string }[],
  assistantReply: string
) {
  // セッションが存在しない場合は作成
  const { data: existingSession } = await supabase
    .from('sessions')
    .select('id')
    .eq('id', sessionId)
    .eq('user_id', userId)
    .maybeSingle();

  if (!existingSession) {
    await supabase.from('sessions').insert({
      id: sessionId,
      user_id: userId,
      mode: 'listening',
    });
  }

  // 直近のユーザーメッセージ + AI応答を保存
  const lastUserMsg = [...messages].reverse().find((m) => m.role === 'user');
  if (lastUserMsg) {
    await supabase.from('messages').insert([
      { session_id: sessionId, role: 'user', content: lastUserMsg.content },
      { session_id: sessionId, role: 'assistant', content: assistantReply },
    ]);
  }
}

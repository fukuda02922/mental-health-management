import Anthropic from '@anthropic-ai/sdk';

export const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export const CLAUDE_MODEL = 'claude-sonnet-4-6';
export const MAX_TOKENS = 1024;
export const MAX_HISTORY_MESSAGES = 20;

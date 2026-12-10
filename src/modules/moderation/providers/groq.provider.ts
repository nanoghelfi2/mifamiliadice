import { requestChatDecision } from '@/modules/moderation/providers/llm-shared';
import type { ModerationInput, ModerationResult } from '@/modules/moderation/types/moderation.types';

const GROQ_MODEL = 'llama-3.1-8b-instant';

export async function moderateWithGroq(
    input: ModerationInput,
    apiKey: string,
): Promise<ModerationResult> {
    return requestChatDecision({
        url: 'https://api.groq.com/openai/v1/chat/completions',
        apiKey,
        model: GROQ_MODEL,
        input,
        provider: 'groq',
        jsonMode: true,
    });
}

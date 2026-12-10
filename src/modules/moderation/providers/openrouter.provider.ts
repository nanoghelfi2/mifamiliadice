import { requestChatDecision } from '@/modules/moderation/providers/llm-shared';
import type { ModerationInput, ModerationResult } from '@/modules/moderation/types/moderation.types';

const OPENROUTER_MODEL = 'meta-llama/llama-3.3-70b-instruct:free';

export async function moderateWithOpenRouter(
    input: ModerationInput,
    apiKey: string,
): Promise<ModerationResult> {
    return requestChatDecision({
        url: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey,
        model: OPENROUTER_MODEL,
        input,
        provider: 'openrouter',
        // Los modelos :free no siempre soportan modo JSON, así que se valida la respuesta igual.
        jsonMode: false,
    });
}

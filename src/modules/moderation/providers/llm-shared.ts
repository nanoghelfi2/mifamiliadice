import { z } from 'zod';

import {
    buildPhraseModerationUserMessage,
    getPhraseModerationSystemPrompt,
} from '@/modules/moderation/prompts/phrase-moderation.prompt';
import type {
    ModerationInput,
    ModerationProviderName,
    ModerationResult,
} from '@/modules/moderation/types/moderation.types';

export const MODERATION_TIMEOUT_MS = 3000;

const llmDecisionSchema = z.object({
    decision: z.enum(['published', 'pending', 'rejected']),
    reason: z.string().min(1),
});

// Valida la respuesta de un LLM. Si no cumple el schema, lanza error y la cadena pasa al siguiente proveedor.
export function parseLlmDecision(
    content: string | null | undefined,
    provider: ModerationProviderName,
): ModerationResult {
    if (!content) {
        throw new Error('Respuesta vacía del proveedor');
    }

    const parsed = llmDecisionSchema.safeParse(JSON.parse(content));

    if (!parsed.success) {
        throw new Error('Respuesta JSON inválida del proveedor');
    }

    return {
        decision: parsed.data.decision,
        reason: parsed.data.reason,
        provider,
    };
}

interface ChatDecisionParams {
    url: string;
    apiKey: string;
    model: string;
    input: ModerationInput;
    provider: ModerationProviderName;
    jsonMode: boolean;
    extraHeaders?: Record<string, string>;
}

// Cliente para APIs compatibles con OpenAI (Groq y OpenRouter).
export async function requestChatDecision({
    url,
    apiKey,
    model,
    input,
    provider,
    jsonMode,
    extraHeaders,
}: ChatDecisionParams): Promise<ModerationResult> {
    const response = await fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
            ...extraHeaders,
        },
        body: JSON.stringify({
            model,
            temperature: 0,
            ...(jsonMode ? { response_format: { type: 'json_object' } } : {}),
            messages: [
                { role: 'system', content: getPhraseModerationSystemPrompt(input.isAnonymous) },
                { role: 'user', content: buildPhraseModerationUserMessage(input) },
            ],
        }),
        signal: AbortSignal.timeout(MODERATION_TIMEOUT_MS),
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
    };

    return parseLlmDecision(data.choices?.[0]?.message?.content, provider);
}

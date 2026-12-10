import {
    buildPhraseModerationUserMessage,
    getPhraseModerationSystemPrompt,
} from '@/modules/moderation/prompts/phrase-moderation.prompt';
import {
    MODERATION_TIMEOUT_MS,
    parseLlmDecision,
} from '@/modules/moderation/providers/llm-shared';
import type { ModerationInput, ModerationResult } from '@/modules/moderation/types/moderation.types';

const GEMINI_MODEL = 'gemini-2.5-flash';

export async function moderateWithGemini(
    input: ModerationInput,
    apiKey: string,
): Promise<ModerationResult> {
    const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`,
        {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-goog-api-key': apiKey,
            },
            body: JSON.stringify({
                systemInstruction: {
                    parts: [{ text: getPhraseModerationSystemPrompt(input.isAnonymous) }],
                },
                contents: [
                    {
                        role: 'user',
                        parts: [{ text: buildPhraseModerationUserMessage(input) }],
                    },
                ],
                generationConfig: {
                    temperature: 0,
                    responseMimeType: 'application/json',
                },
            }),
            signal: AbortSignal.timeout(MODERATION_TIMEOUT_MS),
        },
    );

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const data = (await response.json()) as {
        candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };

    return parseLlmDecision(data.candidates?.[0]?.content?.parts?.[0]?.text, 'gemini');
}

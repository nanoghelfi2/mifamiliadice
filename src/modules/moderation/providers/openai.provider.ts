import { z } from 'zod';

import { buildPhraseModerationUserMessage } from '@/modules/moderation/prompts/phrase-moderation.prompt';
import { MODERATION_TIMEOUT_MS } from '@/modules/moderation/providers/llm-shared';
import type { ModerationInput, ModerationResult } from '@/modules/moderation/types/moderation.types';

const OPENAI_MODERATION_URL = 'https://api.openai.com/v1/moderations';

// Categorías críticas: se rechaza si alguna supera el umbral de rechazo.
const CRITICAL_CATEGORIES = [
    'hate',
    'hate/threatening',
    'sexual',
    'sexual/minors',
    'self-harm',
    'self-harm/intent',
    'self-harm/instructions',
    'harassment/threatening',
];

// Violencia: umbral más alto para no bloquear exageraciones familiares.
const VIOLENCE_CATEGORIES = ['violence', 'violence/graphic'];

const REJECT_CRITICAL_THRESHOLD = 0.75;
const REJECT_VIOLENCE_THRESHOLD = 0.85;
const PENDING_THRESHOLD = 0.4;

const openAiModerationSchema = z.object({
    results: z
        .array(
            z.object({
                flagged: z.boolean(),
                category_scores: z.record(z.string(), z.number()),
            }),
        )
        .min(1),
});

export async function moderateWithOpenAi(
    input: ModerationInput,
    apiKey: string,
): Promise<ModerationResult> {
    const response = await fetch(OPENAI_MODERATION_URL, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
            model: 'omni-moderation-latest',
            input: buildPhraseModerationUserMessage(input),
        }),
        signal: AbortSignal.timeout(MODERATION_TIMEOUT_MS),
    });

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    const parsed = openAiModerationSchema.safeParse(await response.json());

    if (!parsed.success) {
        throw new Error('Respuesta inválida de OpenAI Moderation');
    }

    const result = parsed.data.results[0];

    if (!result) {
        throw new Error('OpenAI Moderation no devolvió resultados');
    }

    const scores = result.category_scores;
    const criticalHit = CRITICAL_CATEGORIES.find(
        (category) => (scores[category] ?? 0) >= REJECT_CRITICAL_THRESHOLD,
    );
    const violenceHit = VIOLENCE_CATEGORIES.find(
        (category) => (scores[category] ?? 0) >= REJECT_VIOLENCE_THRESHOLD,
    );

    if (criticalHit || violenceHit) {
        return {
            decision: 'rejected',
            reason: `Categoría "${criticalHit ?? violenceHit}" marcada por moderación automática.`,
            provider: 'openai',
        };
    }

    const maxScore = Math.max(0, ...Object.values(scores));

    if (result.flagged || maxScore >= PENDING_THRESHOLD) {
        return {
            decision: 'pending',
            reason: 'Contenido ambiguo para moderación automática, requiere revisión manual.',
            provider: 'openai',
        };
    }

    return {
        decision: 'published',
        reason: 'Sin contenido marcado por moderación automática.',
        provider: 'openai',
    };
}

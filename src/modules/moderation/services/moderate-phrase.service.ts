import { containsStrongInsult } from '@/modules/moderation/domain/strong-insult-lexicon';
import { moderateWithGemini } from '@/modules/moderation/providers/gemini.provider';
import { moderateWithGroq } from '@/modules/moderation/providers/groq.provider';
import { moderateWithOpenAi } from '@/modules/moderation/providers/openai.provider';
import { moderateWithOpenRouter } from '@/modules/moderation/providers/openrouter.provider';
import type {
    ModerationInput,
    ModerationProviderName,
    ModerationResult,
} from '@/modules/moderation/types/moderation.types';

type ModerationRunner = (input: ModerationInput, apiKey: string) => Promise<ModerationResult>;

interface ConfiguredProvider {
    name: Exclude<ModerationProviderName, 'fallback' | 'lexicon'>;
    apiKey: string;
    run: ModerationRunner;
}

// Orden de prioridad de la cadena. Solo entran los proveedores con API key definida.
function getConfiguredProviders(): ConfiguredProvider[] {
    const candidates: ConfiguredProvider[] = [
        { name: 'groq', apiKey: process.env.GROQ_API_KEY?.trim() ?? '', run: moderateWithGroq },
        {
            name: 'gemini',
            apiKey: process.env.GEMINI_API_KEY?.trim() ?? '',
            run: moderateWithGemini,
        },
        {
            name: 'openrouter',
            apiKey: process.env.OPENROUTER_API_KEY?.trim() ?? '',
            run: moderateWithOpenRouter,
        },
        {
            name: 'openai',
            apiKey: process.env.OPENAI_API_KEY?.trim() ?? '',
            run: moderateWithOpenAi,
        },
    ];

    return candidates.filter((provider) => provider.apiKey.length > 0);
}

// Ejecuta la cadena en orden. Ante cualquier fallo pasa al siguiente proveedor.
// Si ninguno responde, la frase queda en revisión manual (nunca bloquea al usuario).
export async function moderatePhrase(input: ModerationInput): Promise<ModerationResult> {
    // Regla fija: insultos y groserías fuertes van a revisión manual antes de consultar la IA.
    if (containsStrongInsult([input.text, input.meaning, input.example, input.initialComment])) {
        return {
            decision: 'pending',
            reason: 'contiene insultos o groserías fuertes',
            provider: 'lexicon',
        };
    }

    for (const provider of getConfiguredProviders()) {
        try {
            return await provider.run(input, provider.apiKey);
        } catch (error) {
            console.warn(
                `[moderation] ${provider.name} no pudo responder, se usa el siguiente proveedor.`,
                error,
            );
        }
    }

    return {
        decision: 'pending',
        reason: 'moderation_unavailable',
        provider: 'fallback',
    };
}

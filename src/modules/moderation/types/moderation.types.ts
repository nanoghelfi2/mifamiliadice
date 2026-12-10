export type ModerationDecision = 'published' | 'pending' | 'rejected';

export type ModerationProviderName =
    | 'groq'
    | 'gemini'
    | 'openrouter'
    | 'openai'
    | 'lexicon'
    | 'fallback';

export interface ModerationInput {
    text: string;
    meaning: string;
    example?: string | null;
    initialComment?: string | null;
    isAnonymous?: boolean;
}

export interface ModerationResult {
    decision: ModerationDecision;
    reason: string;
    provider: ModerationProviderName;
}

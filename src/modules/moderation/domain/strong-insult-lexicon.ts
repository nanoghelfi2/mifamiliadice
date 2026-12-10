// Insultos directos y groserías fuertes. Si aparece alguno en la frase, va a "pending"
// sin depender de la IA (los proveedores de IA no siempre detectan este tipo de lenguaje).
// Dichos familiares suaves como "concha", "boludo" o "culo" no están en la lista.
const STRONG_INSULT_PATTERNS: RegExp[] = [
    /\bputos?\b/,
    /\bputas?\b/,
    /\bforr[oa]s?\b/,
    /\bpelotud[oa]s?\b/,
    /\bconcha de tu madre\b/,
    /\bconchatumadre\b/,
    /\bhdp\b/,
];

// Quita tildes y pasa a minúsculas para que "pútó" y "PUTO" coincidan igual.
function normalizeForLexicon(text: string): string {
    return text
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/\s+/g, ' ');
}

export function containsStrongInsult(texts: Array<string | null | undefined>): boolean {
    const normalized = normalizeForLexicon(texts.filter(Boolean).join(' \n '));
    return STRONG_INSULT_PATTERNS.some((pattern) => pattern.test(normalized));
}

import { z } from 'zod';

import type { ChipToggleItem } from '@/components/ui/chip-toggle';
import type { ComboboxOption } from '@/components/ui/combobox';

export const PHRASE_TEXT_MAX_LENGTH = 80;
export const PHRASE_MEANING_MAX_LENGTH = 160;
export const PHRASE_EXAMPLE_MAX_LENGTH = 160;
export const PHRASE_NICKNAME_MAX_LENGTH = 40;

export const FAMILY_TAG_VALUES = [
    'abuelo',
    'abuela',
    'mama',
    'papa',
    'hermano',
    'hermana',
    'tio',
    'tia',
    'toda_la_familia',
] as const;

export type FamilyTag = (typeof FAMILY_TAG_VALUES)[number];

export const FAMILY_TAG_OPTIONS: ChipToggleItem[] = [
    { value: 'abuelo', label: 'Abuelo' },
    { value: 'abuela', label: 'Abuela' },
    { value: 'mama', label: 'Mamá' },
    { value: 'papa', label: 'Papá' },
    { value: 'hermano', label: 'Hermano' },
    { value: 'hermana', label: 'Hermana' },
    { value: 'tio', label: 'Tío' },
    { value: 'tia', label: 'Tía' },
    { value: 'toda_la_familia', label: 'Toda la familia' },
];

export const COUNTRY_OPTIONS: ComboboxOption[] = [
    { value: 'AR', label: 'Argentina', keywords: 'argentina ar' },
    { value: 'UY', label: 'Uruguay', keywords: 'uruguay uy' },
    { value: 'MX', label: 'México', keywords: 'mexico méxico mx' },
    { value: 'CO', label: 'Colombia', keywords: 'colombia co' },
    { value: 'ES', label: 'España', keywords: 'espana españa es' },
    { value: 'CL', label: 'Chile', keywords: 'chile cl' },
    { value: 'PE', label: 'Perú', keywords: 'peru perú pe' },
    { value: 'VE', label: 'Venezuela', keywords: 'venezuela ve' },
    { value: 'EC', label: 'Ecuador', keywords: 'ecuador ec' },
    { value: 'BO', label: 'Bolivia', keywords: 'bolivia bo' },
    { value: 'PY', label: 'Paraguay', keywords: 'paraguay py' },
    { value: 'CR', label: 'Costa Rica', keywords: 'costa rica cr' },
    { value: 'PA', label: 'Panamá', keywords: 'panama panamá pa' },
    { value: 'GT', label: 'Guatemala', keywords: 'guatemala gt' },
    { value: 'HN', label: 'Honduras', keywords: 'honduras hn' },
    { value: 'SV', label: 'El Salvador', keywords: 'el salvador sv' },
    { value: 'NI', label: 'Nicaragua', keywords: 'nicaragua ni' },
    { value: 'DO', label: 'República Dominicana', keywords: 'republica dominicana do' },
    { value: 'CU', label: 'Cuba', keywords: 'cuba cu' },
    { value: 'PR', label: 'Puerto Rico', keywords: 'puerto rico pr' },
    { value: 'US', label: 'Estados Unidos', keywords: 'estados unidos eeuu usa us' },
    { value: 'BR', label: 'Brasil', keywords: 'brasil brazil br' },
    { value: 'IT', label: 'Italia', keywords: 'italia italy it' },
    { value: 'FR', label: 'Francia', keywords: 'francia france fr' },
    { value: 'DE', label: 'Alemania', keywords: 'alemania germany de' },
    { value: 'GB', label: 'Reino Unido', keywords: 'reino unido uk gb' },
    { value: 'OTHER', label: 'Otro país', keywords: 'otro other' },
];

const VALID_COUNTRY_CODES = new Set(COUNTRY_OPTIONS.map((country) => country.value));

// Reglas anti-spam de docs/moderation.md (sección 1.1). Se aplican solo si el campo tiene contenido.
const URL_REGEX =
    /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|ar|es|mx|co|cl|uy|pe|tv|me|xyz|ly|gl|gg)\b)/i;
const REPEATED_CHAR_REGEX = /(.)\1{5,}/u;
const LONG_TOKEN_REGEX = /\S{26,}/u;
const HAS_REAL_WORDS_REGEX = /\p{L}[\s\S]*\p{L}/u;

function withAntiSpamRules(schema: z.ZodString) {
    return schema
        .refine(
            (value) => value === '' || !URL_REGEX.test(value),
            'No se permiten links ni direcciones web.',
        )
        .refine(
            (value) => value === '' || !REPEATED_CHAR_REGEX.test(value),
            'Hay demasiadas letras repetidas seguidas.',
        )
        .refine(
            (value) => value === '' || !LONG_TOKEN_REGEX.test(value),
            'Hay una palabra demasiado larga para ser un dicho.',
        )
        .refine(
            (value) => value === '' || HAS_REAL_WORDS_REGEX.test(value),
            'Escribí palabras reales.',
        );
}

export const createPhraseSchema = z.object({
    text: withAntiSpamRules(
        z
            .string()
            .trim()
            .min(3, 'Escribí la frase o palabra que dicen en tu familia (mínimo 3 caracteres).')
            .max(
                PHRASE_TEXT_MAX_LENGTH,
                `La frase no puede superar los ${PHRASE_TEXT_MAX_LENGTH} caracteres.`,
            ),
    ),
    meaning: withAntiSpamRules(
        z
            .string()
            .trim()
            .max(
                PHRASE_MEANING_MAX_LENGTH,
                `El significado no puede superar los ${PHRASE_MEANING_MAX_LENGTH} caracteres.`,
            ),
    ).refine(
        (value) => value === '' || value.length >= 5,
        'El significado es muy corto (mínimo 5 caracteres) o dejalo vacío.',
    ),
    example: withAntiSpamRules(
        z
            .string()
            .trim()
            .max(
                PHRASE_EXAMPLE_MAX_LENGTH,
                `El ejemplo no puede superar los ${PHRASE_EXAMPLE_MAX_LENGTH} caracteres.`,
            ),
    ).refine(
        (value) => value === '' || value.length >= 5,
        'El ejemplo es muy corto (mínimo 5 caracteres) o dejalo vacío.',
    ),
    country: z
        .string()
        .trim()
        .min(1, 'Seleccioná un país.')
        .refine((code) => VALID_COUNTRY_CODES.has(code), 'Seleccioná un país válido.'),
    familyTags: z.array(z.enum(FAMILY_TAG_VALUES)).default([]),
    initialComment: withAntiSpamRules(z.string().trim().max(400, 'El comentario no puede superar los 400 caracteres.')).refine(
        (value) => value === '' || value.length >= 3,
        'El comentario es muy corto (mínimo 3 caracteres) o dejalo vacío.',
    ),
    nickname: z
        .string()
        .trim()
        .max(
            PHRASE_NICKNAME_MAX_LENGTH,
            `El apodo no puede superar los ${PHRASE_NICKNAME_MAX_LENGTH} caracteres.`,
        )
        .optional()
        .default(''),
    username: z.string().trim().optional().default(''),
});

export type CreatePhraseInput = z.infer<typeof createPhraseSchema>;

export interface SimilarPhraseMatch {
    id: string;
    slug: string;
    text: string;
    meaning: string;
    country: string;
}

export function normalizePhraseText(value: string): string {
    return value
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
}

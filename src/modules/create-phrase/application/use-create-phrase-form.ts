'use client';

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';

import {
    createPhraseAction,
    findSimilarPhrasesAction,
    type CreatedPhraseSummary,
} from '@/modules/create-phrase/actions/create-phrase.actions';
import {
    createPhraseSchema,
    type FamilyTag,
    type SimilarPhraseMatch,
} from '@/modules/create-phrase/application/create-phrase.schema';

export interface CreatePhraseFormValues {
    text: string;
    meaning: string;
    example: string;
    country: string;
    familyTags: FamilyTag[];
    initialComment: string;
    nickname: string;
}

export type CreatePhraseFormErrors = Partial<Record<keyof CreatePhraseFormValues, string>>;

const INITIAL_VALUES: CreatePhraseFormValues = {
    text: '',
    meaning: '',
    example: '',
    country: '',
    familyTags: [],
    initialComment: '',
    nickname: '',
};

const DRAFT_STORAGE_KEY = 'mfd_create_phrase_draft_v1';

function isEmptyValues(values: CreatePhraseFormValues): boolean {
    return (
        values.text === '' &&
        values.meaning === '' &&
        values.example === '' &&
        values.country === '' &&
        values.familyTags.length === 0 &&
        values.initialComment === '' &&
        values.nickname === ''
    );
}

function readDraftFromStorage(): CreatePhraseFormValues | null {
    try {
        const raw = window.localStorage.getItem(DRAFT_STORAGE_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw) as Partial<CreatePhraseFormValues>;
        return {
            text: typeof parsed.text === 'string' ? parsed.text : '',
            meaning: typeof parsed.meaning === 'string' ? parsed.meaning : '',
            example: typeof parsed.example === 'string' ? parsed.example : '',
            country: typeof parsed.country === 'string' ? parsed.country : '',
            familyTags: Array.isArray(parsed.familyTags)
                ? (parsed.familyTags.filter((tag): tag is FamilyTag => typeof tag === 'string'))
                : [],
            initialComment:
                typeof parsed.initialComment === 'string' ? parsed.initialComment : '',
            nickname: typeof parsed.nickname === 'string' ? parsed.nickname : '',
        };
    } catch {
        return null;
    }
}

export function useCreatePhraseForm() {
    const [values, setValues] = useState<CreatePhraseFormValues>(INITIAL_VALUES);
    const [hasHydratedDraft, setHasHydratedDraft] = useState(false);
    const [errors, setErrors] = useState<CreatePhraseFormErrors>({});
    const [serverError, setServerError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submittedPhrase, setSubmittedPhrase] = useState<CreatedPhraseSummary | null>(null);
    const [similarPhrases, setSimilarPhrases] = useState<SimilarPhraseMatch[]>([]);

    useEffect(() => {
        const savedDraft = readDraftFromStorage();
        if (savedDraft) {
            setValues(savedDraft);
        }
        setHasHydratedDraft(true);
    }, []);

    useEffect(() => {
        if (!hasHydratedDraft) return;
        try {
            if (isEmptyValues(values)) {
                window.localStorage.removeItem(DRAFT_STORAGE_KEY);
            } else {
                window.localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(values));
            }
        } catch {
            // Ignorar si localStorage no está disponible (modo privado/cuota).
        }
    }, [values, hasHydratedDraft]);

    useEffect(() => {
        const trimmed = values.text.trim();
        if (trimmed.length < 3) {
            setSimilarPhrases([]);
            return;
        }

        let cancelled = false;
        const timer = window.setTimeout(async () => {
            try {
                const matches = await findSimilarPhrasesAction(trimmed);
                if (!cancelled) {
                    setSimilarPhrases(matches);
                }
            } catch {
                if (!cancelled) {
                    setSimilarPhrases([]);
                }
            }
        }, 300);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [values.text]);

    const updateField = <K extends keyof CreatePhraseFormValues>(
        field: K,
        nextValue: CreatePhraseFormValues[K],
    ) => {
        setValues((prev) => ({ ...prev, [field]: nextValue }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
        if (serverError) {
            setServerError(null);
        }
        if (submittedPhrase) {
            setSubmittedPhrase(null);
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const result = createPhraseSchema.safeParse(values);

        if (!result.success) {
            const fieldErrors: CreatePhraseFormErrors = {};
            for (const issue of result.error.issues) {
                const fieldName = issue.path[0] as keyof CreatePhraseFormValues | undefined;
                if (fieldName && !fieldErrors[fieldName]) {
                    fieldErrors[fieldName] = issue.message;
                }
            }
            setErrors(fieldErrors);
            setServerError(null);
            setSubmittedPhrase(null);
            return;
        }

        setErrors({});
        setServerError(null);
        setIsSubmitting(true);

        try {
            const response = await createPhraseAction(result.data);

            if (!response.ok) {
                if (response.fieldErrors) {
                    setErrors(response.fieldErrors);
                }
                setServerError(response.error);
                setSubmittedPhrase(null);
                return;
            }

            setSubmittedPhrase(response.phrase);
            setValues(INITIAL_VALUES);
            setSimilarPhrases([]);
            try {
                window.localStorage.removeItem(DRAFT_STORAGE_KEY);
            } catch {
                // Ignorar si localStorage no está disponible.
            }
        } catch {
            setServerError('Ocurrió un error al publicar la frase. Intentá nuevamente.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const dismissSuccess = () => {
        setSubmittedPhrase(null);
    };

    return {
        values,
        errors,
        serverError,
        isSubmitting,
        similarPhrases,
        submittedPhrase,
        updateField,
        handleSubmit,
        dismissSuccess,
    };
}

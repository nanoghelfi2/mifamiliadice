'use server';

import {
    listPublishedPhrases,
    PHRASES_PAGE_SIZE,
    type PhraseCardItem,
    type PhraseSortOption,
} from '@/modules/phrases/queries/phrases.queries';

export interface LoadMorePhrasesInput {
    query?: string;
    country?: string;
    familyTag?: string;
    sort?: PhraseSortOption;
    page: number;
}

export interface LoadMorePhrasesResult {
    phrases: PhraseCardItem[];
    hasMore: boolean;
}

export async function loadMorePhrasesAction(
    input: LoadMorePhrasesInput,
): Promise<LoadMorePhrasesResult> {
    if (!Number.isInteger(input.page) || input.page < 1) {
        return { phrases: [], hasMore: false };
    }

    const offset = (input.page - 1) * PHRASES_PAGE_SIZE;

    const rows = await listPublishedPhrases({
        query: input.query,
        country: input.country,
        familyTag: input.familyTag,
        sort: input.sort,
        limit: PHRASES_PAGE_SIZE + 1,
        offset,
    });

    const hasMore = rows.length > PHRASES_PAGE_SIZE;
    const phrases = hasMore ? rows.slice(0, PHRASES_PAGE_SIZE) : rows;

    return { phrases, hasMore };
}

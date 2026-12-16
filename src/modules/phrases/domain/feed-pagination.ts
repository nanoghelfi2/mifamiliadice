export type PhraseSortOption = 'recientes' | 'populares' | 'comentadas';

export const DEFAULT_FEED_SORT: PhraseSortOption = 'populares';

const MAX_FEED_PAGE = 100_000;
const POSITIVE_INTEGER_PATTERN = /^[1-9]\d*$/;

export interface FeedFilters {
    query?: string;
    country?: string;
    familyTag?: string;
    sort?: PhraseSortOption;
}

export interface FeedRawSearchParams {
    q?: string | string[];
    pais?: string | string[];
    familiar?: string | string[];
    orden?: string | string[];
    pagina?: string | string[];
    [key: string]: string | string[] | undefined;
}

export interface ParsedFeedPage {
    page: number;
    isValid: boolean;
}

export interface ParsedFeedSearchParams {
    query?: string;
    country?: string;
    familyTag?: string;
    sort: PhraseSortOption;
    page: number;
    isValidPage: boolean;
    hasActiveFilters: boolean;
    hasFilterOrOrderParams: boolean;
}

function getSingleParam(value?: string | string[]): string | undefined {
    if (typeof value === 'string') {
        return value;
    }
    if (Array.isArray(value)) {
        return value[0];
    }
    return undefined;
}

export function parseFeedSort(value?: string): PhraseSortOption {
    if (value === 'recientes' || value === 'comentadas') {
        return value;
    }
    return DEFAULT_FEED_SORT;
}

export function parseFeedPage(raw?: string | string[]): ParsedFeedPage {
    if (raw === undefined) {
        return { page: 1, isValid: true };
    }

    if (Array.isArray(raw) || !POSITIVE_INTEGER_PATTERN.test(raw)) {
        return { page: 1, isValid: false };
    }

    const parsed = Number(raw);
    if (!Number.isSafeInteger(parsed) || parsed < 1 || parsed > MAX_FEED_PAGE) {
        return { page: 1, isValid: false };
    }

    return { page: parsed, isValid: true };
}

export function parseFeedSearchParams(params: FeedRawSearchParams): ParsedFeedSearchParams {
    const rawQuery = getSingleParam(params.q);
    const rawCountry = getSingleParam(params.pais);
    const rawFamilyTag = getSingleParam(params.familiar);
    const rawSort = getSingleParam(params.orden);

    const query = rawQuery?.trim() || undefined;
    const country = rawCountry?.trim() || undefined;
    const familyTag = rawFamilyTag?.trim() || undefined;
    const sort = parseFeedSort(rawSort?.trim());
    const { page, isValid: isValidPage } = parseFeedPage(params.pagina);

    const hasActiveFilters = Boolean(query || country || familyTag || sort !== DEFAULT_FEED_SORT);
    const hasFilterOrOrderParams = Boolean(
        params.q !== undefined ||
            params.pais !== undefined ||
            params.familiar !== undefined ||
            params.orden !== undefined,
    );

    return {
        query,
        country,
        familyTag,
        sort,
        page,
        isValidPage,
        hasActiveFilters,
        hasFilterOrOrderParams,
    };
}

export function buildFeedHref(filters: FeedFilters, page = 1): string {
    const params = new URLSearchParams();

    const trimmedQuery = filters.query?.trim();
    if (trimmedQuery) {
        params.set('q', trimmedQuery);
    }

    const trimmedCountry = filters.country?.trim();
    if (trimmedCountry) {
        params.set('pais', trimmedCountry);
    }

    const trimmedFamilyTag = filters.familyTag?.trim();
    if (trimmedFamilyTag) {
        params.set('familiar', trimmedFamilyTag);
    }

    if (filters.sort && filters.sort !== DEFAULT_FEED_SORT) {
        params.set('orden', filters.sort);
    }

    if (page > 1) {
        params.set('pagina', String(page));
    }

    const qs = params.toString();
    return qs ? `/?${qs}` : '/';
}

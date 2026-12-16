import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import { cache } from 'react';

import { db } from '@/db';
import { comments, phraseCountryContributions, phrases, user, votes } from '@/db/schema';
import { getSession } from '@/lib/auth';
import { getReadOnlyVoterIdentity } from '@/lib/voter';
import { normalizePhraseText } from '@/modules/create-phrase/application/create-phrase.schema';
import type { VoteType } from '@/modules/phrases/actions/votes.actions';
import type { PhraseSortOption } from '@/modules/phrases/domain/feed-pagination';
import {
    normalizeReactionCounts,
    type ReactionCounts,
    type ReactionType,
} from '@/modules/reactions/domain/reaction-types';
import { getUserReactionsMap } from '@/modules/reactions/queries/reactions.queries';

export const PHRASES_PAGE_SIZE = 12;

export type { PhraseSortOption };

export interface PhraseListFilters {
    query?: string;
    country?: string;
    familyTag?: string;
    sort?: PhraseSortOption;
    limit?: number;
    offset?: number;
}

export interface PhraseCardItem {
    id: string;
    slug: string;
    text: string;
    meaning: string;
    example: string | null;
    countries: string[];
    familyTags: string[];
    saidAtHomeCount: number;
    neverHeardCount: number;
    commentsCount: number;
    reactionCounts: ReactionCounts;
    createdAt: Date;
    authorName: string | null;
    userVote: VoteType | null;
    userReaction: ReactionType | null;
}

export interface PhraseDetail extends PhraseCardItem {
    authorId: string | null;
    userContributedCountry: string | null;
}

export interface PhraseCommentItem {
    id: string;
    content: string;
    createdAt: Date;
    authorId: string | null;
    authorName: string | null;
    isAuthor: boolean;
    reactionCounts: ReactionCounts;
    userReaction: ReactionType | null;
}

export interface PhraseDetailResult {
    phrase: PhraseDetail;
    comments: PhraseCommentItem[];
}

async function getUserVotesMap(phraseIds: string[]): Promise<Map<string, VoteType>> {
    const result = new Map<string, VoteType>();
    if (phraseIds.length === 0) {
        return result;
    }

    const voter = await getReadOnlyVoterIdentity();
    if (!voter) {
        return result;
    }

    const voterCondition =
        voter.kind === 'user'
            ? eq(votes.userId, voter.userId)
            : eq(votes.voterHash, voter.voterHash);

    const rows = await db
        .select({
            phraseId: votes.phraseId,
            type: votes.type,
        })
        .from(votes)
        .where(and(inArray(votes.phraseId, phraseIds), voterCondition));

    for (const row of rows) {
        result.set(row.phraseId, row.type);
    }

    return result;
}

export async function listPublishedPhrases(
    filters: PhraseListFilters = {},
): Promise<PhraseCardItem[]> {
    const {
        query,
        country,
        familyTag,
        sort = 'populares',
        limit = PHRASES_PAGE_SIZE,
        offset = 0,
    } = filters;

    const conditions: SQL[] = [eq(phrases.status, 'published')];

    const trimmedQuery = query?.trim();
    if (trimmedQuery) {
        const normalized = normalizePhraseText(trimmedQuery);
        const searchConditions: SQL[] = [
            ilike(phrases.text, `%${trimmedQuery}%`),
            ilike(phrases.meaning, `%${trimmedQuery}%`),
        ];
        if (normalized) {
            searchConditions.push(ilike(phrases.normalizedText, `%${normalized}%`));
        }
        const combined = or(...searchConditions);
        if (combined) {
            conditions.push(combined);
        }
    }

    if (country) {
        conditions.push(sql`${country} = ANY(${phrases.countries})`);
    }

    if (familyTag) {
        conditions.push(sql`${familyTag} = ANY(${phrases.familyTags})`);
    }

    const totalReactionsSql = sql<number>`
        COALESCE((${phrases.reactionCounts}->>'love')::int, 0) +
        COALESCE((${phrases.reactionCounts}->>'funny')::int, 0) +
        COALESCE((${phrases.reactionCounts}->>'surprised')::int, 0) +
        COALESCE((${phrases.reactionCounts}->>'nostalgia')::int, 0)
    `;

    const orderByClauses =
        sort === 'populares'
            ? [desc(totalReactionsSql), desc(phrases.createdAt), desc(phrases.id)]
            : sort === 'comentadas'
              ? [desc(phrases.commentsCount), desc(phrases.createdAt), desc(phrases.id)]
              : [desc(phrases.createdAt), desc(phrases.id)];

    const rows = await db
        .select({
            id: phrases.id,
            slug: phrases.slug,
            text: phrases.text,
            meaning: phrases.meaning,
            example: phrases.example,
            countries: phrases.countries,
            familyTags: phrases.familyTags,
            saidAtHomeCount: phrases.saidAtHomeCount,
            neverHeardCount: phrases.neverHeardCount,
            commentsCount: phrases.commentsCount,
            reactionCounts: phrases.reactionCounts,
            createdAt: phrases.createdAt,
            authorName: user.name,
            authorNickname: phrases.authorNickname,
        })
        .from(phrases)
        .leftJoin(user, eq(phrases.authorId, user.id))
        .where(and(...conditions))
        .orderBy(...orderByClauses)
        .limit(limit)
        .offset(offset);

    const phraseIds = rows.map((row) => row.id);
    const [votesMap, reactionsMap] = await Promise.all([
        getUserVotesMap(phraseIds),
        getUserReactionsMap('phrase', phraseIds),
    ]);

    return rows.map(({ authorNickname, ...row }) => ({
        ...row,
        reactionCounts: normalizeReactionCounts(row.reactionCounts),
        authorName: row.authorName ?? authorNickname ?? null,
        userVote: votesMap.get(row.id) ?? null,
        userReaction: reactionsMap.get(row.id) ?? null,
    }));
}

export interface PublishedPhrasesPageResult {
    phrases: PhraseCardItem[];
    hasMore: boolean;
}

export const getPublishedPhrasesPage = cache(
    async (
        query: string | undefined,
        country: string | undefined,
        familyTag: string | undefined,
        sort: PhraseSortOption,
        page: number,
    ): Promise<PublishedPhrasesPageResult> => {
        const offset = (page - 1) * PHRASES_PAGE_SIZE;
        const rows = await listPublishedPhrases({
            query,
            country,
            familyTag,
            sort,
            limit: PHRASES_PAGE_SIZE + 1,
            offset,
        });

        const hasMore = rows.length > PHRASES_PAGE_SIZE;
        const phrases = hasMore ? rows.slice(0, PHRASES_PAGE_SIZE) : rows;

        return { phrases, hasMore };
    },
);

export const getPhraseDetailBySlug = cache(
    async (slug: string): Promise<PhraseDetailResult | null> => {
    const [phrase] = await db
        .select({
            id: phrases.id,
            slug: phrases.slug,
            text: phrases.text,
            meaning: phrases.meaning,
            example: phrases.example,
            countries: phrases.countries,
            familyTags: phrases.familyTags,
            saidAtHomeCount: phrases.saidAtHomeCount,
            neverHeardCount: phrases.neverHeardCount,
            commentsCount: phrases.commentsCount,
            reactionCounts: phrases.reactionCounts,
            createdAt: phrases.createdAt,
            authorId: phrases.authorId,
            authorName: user.name,
            authorNickname: phrases.authorNickname,
        })
        .from(phrases)
        .leftJoin(user, eq(phrases.authorId, user.id))
        .where(and(eq(phrases.slug, slug), eq(phrases.status, 'published')))
        .limit(1);

    if (!phrase) {
        return null;
    }

    const authorOrder = phrase.authorId
        ? sql<number>`CASE WHEN ${comments.authorId} = ${phrase.authorId} THEN 0 ELSE 1 END`
        : sql<number>`1`;
    const authorCreatedAtAsc = phrase.authorId
        ? sql`CASE WHEN ${comments.authorId} = ${phrase.authorId} THEN ${comments.createdAt} END ASC`
        : sql`1`;

    const [rawComments, votesMap, phraseReactionsMap, session] = await Promise.all([
        db
            .select({
                id: comments.id,
                content: comments.content,
                createdAt: comments.createdAt,
                authorId: comments.authorId,
                authorName: user.name,
                authorNickname: comments.authorNickname,
                reactionCounts: comments.reactionCounts,
            })
            .from(comments)
            .leftJoin(user, eq(comments.authorId, user.id))
            .where(eq(comments.phraseId, phrase.id))
            .orderBy(authorOrder, authorCreatedAtAsc, desc(comments.createdAt)),
        getUserVotesMap([phrase.id]),
        getUserReactionsMap('phrase', [phrase.id]),
        getSession(),
    ]);

    const reactionsMap = await getUserReactionsMap(
        'comment',
        rawComments.map((comment) => comment.id),
    );

    let userContributedCountry: string | null = null;
    if (session?.user?.id) {
        const [contribution] = await db
            .select({ country: phraseCountryContributions.country })
            .from(phraseCountryContributions)
            .where(
                and(
                    eq(phraseCountryContributions.phraseId, phrase.id),
                    eq(phraseCountryContributions.userId, session.user.id),
                ),
            )
            .limit(1);

        userContributedCountry = contribution?.country ?? null;
    }

    const phraseComments: PhraseCommentItem[] = rawComments.map((comment) => ({
        id: comment.id,
        content: comment.content,
        createdAt: comment.createdAt,
        authorId: comment.authorId,
        authorName: comment.authorName ?? comment.authorNickname ?? null,
        isAuthor: Boolean(phrase.authorId && comment.authorId === phrase.authorId),
        reactionCounts: normalizeReactionCounts(comment.reactionCounts),
        userReaction: reactionsMap.get(comment.id) ?? null,
    }));

    const { authorNickname: phraseAuthorNickname, ...phraseData } = phrase;

    return {
        phrase: {
            ...phraseData,
            reactionCounts: normalizeReactionCounts(phraseData.reactionCounts),
            authorName: phraseData.authorName ?? phraseAuthorNickname ?? null,
            userVote: votesMap.get(phrase.id) ?? null,
            userReaction: phraseReactionsMap.get(phrase.id) ?? null,
            userContributedCountry,
        },
        comments: phraseComments,
    };
});

export interface PhraseOgSummary {
    text: string;
    meaning: string;
    countries: string[];
}

export async function getPublishedPhraseForOg(slug: string): Promise<PhraseOgSummary | null> {
    const [row] = await db
        .select({
            text: phrases.text,
            meaning: phrases.meaning,
            countries: phrases.countries,
        })
        .from(phrases)
        .where(and(eq(phrases.slug, slug), eq(phrases.status, 'published')))
        .limit(1);

    return row ?? null;
}

export interface PhraseAdminImageData {
    slug: string;
    text: string;
    meaning: string;
    example: string | null;
    familyTags: string[];
    authorStory: string | null;
}

export async function getPhraseForAdminImage(
    phraseId: string,
): Promise<PhraseAdminImageData | null> {
    const [row] = await db
        .select({
            id: phrases.id,
            slug: phrases.slug,
            text: phrases.text,
            meaning: phrases.meaning,
            example: phrases.example,
            familyTags: phrases.familyTags,
            authorId: phrases.authorId,
        })
        .from(phrases)
        .where(eq(phrases.id, phraseId))
        .limit(1);

    if (!row) {
        return null;
    }

    let authorStory: string | null = null;
    if (row.authorId) {
        const [authorComment] = await db
            .select({ content: comments.content })
            .from(comments)
            .where(and(eq(comments.phraseId, row.id), eq(comments.authorId, row.authorId)))
            .orderBy(asc(comments.createdAt))
            .limit(1);

        authorStory = authorComment?.content ?? null;
    }

    return {
        slug: row.slug,
        text: row.text,
        meaning: row.meaning,
        example: row.example,
        familyTags: row.familyTags,
        authorStory,
    };
}

export interface PhraseSitemapEntry {
    slug: string;
    createdAt: Date;
}

export async function listPublishedPhraseSlugsForSitemap(): Promise<PhraseSitemapEntry[]> {
    return db
        .select({
            slug: phrases.slug,
            createdAt: phrases.createdAt,
        })
        .from(phrases)
        .where(eq(phrases.status, 'published'))
        .orderBy(desc(phrases.createdAt));
}

export interface PhraseLinkSummary {
    slug: string;
    text: string;
    meaning: string;
}

/**
 * Lectura pública sin sesión ni votos (no usa cookies), apta para rutas estáticas como /llms.txt.
 */
export async function listTopPublishedPhraseLinks(limit = 20): Promise<PhraseLinkSummary[]> {
    const totalReactionsSql = sql<number>`
        COALESCE((${phrases.reactionCounts}->>'love')::int, 0) +
        COALESCE((${phrases.reactionCounts}->>'funny')::int, 0) +
        COALESCE((${phrases.reactionCounts}->>'surprised')::int, 0) +
        COALESCE((${phrases.reactionCounts}->>'nostalgia')::int, 0)
    `;

    return db
        .select({
            slug: phrases.slug,
            text: phrases.text,
            meaning: phrases.meaning,
        })
        .from(phrases)
        .where(eq(phrases.status, 'published'))
        .orderBy(desc(totalReactionsSql), desc(phrases.createdAt))
        .limit(limit);
}

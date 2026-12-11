import { count, desc, eq, sql } from 'drizzle-orm';

import { db } from '@/db';
import { comments, phrases, reports, user, votes } from '@/db/schema';

export interface AdminMetrics {
    publishedPhrases: number;
    pendingPhrases: number;
    rejectedPhrases: number;
    totalVotes: number;
    totalComments: number;
    totalUsers: number;
    openReports: number;
}

export interface AdminPendingPhrase {
    id: string;
    slug: string;
    text: string;
    meaning: string;
    example: string | null;
    countries: string[];
    moderationReason: string | null;
    authorId: string | null;
    authorName: string | null;
    createdAt: Date;
}

export interface AdminOpenReport {
    id: string;
    targetType: 'phrase' | 'comment';
    reason: string;
    createdAt: Date;
    reporterName: string | null;
    phraseId: string | null;
    phraseSlug: string | null;
    phraseText: string | null;
    commentId: string | null;
    commentContent: string | null;
}

export interface AdminTopPhrase {
    id: string;
    slug: string;
    text: string;
    saidAtHomeCount: number;
    neverHeardCount: number;
    commentsCount: number;
}

export interface AdminDashboardData {
    metrics: AdminMetrics;
    pendingPhrases: AdminPendingPhrase[];
    openReports: AdminOpenReport[];
    topPhrases: AdminTopPhrase[];
}

export async function getAdminDashboardData(): Promise<AdminDashboardData> {
    const [
        phraseStatusCounts,
        [votesCountRow],
        [commentsCountRow],
        [usersCountRow],
        [openReportsCountRow],
        pendingPhrases,
        openReports,
        topPhrases,
    ] = await Promise.all([
        db
            .select({
                status: phrases.status,
                total: count(),
            })
            .from(phrases)
            .groupBy(phrases.status),
        db.select({ total: count() }).from(votes),
        db.select({ total: count() }).from(comments),
        db.select({ total: count() }).from(user),
        db.select({ total: count() }).from(reports).where(eq(reports.status, 'open')),
        db
            .select({
                id: phrases.id,
                slug: phrases.slug,
                text: phrases.text,
                meaning: phrases.meaning,
                example: phrases.example,
                countries: phrases.countries,
                moderationReason: phrases.moderationReason,
                authorId: phrases.authorId,
                authorName: user.name,
                authorNickname: phrases.authorNickname,
                createdAt: phrases.createdAt,
            })
            .from(phrases)
            .leftJoin(user, eq(phrases.authorId, user.id))
            .where(eq(phrases.status, 'pending'))
            .orderBy(desc(phrases.createdAt))
            .limit(50),
        db
            .select({
                id: reports.id,
                targetType: reports.targetType,
                reason: reports.reason,
                createdAt: reports.createdAt,
                reporterName: user.name,
                phraseId: reports.phraseId,
                phraseSlug: phrases.slug,
                phraseText: phrases.text,
                commentId: reports.commentId,
                commentContent: comments.content,
            })
            .from(reports)
            .leftJoin(user, eq(reports.reporterId, user.id))
            .leftJoin(phrases, eq(reports.phraseId, phrases.id))
            .leftJoin(comments, eq(reports.commentId, comments.id))
            .where(eq(reports.status, 'open'))
            .orderBy(desc(reports.createdAt))
            .limit(50),
        db
            .select({
                id: phrases.id,
                slug: phrases.slug,
                text: phrases.text,
                saidAtHomeCount: phrases.saidAtHomeCount,
                neverHeardCount: phrases.neverHeardCount,
                commentsCount: phrases.commentsCount,
            })
            .from(phrases)
            .where(eq(phrases.status, 'published'))
            .orderBy(
                desc(sql`${phrases.saidAtHomeCount} + ${phrases.commentsCount}`),
                desc(phrases.createdAt),
            )
            .limit(5),
    ]);

    const statusMap = new Map(phraseStatusCounts.map((row) => [row.status, row.total]));

    return {
        metrics: {
            publishedPhrases: statusMap.get('published') ?? 0,
            pendingPhrases: statusMap.get('pending') ?? 0,
            rejectedPhrases: statusMap.get('rejected') ?? 0,
            totalVotes: votesCountRow?.total ?? 0,
            totalComments: commentsCountRow?.total ?? 0,
            totalUsers: usersCountRow?.total ?? 0,
            openReports: openReportsCountRow?.total ?? 0,
        },
        pendingPhrases: pendingPhrases.map(({ authorNickname, ...phrase }) => ({
            ...phrase,
            authorName: phrase.authorName ?? authorNickname ?? null,
        })),
        openReports,
        topPhrases,
    };
}

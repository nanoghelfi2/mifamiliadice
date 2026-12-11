import {
    pgTable,
    pgEnum,
    text,
    timestamp,
    boolean,
    integer,
    uuid,
    index,
    uniqueIndex,
} from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

// ==========================================
// ENUMS
// ==========================================

export const phraseStatusEnum = pgEnum('phrase_status', ['published', 'pending', 'rejected']);

export const voteTypeEnum = pgEnum('vote_type', [
    'said_at_home', // "En mi casa se dice"
    'never_heard', // "Nunca la escuché"
]);

export const reportTargetTypeEnum = pgEnum('report_target_type', ['phrase', 'comment']);

export const reportStatusEnum = pgEnum('report_status', ['open', 'resolved', 'dismissed']);

// ==========================================
// BETTER AUTH TABLES
// ==========================================

export const user = pgTable('user', {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email').notNull().unique(),
    emailVerified: boolean('email_verified').notNull().default(false),
    image: text('image'),
    role: text('role').notNull().default('user'), // "user" | "admin"
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const session = pgTable('session', {
    id: text('id').primaryKey(),
    expiresAt: timestamp('expires_at').notNull(),
    token: text('token').notNull().unique(),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
        .notNull()
        .references(() => user.id, { onDelete: 'cascade' }),
});

export const account = pgTable('account', {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
        .notNull()
        .references(() => user.id, { onDelete: 'cascade' }),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at'),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at'),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at').notNull().defaultNow(),
    updatedAt: timestamp('updated_at').notNull().defaultNow(),
});

export const verification = pgTable('verification', {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
});

// ==========================================
// APP TABLES: MI FAMILIA DICE...
// ==========================================

export const phrases = pgTable(
    'phrases',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        slug: text('slug').notNull().unique(),
        text: text('text').notNull(),
        normalizedText: text('normalized_text').notNull(), // Para búsqueda rápida y evitar duplicados
        meaning: text('meaning').notNull(),
        example: text('example'),

        // Ej: ["AR", "UY"] y ["abuela", "papa"]
        countries: text('countries').array().notNull().default([]),
        familyTags: text('family_tags').array().notNull().default([]),

        // Moderación
        status: phraseStatusEnum('status').notNull().default('published'),
        moderationReason: text('moderation_reason'),

        // Contadores desnormalizados para ordenar rápido en el feed sin hacer COUNT(*) pesado
        saidAtHomeCount: integer('said_at_home_count').notNull().default(0),
        neverHeardCount: integer('never_heard_count').notNull().default(0),
        commentsCount: integer('comments_count').notNull().default(0),

        authorId: text('author_id').references(() => user.id, {
            onDelete: 'set null',
        }),
        authorNickname: text('author_nickname'),

        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow(),
    },
    (table) => [
        index('phrases_status_created_idx').on(table.status, table.createdAt),
        index('phrases_normalized_text_idx').on(table.normalizedText),
        index('phrases_author_idx').on(table.authorId),
    ],
);

export const votes = pgTable(
    'votes',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        phraseId: uuid('phrase_id')
            .notNull()
            .references(() => phrases.id, { onDelete: 'cascade' }),
        // Puede votar un usuario logueado (userId) o un visitante anónimo (voterHash / cookie)
        userId: text('user_id').references(() => user.id, { onDelete: 'cascade' }),
        voterHash: text('voter_hash'),
        type: voteTypeEnum('type').notNull(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('votes_phrase_user_unique').on(table.phraseId, table.userId),
        uniqueIndex('votes_phrase_hash_unique').on(table.phraseId, table.voterHash),
        index('votes_phrase_idx').on(table.phraseId),
    ],
);

export const comments = pgTable(
    'comments',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        phraseId: uuid('phrase_id')
            .notNull()
            .references(() => phrases.id, { onDelete: 'cascade' }),
        authorId: text('author_id').references(() => user.id, { onDelete: 'set null' }),
        authorNickname: text('author_nickname'),
        content: text('content').notNull(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        updatedAt: timestamp('updated_at').notNull().defaultNow(),
    },
    (table) => [index('comments_phrase_created_idx').on(table.phraseId, table.createdAt)],
);

export const phraseCountryContributions = pgTable(
    'phrase_country_contributions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        phraseId: uuid('phrase_id')
            .notNull()
            .references(() => phrases.id, { onDelete: 'cascade' }),
        userId: text('user_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
        country: text('country').notNull(),
        createdAt: timestamp('created_at').notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('phrase_country_user_unique').on(table.phraseId, table.userId),
        index('phrase_country_contributions_phrase_idx').on(table.phraseId),
    ],
);

export const reports = pgTable(
    'reports',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        targetType: reportTargetTypeEnum('target_type').notNull(),
        phraseId: uuid('phrase_id').references(() => phrases.id, { onDelete: 'cascade' }),
        commentId: uuid('comment_id').references(() => comments.id, { onDelete: 'cascade' }),
        reporterId: text('reporter_id')
            .notNull()
            .references(() => user.id, { onDelete: 'cascade' }),
        reason: text('reason').notNull(),
        status: reportStatusEnum('status').notNull().default('open'),
        createdAt: timestamp('created_at').notNull().defaultNow(),
        resolvedAt: timestamp('resolved_at'),
    },
    (table) => [
        index('reports_status_created_idx').on(table.status, table.createdAt),
        index('reports_phrase_idx').on(table.phraseId),
        index('reports_comment_idx').on(table.commentId),
    ],
);

// ==========================================
// RELATIONS (para usar db.query.*)
// ==========================================

export const userRelations = relations(user, ({ many }) => ({
    phrases: many(phrases),
    comments: many(comments),
    votes: many(votes),
    countryContributions: many(phraseCountryContributions),
}));

export const phrasesRelations = relations(phrases, ({ one, many }) => ({
    author: one(user, {
        fields: [phrases.authorId],
        references: [user.id],
    }),
    votes: many(votes),
    comments: many(comments),
    countryContributions: many(phraseCountryContributions),
}));

export const votesRelations = relations(votes, ({ one }) => ({
    phrase: one(phrases, {
        fields: [votes.phraseId],
        references: [phrases.id],
    }),
    user: one(user, {
        fields: [votes.userId],
        references: [user.id],
    }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
    phrase: one(phrases, {
        fields: [comments.phraseId],
        references: [phrases.id],
    }),
    author: one(user, {
        fields: [comments.authorId],
        references: [user.id],
    }),
}));

export const phraseCountryContributionsRelations = relations(
    phraseCountryContributions,
    ({ one }) => ({
        phrase: one(phrases, {
            fields: [phraseCountryContributions.phraseId],
            references: [phrases.id],
        }),
        user: one(user, {
            fields: [phraseCountryContributions.userId],
            references: [user.id],
        }),
    }),
);

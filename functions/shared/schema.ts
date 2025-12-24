// Recharge table for storing recharge transactions

import {
  pgTable,
  text,
  varchar,
  timestamp,
  jsonb,
  index,
  // serial,
  integer,
  boolean,
  decimal,
  uuid,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().notNull(),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  phoneNumber: varchar("phone_number"),
  upiId: varchar("upi_id", { length: 255 }),
  profileImageUrl: varchar("profile_image_url"),
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  autoPayEnabled: boolean("auto_pay_enabled").default(false),
  defaultPaymentMethod: varchar("default_payment_method"),
  // Settings fields
  paymentReminders: boolean("payment_reminders").default(true),
  tribeInvitations: boolean("tribe_invitations").default(true),
  newContentAlerts: boolean("new_content_alerts").default(false),
  profileVisibility: varchar("profile_visibility").default("tribe-members"),
  activitySharing: boolean("activity_sharing").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tribes = pgTable("tribes", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  adminUpiId: varchar("admin_upi_id", { length: 255 }),
  createdBy: varchar("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const tribeMembers = pgTable("tribe_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  tribeId: uuid("tribe_id").notNull().references(() => tribes.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id),
  role: varchar("role", { length: 50 }).notNull().default("member"), // owner, admin, member
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const ottServices = pgTable("ott_services", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  iconClass: varchar("icon_class", { length: 100 }),
  color: varchar("color", { length: 7 }),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull(),
});

export const subscriptions = pgTable("subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  tribeId: uuid("tribe_id").notNull().references(() => tribes.id, { onDelete: "cascade" }),
  ottServiceId: uuid("ott_service_id").notNull().references(() => ottServices.id),
  email: varchar("email", { length: 255 }).notNull(),
  password: text("password").notNull(), // encrypted
  addedBy: varchar("added_by").notNull().references(() => users.id),
  isActive: boolean("is_active").default(true),
  accessRevokedUsers: text("access_revoked_users").array().default([]), // Users who lost access
  renewalDate: timestamp("renewal_date").notNull(),
  autoRenew: boolean("auto_renew").default(true),
  renewalAttempts: integer("renewal_attempts").default(0),
  lastRenewalAttempt: timestamp("last_renewal_attempt"),
  splitMethod: varchar("split_method", { length: 20 }).default("equal"), // equal, custom, percentage
  splitConfiguration: jsonb("split_configuration"), // Stores custom amounts or percentages per user
  createdAt: timestamp("created_at").defaultNow(),
});

// Free streaming content for filmmakers
export const freeStreams = pgTable("free_streams", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  videoUrl: varchar("video_url").notNull(),
  thumbnailUrl: varchar("thumbnail_url"),
  genre: varchar("genre", { length: 100 }),
  duration: integer("duration"), // in minutes
  uploadedBy: varchar("uploaded_by").notNull().references(() => users.id),
  isApproved: boolean("is_approved").default(false),
  viewCount: integer("view_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

// Auto-pay subscriptions for users
export const autoPaySubscriptions = pgTable("auto_pay_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull().references(() => users.id),
  subscriptionId: uuid("subscription_id").notNull().references(() => subscriptions.id),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  isActive: boolean("is_active").default(true),
  nextPaymentDate: timestamp("next_payment_date").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const payments = pgTable("payments", {
  id: uuid("id").primaryKey().defaultRandom(),
  subscriptionId: uuid("subscription_id").notNull().references(() => subscriptions.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  status: varchar("status", { length: 50 }).notNull().default("pending"), // pending, paid, failed
  dueDate: timestamp("due_date").notNull(),
  paidAt: timestamp("paid_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const activities = pgTable("activities", {
  id: uuid("id").primaryKey().defaultRandom(),
  tribeId: uuid("tribe_id").references(() => tribes.id, { onDelete: "cascade" }),
  userId: varchar("user_id").references(() => users.id),
  type: varchar("type", { length: 50 }).notNull(), // payment, member_joined, subscription_added, etc.
  description: text("description").notNull(),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  tribesCreated: many(tribes),
  tribeMembers: many(tribeMembers),
  subscriptionsAdded: many(subscriptions),
  payments: many(payments),
  activities: many(activities),
}));

export const tribesRelations = relations(tribes, ({ one, many }) => ({
  creator: one(users, { fields: [tribes.createdBy], references: [users.id] }),
  members: many(tribeMembers),
  subscriptions: many(subscriptions),
  activities: many(activities),
}));

export const tribeMembersRelations = relations(tribeMembers, ({ one }) => ({
  tribe: one(tribes, { fields: [tribeMembers.tribeId], references: [tribes.id] }),
  user: one(users, { fields: [tribeMembers.userId], references: [users.id] }),
}));

export const ottServicesRelations = relations(ottServices, ({ many }) => ({
  subscriptions: many(subscriptions),
}));

export const subscriptionsRelations = relations(subscriptions, ({ one, many }) => ({
  tribe: one(tribes, { fields: [subscriptions.tribeId], references: [tribes.id] }),
  ottService: one(ottServices, { fields: [subscriptions.ottServiceId], references: [ottServices.id] }),
  addedBy: one(users, { fields: [subscriptions.addedBy], references: [users.id] }),
  payments: many(payments),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  subscription: one(subscriptions, { fields: [payments.subscriptionId], references: [subscriptions.id] }),
  user: one(users, { fields: [payments.userId], references: [users.id] }),
}));

export const activitiesRelations = relations(activities, ({ one }) => ({
  tribe: one(tribes, { fields: [activities.tribeId], references: [tribes.id] }),
  user: one(users, { fields: [activities.userId], references: [users.id] }),
}));

// Chat/Discussion features for tribes
export const tribeChats = pgTable("tribe_chats", {
  id: uuid("id").primaryKey().defaultRandom(),
  tribeId: uuid("tribe_id").notNull().references(() => tribes.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  messageType: varchar("message_type").default("text"), // 'text', 'recommendation', 'poll'
  replyToId: uuid("reply_to_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const recharges = pgTable("recharges", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull().references(() => users.id),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  account: varchar("account").notNull(),
  number: varchar("number").notNull(),
  othervalue: varchar("othervalue").notNull(),
  operator: varchar("operator").notNull(),
  usertx: varchar("usertx").notNull(),
  paymentId: varchar("payment_id"),
  ApiTransID: varchar("api_trans_id"),
  status: varchar("status", { length: 50 }),
  mode: varchar("mode", { length: 50 }),
  date: timestamp("date").defaultNow(),
});

export const insertRechargeSchema = createInsertSchema(recharges).omit({
  id: true,
  date: true,
});

export type InsertRecharge = z.infer<typeof insertRechargeSchema>;
export type Recharge = typeof recharges.$inferSelect;

// Content Discovery - Upcoming releases across platforms
export const upcomingContent = pgTable("upcoming_content", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  releaseDate: timestamp("release_date").notNull(),
  platform: varchar("platform").notNull(), // Netflix, Prime, Disney+, etc.
  genre: varchar("genre"),
  contentType: varchar("content_type").notNull(), // 'movie', 'series', 'season'
  posterUrl: varchar("poster_url"),
  trailerUrl: varchar("trailer_url"),
  rating: varchar("rating"), // PG, R, etc.
  isHighlighted: boolean("is_highlighted").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

// Show recommendations within tribes
export const recommendations = pgTable("recommendations", {
  id: uuid("id").primaryKey().defaultRandom(),
  tribeId: uuid("tribe_id").notNull().references(() => tribes.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  contentTitle: varchar("content_title").notNull(),
  platform: varchar("platform").notNull(),
  reason: text("reason"), // Why they recommend it
  rating: integer("rating"), // 1-5 stars
  createdAt: timestamp("created_at").defaultNow(),
});

export const tribeChatsRelations = relations(tribeChats, ({ one }) => ({
  tribe: one(tribes, { fields: [tribeChats.tribeId], references: [tribes.id] }),
  user: one(users, { fields: [tribeChats.userId], references: [users.id] }),
  replyTo: one(tribeChats, { fields: [tribeChats.replyToId], references: [tribeChats.id] }),
}));

export const recommendationsRelations = relations(recommendations, ({ one }) => ({
  tribe: one(tribes, { fields: [recommendations.tribeId], references: [tribes.id] }),
  user: one(users, { fields: [recommendations.userId], references: [users.id] }),
}));



// Referral system
export const referrals = pgTable("referrals", {
  id: uuid("id").primaryKey().defaultRandom(),
  referrerId: varchar("referrer_id").notNull().references(() => users.id),
  referredUserId: varchar("referred_user_id").references(() => users.id),
  referralCode: varchar("referral_code", { length: 20 }).notNull().unique(),
  status: varchar("status", { length: 20 }).notNull().default("pending"), // pending, completed, expired
  rewardAmount: decimal("reward_amount", { precision: 10, scale: 2 }).default("0"),
  isRewardClaimed: boolean("is_reward_claimed").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  completedAt: timestamp("completed_at"),
});

// Subscription plan tiers
export const subscriptionPlans = pgTable("subscription_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 100 }).notNull(),
  description: text("description"),
  monthlyPrice: decimal("monthly_price", { precision: 10, scale: 2 }).notNull(),
  maxTribes: integer("max_tribes").notNull(),
  maxMembersPerTribe: integer("max_members_per_tribe").notNull(),
  features: text("features").array().default([]),
  isPopular: boolean("is_popular").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User subscription to platform plans
export const userSubscriptions = pgTable("user_subscriptions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: varchar("user_id").notNull().references(() => users.id),
  planId: uuid("plan_id").notNull().references(() => subscriptionPlans.id),
  status: varchar("status", { length: 20 }).notNull().default("active"), // active, cancelled, expired
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  autoRenew: boolean("auto_renew").default(true),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Admin dashboard analytics
export const platformAnalytics = pgTable("platform_analytics", {
  id: uuid("id").primaryKey().defaultRandom(),
  totalUsers: integer("total_users").default(0),
  activeUsers: integer("active_users").default(0),
  totalTribes: integer("total_tribes").default(0),
  totalSubscriptions: integer("total_subscriptions").default(0),
  monthlyRevenue: decimal("monthly_revenue", { precision: 10, scale: 2 }).default("0"),
  date: timestamp("date").defaultNow(),
});

// Tribe invitations
export const tribeInvitations = pgTable("tribe_invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  tribeId: varchar("tribe_id").notNull().references(() => tribes.id),
  invitedEmail: varchar("invited_email").notNull(),
  invitedBy: varchar("invited_by").notNull().references(() => users.id),
  token: varchar("token").notNull().unique(),
  status: varchar("status").default("pending"), // pending, accepted, declined, expired
  expiresAt: timestamp("expires_at").notNull(),
  acceptedUserId: varchar("accepted_user_id").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const referralsRelations = relations(referrals, ({ one }) => ({
  referrer: one(users, { fields: [referrals.referrerId], references: [users.id] }),
  referredUser: one(users, { fields: [referrals.referredUserId], references: [users.id] }),
}));

export const subscriptionPlansRelations = relations(subscriptionPlans, ({ many }) => ({
  userSubscriptions: many(userSubscriptions),
}));

export const userSubscriptionsRelations = relations(userSubscriptions, ({ one }) => ({
  user: one(users, { fields: [userSubscriptions.userId], references: [users.id] }),
  plan: one(subscriptionPlans, { fields: [userSubscriptions.planId], references: [subscriptionPlans.id] }),
}));

// Insert schemas
export const insertTribeSchema = createInsertSchema(tribes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertTribeMemberSchema = createInsertSchema(tribeMembers).omit({
  id: true,
  joinedAt: true,
});

export const insertOttServiceSchema = createInsertSchema(ottServices).omit({
  id: true,
});



export const insertSubscriptionSchema = createInsertSchema(subscriptions)
  .omit({
    id: true,
    createdAt: true,
  })
  .refine(
    (data) => typeof data.tribeId === "string" && data.tribeId.length > 0,
    { message: "tribeId must be a non-empty string", path: ["tribeId"] }
  )
  .refine(
    (data) => typeof data.ottServiceId === "string" && data.ottServiceId.length > 0,
    { message: "ottServiceId must be a non-empty string", path: ["ottServiceId"] }
  );

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
  paidAt: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  createdAt: true,
});

export const insertFreeStreamSchema = createInsertSchema(freeStreams).omit({
  id: true,
  createdAt: true,
  viewCount: true,
  isApproved: true,
});

export const insertAutoPaySubscriptionSchema = createInsertSchema(autoPaySubscriptions).omit({
  id: true,
  createdAt: true,
});

export const insertTribeChatSchema = createInsertSchema(tribeChats).omit({
  id: true,
  createdAt: true,
});

export const insertUpcomingContentSchema = createInsertSchema(upcomingContent).omit({
  id: true,
  createdAt: true,
});

export const insertRecommendationSchema = createInsertSchema(recommendations).omit({
  id: true,
  createdAt: true,
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export const insertSubscriptionPlanSchema = createInsertSchema(subscriptionPlans).omit({
  id: true,
  createdAt: true,
});

export const insertUserSubscriptionSchema = createInsertSchema(userSubscriptions).omit({
  id: true,
  createdAt: true,
});

export const insertPlatformAnalyticsSchema = createInsertSchema(platformAnalytics).omit({
  id: true,
  date: true,
});

export const insertTribeInvitationSchema = createInsertSchema(tribeInvitations).omit({
  id: true,
  createdAt: true,
});

// Recharge plans table
export const rechargePlans = pgTable("recharge_plans", {
  id: uuid("id").primaryKey().defaultRandom(),
  othervalue: varchar("othervalue", { length: 255 }).notNull(),
  amount: decimal("amount", { precision: 10, scale: 2 }).notNull(),
  operator_code: varchar("operator_code", { length: 100 }).notNull(),
  logo: varchar("logo", { length: 255 }).notNull(),
  service_plan: varchar("service_plan", { length: 255 }).notNull(),
  duration: varchar("duration", { length: 100 }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertRechargePlanSchema = createInsertSchema(rechargePlans).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertRechargePlan = z.infer<typeof insertRechargePlanSchema>;
export type RechargePlan = typeof rechargePlans.$inferSelect;

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertTribe = z.infer<typeof insertTribeSchema>;
export type Tribe = typeof tribes.$inferSelect;
export type InsertTribeMember = z.infer<typeof insertTribeMemberSchema>;
export type TribeMember = typeof tribeMembers.$inferSelect;
export type InsertOttService = z.infer<typeof insertOttServiceSchema>;
export type OttService = typeof ottServices.$inferSelect;
export type InsertSubscription = z.infer<typeof insertSubscriptionSchema>;
export type Subscription = typeof subscriptions.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;
export type Payment = typeof payments.$inferSelect;
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;
export type InsertFreeStream = z.infer<typeof insertFreeStreamSchema>;
export type FreeStream = typeof freeStreams.$inferSelect;
export type InsertAutoPaySubscription = z.infer<typeof insertAutoPaySubscriptionSchema>;
export type AutoPaySubscription = typeof autoPaySubscriptions.$inferSelect;
export type InsertTribeChat = z.infer<typeof insertTribeChatSchema>;
export type TribeChat = typeof tribeChats.$inferSelect;
export type InsertUpcomingContent = z.infer<typeof insertUpcomingContentSchema>;
export type UpcomingContent = typeof upcomingContent.$inferSelect;
export type InsertRecommendation = z.infer<typeof insertRecommendationSchema>;
export type Recommendation = typeof recommendations.$inferSelect;

export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Referral = typeof referrals.$inferSelect;

export type InsertSubscriptionPlan = z.infer<typeof insertSubscriptionPlanSchema>;
export type SubscriptionPlan = typeof subscriptionPlans.$inferSelect;

export type InsertUserSubscription = z.infer<typeof insertUserSubscriptionSchema>;
export type UserSubscription = typeof userSubscriptions.$inferSelect;

export type InsertPlatformAnalytics = z.infer<typeof insertPlatformAnalyticsSchema>;
export type PlatformAnalytics = typeof platformAnalytics.$inferSelect;

export type InsertTribeInvitation = z.infer<typeof insertTribeInvitationSchema>;
export type TribeInvitation = typeof tribeInvitations.$inferSelect;

// Extended types for API responses
export type TribeWithMembers = Tribe & {
  members: (TribeMember & { user: User })[];
  subscriptions: (Subscription & { ottService: OttService })[];
  _count: {
    members: number;
    subscriptions: number;
  };
};

export type SubscriptionWithDetails = Subscription & {
  ottService: OttService;
  tribe: Tribe;
  payments: Payment[];
};

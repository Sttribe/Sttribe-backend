// import {
//   users,
//   tribes,
//   tribeMembers,
//   ottServices,
//   subscriptions,
//   payments,
//   activities,
//   freeStreams,
//   autoPaySubscriptions,
//   tribeChats,
//   upcomingContent,
//   recommendations,
//   referrals,
//   subscriptionPlans,
//   userSubscriptions,
//   platformAnalytics,
//   tribeInvitations,
//   type User,
//   type UpsertUser,
//   type InsertTribe,
//   type Tribe,
//   type TribeWithMembers,
//   type InsertTribeMember,
//   type TribeMember,
//   type InsertOttService,
//   type OttService,
//   type InsertSubscription,
//   type Subscription,
//   type SubscriptionWithDetails,
//   type InsertPayment,
//   type Payment,
//   type InsertActivity,
//   type Activity,
//   type FreeStream,
//   type InsertFreeStream,
//   type AutoPaySubscription,
//   type InsertAutoPaySubscription,
//   type TribeChat,
//   type InsertTribeChat,
//   type UpcomingContent,
//   type InsertUpcomingContent,
//   type Recommendation,
//   type InsertRecommendation,
//   type Referral,
//   type InsertReferral,
//   type SubscriptionPlan,
//   type InsertSubscriptionPlan,
//   type UserSubscription,
//   type InsertUserSubscription,
//   type PlatformAnalytics,
//   type InsertPlatformAnalytics,
//   type TribeInvitation,
//   type InsertTribeInvitation,
// } from "@shared/schema";
// import { db } from "./db";
// import { eq, and, desc, sql, gte, lt } from "drizzle-orm";
// import { SimpleFirestoreStorage } from "./simpleFirestoreStorage";

// export interface IStorage {
//   // User operations (required for Replit Auth)
//   getUser(id: string): Promise<User | undefined>;
//   getUserByEmail(email: string): Promise<User | undefined>;
//   upsertUser(user: UpsertUser): Promise<User>;
//   updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;

//   // Tribe operations
//   createTribe(tribe: InsertTribe): Promise<Tribe>;
//   getUserTribes(userId: string): Promise<TribeWithMembers[]>;
//   getTribe(tribeId: string): Promise<TribeWithMembers | undefined>;
//   addTribeMember(member: InsertTribeMember): Promise<TribeMember>;
//   removeTribeMember(tribeId: string, userId: string): Promise<void>;
//   updateMemberRole(tribeId: string, userId: string, role: string): Promise<void>;

//   // OTT Service operations
//   getOttServices(): Promise<OttService[]>;
//   createOttService(service: InsertOttService): Promise<OttService>;
//   clearOttServices(): Promise<void>;

//   // Subscription operations
//   createSubscription(subscription: InsertSubscription): Promise<Subscription>;
//   getUserSubscriptions(userId: string): Promise<SubscriptionWithDetails[]>;
//   getSubscription(subscriptionId: string): Promise<SubscriptionWithDetails | undefined>;
//   updateSubscriptionStatus(subscriptionId: string, isActive: boolean): Promise<void>;

//   // Payment operations
//   createPayment(payment: InsertPayment): Promise<Payment>;
//   getUserPayments(userId: string): Promise<Payment[]>;
//   getUpcomingPayments(userId: string): Promise<(Payment & { subscription: SubscriptionWithDetails })[]>;
//   updatePaymentStatus(paymentId: string, status: string, stripePaymentIntentId?: string): Promise<void>;

//   // Activity operations
//   createActivity(activity: InsertActivity): Promise<Activity>;
//   getUserActivities(userId: string): Promise<Activity[]>;
//   getTribeActivities(tribeId: string): Promise<Activity[]>;

//   // Dashboard stats
//   getUserStats(userId: string): Promise<{
//     monthlySavings: number;
//     activeTribes: number;
//     totalSubscriptions: number;
//     monthlySpend: number;
//   }>;

//   // Referral system operations
//   createReferral(referral: InsertReferral): Promise<Referral>;
//   getReferralByCode(code: string): Promise<Referral | undefined>;
//   getUserReferrals(userId: string): Promise<Referral[]>;
//   updateReferralStatus(referralId: string, status: string, completedAt?: Date): Promise<void>;

//   // Subscription plan operations
//   getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
//   createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;
//   getUserSubscription(userId: string): Promise<UserSubscription | undefined>;

//   // Admin dashboard operations
//   getPlatformAnalytics(): Promise<PlatformAnalytics[]>;
//   updatePlatformAnalytics(analytics: InsertPlatformAnalytics): Promise<void>;
  
//   // Subscription renewal management
//   getExpiringSubscriptions(): Promise<SubscriptionWithDetails[]>;
//   updateSubscriptionRenewal(subscriptionId: string, renewalDate: Date, attempts: number): Promise<void>;

//   // Invitation system operations
//   createTribeInvitation(invitation: InsertTribeInvitation): Promise<TribeInvitation>;
//   getTribeInvitation(token: string): Promise<TribeInvitation | undefined>;
//   updateInvitationStatus(invitationId: string, status: string, acceptedUserId?: string): Promise<void>;
//   getPendingInvitations(email: string): Promise<TribeInvitation[]>;
//   getUserInvitations(userId: string): Promise<TribeInvitation[]>;

//   // Settings operations
//   updateUserSettings(userId: string, settings: any): Promise<void>;
//   deleteUserAccount(userId: string): Promise<void>;
// }

// export class DatabaseStorage implements IStorage {
//   // User operations
//   async getUser(id: string): Promise<User | undefined> {
//     const [user] = await db.select().from(users).where(eq(users.id, id));
//     return user;
//   }

//   async upsertUser(userData: UpsertUser): Promise<User> {
//     try {
//       const [user] = await db
//         .insert(users)
//         .values(userData)
//         .onConflictDoUpdate({
//           target: users.id,
//           set: {
//             firstName: userData.firstName,
//             lastName: userData.lastName,
//             profileImageUrl: userData.profileImageUrl,
//             updatedAt: new Date(),
//           },
//         })
//         .returning();
//       return user;
//     } catch (error: any) {
//       if (error.code === '23505' && error.constraint === 'users_email_key') {
//         // Handle email conflict by updating existing user by email
//         const [existingUser] = await db.select().from(users).where(eq(users.email, userData.email!));
//         if (existingUser && existingUser.id !== userData.id) {
//           // Update the existing user with the new ID and data
//           const [updatedUser] = await db
//             .update(users)
//             .set({
//               id: userData.id,
//               firstName: userData.firstName,
//               lastName: userData.lastName,
//               profileImageUrl: userData.profileImageUrl,
//               updatedAt: new Date(),
//             })
//             .where(eq(users.email, userData.email!))
//             .returning();
//           return updatedUser;
//         }
//       }
//       throw error;
//     }
//   }

//   async getUserByEmail(email: string): Promise<User | undefined> {
//     const [user] = await db.select().from(users).where(eq(users.email, email));
//     return user || undefined;
//   }

//   async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
//     const [user] = await db
//       .update(users)
//       .set({
//         stripeCustomerId: customerId,
//         stripeSubscriptionId: subscriptionId,
//         updatedAt: new Date(),
//       })
//       .where(eq(users.id, userId))
//       .returning();
//     return user;
//   }

//   // Tribe operations
//   async createTribe(tribeData: InsertTribe): Promise<Tribe> {
//     const [tribe] = await db.insert(tribes).values(tribeData).returning();
    
//     // Add creator as owner
//     await db.insert(tribeMembers).values({
//       tribeId: tribe.id,
//       userId: tribeData.createdBy,
//       role: "owner",
//     });

//     return tribe;
//   }

//   async getUserTribes(userId: string): Promise<TribeWithMembers[]> {
//     const userTribes = await db
//       .select({
//         tribe: tribes,
//         member: tribeMembers,
//       })
//       .from(tribeMembers)
//       .innerJoin(tribes, eq(tribeMembers.tribeId, tribes.id))
//       .where(eq(tribeMembers.userId, userId));

//     const tribesWithDetails = await Promise.all(
//       userTribes.map(async ({ tribe }) => {
//         const members = await db
//           .select({
//             tribeMember: tribeMembers,
//             user: users,
//           })
//           .from(tribeMembers)
//           .innerJoin(users, eq(tribeMembers.userId, users.id))
//           .where(eq(tribeMembers.tribeId, tribe.id));

//         const subs = await db
//           .select({
//             subscription: subscriptions,
//             ottService: ottServices,
//           })
//           .from(subscriptions)
//           .innerJoin(ottServices, eq(subscriptions.ottServiceId, ottServices.id))
//           .where(and(eq(subscriptions.tribeId, tribe.id), eq(subscriptions.isActive, true)));

//         return {
//           ...tribe,
//           members: members.map(({ tribeMember, user }) => ({
//             ...tribeMember,
//             user,
//           })),
//           subscriptions: subs.map(({ subscription, ottService }) => ({
//             ...subscription,
//             ottService,
//           })),
//           _count: {
//             members: members.length,
//             subscriptions: subs.length,
//           },
//         };
//       })
//     );

//     return tribesWithDetails;
//   }

//   async getTribe(tribeId: string): Promise<TribeWithMembers | undefined> {
//     const [tribe] = await db.select().from(tribes).where(eq(tribes.id, tribeId));
//     if (!tribe) return undefined;

//     const members = await db
//       .select({
//         tribeMember: tribeMembers,
//         user: users,
//       })
//       .from(tribeMembers)
//       .innerJoin(users, eq(tribeMembers.userId, users.id))
//       .where(eq(tribeMembers.tribeId, tribeId));

//     const subs = await db
//       .select({
//         subscription: subscriptions,
//         ottService: ottServices,
//       })
//       .from(subscriptions)
//       .innerJoin(ottServices, eq(subscriptions.ottServiceId, ottServices.id))
//       .where(and(eq(subscriptions.tribeId, tribeId), eq(subscriptions.isActive, true)));

//     return {
//       ...tribe,
//       members: members.map(({ tribeMember, user }) => ({
//         ...tribeMember,
//         user,
//       })),
//       subscriptions: subs.map(({ subscription, ottService }) => ({
//         ...subscription,
//         ottService,
//       })),
//       _count: {
//         members: members.length,
//         subscriptions: subs.length,
//       },
//     };
//   }

//   async addTribeMember(member: InsertTribeMember): Promise<TribeMember> {
//     const [tribeMember] = await db.insert(tribeMembers).values(member).returning();
//     return tribeMember;
//   }

//   async removeTribeMember(tribeId: string, userId: string): Promise<void> {
//     await db
//       .delete(tribeMembers)
//       .where(and(eq(tribeMembers.tribeId, tribeId), eq(tribeMembers.userId, userId)));
//   }

//   async updateMemberRole(tribeId: string, userId: string, role: string): Promise<void> {
//     await db
//       .update(tribeMembers)
//       .set({ role })
//       .where(and(eq(tribeMembers.tribeId, tribeId), eq(tribeMembers.userId, userId)));
//   }

//   // OTT Service operations
//   async getOttServices(): Promise<OttService[]> {
//     return await db.select().from(ottServices);
//   }

//   async createOttService(service: InsertOttService): Promise<OttService> {
//     const [ottService] = await db.insert(ottServices).values(service).returning();
//     return ottService;
//   }

//   async clearOttServices(): Promise<void> {
//     await db.delete(ottServices);
//   }

//   // Subscription operations
//   async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
//     const [sub] = await db.insert(subscriptions).values(subscription).returning();
//     return sub;
//   }

//   async getUserSubscriptions(userId: string): Promise<SubscriptionWithDetails[]> {
//     const userTribes = await db
//       .select({ tribeId: tribeMembers.tribeId })
//       .from(tribeMembers)
//       .where(eq(tribeMembers.userId, userId));

//     const tribeIds = userTribes.map(t => t.tribeId);
//     if (tribeIds.length === 0) return [];

//     // Use separate queries for each tribe to avoid array issues
//     const allSubs = [];
//     for (const tribeId of tribeIds) {
//       const subs = await db
//         .select({
//           subscription: subscriptions,
//           ottService: ottServices,
//           tribe: tribes,
//         })
//         .from(subscriptions)
//         .innerJoin(ottServices, eq(subscriptions.ottServiceId, ottServices.id))
//         .innerJoin(tribes, eq(subscriptions.tribeId, tribes.id))
//         .where(and(
//           eq(subscriptions.isActive, true),
//           eq(subscriptions.tribeId, tribeId)
//         ));
//       allSubs.push(...subs);
//     }

//     return Promise.all(
//       allSubs.map(async ({ subscription, ottService, tribe }) => {
//         const paymentsForUser = await db
//           .select()
//           .from(payments)
//           .where(and(
//             eq(payments.subscriptionId, subscription.id),
//             eq(payments.userId, userId)
//           ));

//         return {
//           ...subscription,
//           ottService,
//           tribe,
//           payments: paymentsForUser,
//         };
//       })
//     );
//   }

//   async getSubscription(subscriptionId: string): Promise<SubscriptionWithDetails | undefined> {
//     const [result] = await db
//       .select({
//         subscription: subscriptions,
//         ottService: ottServices,
//         tribe: tribes,
//       })
//       .from(subscriptions)
//       .innerJoin(ottServices, eq(subscriptions.ottServiceId, ottServices.id))
//       .innerJoin(tribes, eq(subscriptions.tribeId, tribes.id))
//       .where(eq(subscriptions.id, subscriptionId));

//     if (!result) return undefined;

//     const paymentsForSub = await db
//       .select()
//       .from(payments)
//       .where(eq(payments.subscriptionId, subscriptionId));

//     return {
//       ...result.subscription,
//       ottService: result.ottService,
//       tribe: result.tribe,
//       payments: paymentsForSub,
//     };
//   }

//   async updateSubscriptionStatus(subscriptionId: string, isActive: boolean): Promise<void> {
//     await db
//       .update(subscriptions)
//       .set({ isActive })
//       .where(eq(subscriptions.id, subscriptionId));
//   }

//   // Payment operations
//   async createPayment(payment: InsertPayment): Promise<Payment> {
//     const [pay] = await db.insert(payments).values(payment).returning();
//     return pay;
//   }

//   async getUserPayments(userId: string): Promise<Payment[]> {
//     return await db
//       .select()
//       .from(payments)
//       .where(eq(payments.userId, userId))
//       .orderBy(desc(payments.createdAt));
//   }

//   async getUpcomingPayments(userId: string): Promise<(Payment & { subscription: SubscriptionWithDetails })[]> {
//     const upcomingPayments = await db
//       .select({
//         payment: payments,
//         subscription: subscriptions,
//         ottService: ottServices,
//         tribe: tribes,
//       })
//       .from(payments)
//       .innerJoin(subscriptions, eq(payments.subscriptionId, subscriptions.id))
//       .innerJoin(ottServices, eq(subscriptions.ottServiceId, ottServices.id))
//       .innerJoin(tribes, eq(subscriptions.tribeId, tribes.id))
//       .where(and(
//         eq(payments.userId, userId),
//         eq(payments.status, "pending")
//       ))
//       .orderBy(payments.dueDate);

//     return upcomingPayments.map(({ payment, subscription, ottService, tribe }) => ({
//       ...payment,
//       subscription: {
//         ...subscription,
//         ottService,
//         tribe,
//         payments: [], // Not needed for this query
//       },
//     }));
//   }

//   async updatePaymentStatus(paymentId: string, status: string, stripePaymentIntentId?: string): Promise<void> {
//     const updateData: any = { status };
//     if (status === "paid") {
//       updateData.paidAt = new Date();
//     }
//     if (stripePaymentIntentId) {
//       updateData.stripePaymentIntentId = stripePaymentIntentId;
//     }

//     await db
//       .update(payments)
//       .set(updateData)
//       .where(eq(payments.id, paymentId));
//   }

//   // Activity operations
//   async createActivity(activity: InsertActivity): Promise<Activity> {
//     const [act] = await db.insert(activities).values(activity).returning();
//     return act;
//   }

//   async getUserActivities(userId: string): Promise<Activity[]> {
//     const userTribes = await db
//       .select({ tribeId: tribeMembers.tribeId })
//       .from(tribeMembers)
//       .where(eq(tribeMembers.userId, userId));

//     const tribeIds = userTribes.map(t => t.tribeId);
//     if (tribeIds.length === 0) return [];

//     // Use separate queries for each tribe to avoid array issues
//     const allActivities = [];
//     for (const tribeId of tribeIds) {
//       const activities_for_tribe = await db
//         .select()
//         .from(activities)
//         .where(eq(activities.tribeId, tribeId))
//         .orderBy(desc(activities.createdAt))
//         .limit(10);
//       allActivities.push(...activities_for_tribe);
//     }

//     return allActivities.slice(0, 10);
//   }

//   async getTribeActivities(tribeId: string): Promise<Activity[]> {
//     return await db
//       .select()
//       .from(activities)
//       .where(eq(activities.tribeId, tribeId))
//       .orderBy(desc(activities.createdAt))
//       .limit(20);
//   }

//   // Dashboard stats
//   async getUserStats(userId: string): Promise<{
//     monthlySavings: number;
//     activeTribes: number;
//     totalSubscriptions: number;
//     monthlySpend: number;
//   }> {
//     // Get user's tribes
//     const userTribes = await this.getUserTribes(userId);
//     const activeTribes = userTribes.length;

//     // Get user's subscriptions
//     const userSubscriptions = await this.getUserSubscriptions(userId);
//     const totalSubscriptions = userSubscriptions.length;

//     // Calculate monthly spend (user's share)
//     let monthlySpend = 0;
//     let totalWithoutSharing = 0;

//     for (const sub of userSubscriptions) {
//       const tribe = await this.getTribe(sub.tribeId);
//       if (tribe) {
//         const memberCount = tribe._count.members;
//         const servicePrice = parseFloat(sub.ottService.monthlyPrice);
//         const userShare = servicePrice / memberCount;
//         monthlySpend += userShare;
//         totalWithoutSharing += servicePrice;
//       }
//     }

//     const monthlySavings = totalWithoutSharing - monthlySpend;

//     return {
//       monthlySavings: Math.round(monthlySavings * 100) / 100,
//       activeTribes,
//       totalSubscriptions,
//       monthlySpend: Math.round(monthlySpend * 100) / 100,
//     };
//   }

//   // Free streaming operations
//   async getFreeStreams(): Promise<FreeStream[]> {
//     return await db.select().from(freeStreams).where(eq(freeStreams.isApproved, true)).orderBy(desc(freeStreams.createdAt));
//   }

//   async createFreeStream(stream: InsertFreeStream): Promise<FreeStream> {
//     const [newStream] = await db.insert(freeStreams).values(stream).returning();
//     return newStream;
//   }

//   async incrementStreamViews(streamId: string): Promise<void> {
//     await db.update(freeStreams).set({ viewCount: sql`${freeStreams.viewCount} + 1` }).where(eq(freeStreams.id, streamId));
//   }

//   // Auto-pay operations
//   async updateUserAutoPay(userId: string, enabled: boolean): Promise<void> {
//     await db.update(users).set({ autoPayEnabled: enabled }).where(eq(users.id, userId));
//   }

//   async getUserAutoPaySubscriptions(userId: string): Promise<AutoPaySubscription[]> {
//     return await db.select().from(autoPaySubscriptions).where(eq(autoPaySubscriptions.userId, userId));
//   }

//   // Enhanced security for opt-out logic
//   async revokeSubscriptionAccess(tribeId: string, userId: string): Promise<void> {
//     const tribeSubscriptions = await db.select().from(subscriptions).where(eq(subscriptions.tribeId, tribeId));
    
//     for (const subscription of tribeSubscriptions) {
//       const currentRevoked = subscription.accessRevokedUsers || [];
//       if (!currentRevoked.includes(userId)) {
//         const updatedRevoked = [...currentRevoked, userId];
//         await db.update(subscriptions)
//           .set({ accessRevokedUsers: updatedRevoked })
//           .where(eq(subscriptions.id, subscription.id));
//       }
//     }
//   }

//   // Chat and social features
//   async getTribeMessages(tribeId: string): Promise<(TribeChat & { user: User })[]> {
//     return await db
//       .select({
//         id: tribeChats.id,
//         tribeId: tribeChats.tribeId,
//         userId: tribeChats.userId,
//         message: tribeChats.message,
//         messageType: tribeChats.messageType,
//         replyToId: tribeChats.replyToId,
//         createdAt: tribeChats.createdAt,
//         user: users,
//       })
//       .from(tribeChats)
//       .innerJoin(users, eq(tribeChats.userId, users.id))
//       .where(eq(tribeChats.tribeId, tribeId))
//       .orderBy(tribeChats.createdAt);
//   }

//   async createTribeMessage(message: InsertTribeChat): Promise<TribeChat> {
//     const [newMessage] = await db.insert(tribeChats).values(message).returning();
//     return newMessage;
//   }

//   async getUpcomingContent(): Promise<UpcomingContent[]> {
//     return await db
//       .select()
//       .from(upcomingContent)
//       .orderBy(desc(upcomingContent.isHighlighted), upcomingContent.releaseDate);
//   }

//   async getUserRecommendations(userId: string): Promise<(Recommendation & { user: User })[]> {
//     const userTribes = await db
//       .select({ tribeId: tribeMembers.tribeId })
//       .from(tribeMembers)
//       .where(eq(tribeMembers.userId, userId));

//     const tribeIds = userTribes.map(t => t.tribeId);
//     if (tribeIds.length === 0) return [];

//     const allRecommendations = [];
//     for (const tribeId of tribeIds) {
//       const recs = await db
//         .select({
//           id: recommendations.id,
//           tribeId: recommendations.tribeId,
//           userId: recommendations.userId,
//           contentTitle: recommendations.contentTitle,
//           platform: recommendations.platform,
//           reason: recommendations.reason,
//           rating: recommendations.rating,
//           createdAt: recommendations.createdAt,
//           user: users,
//         })
//         .from(recommendations)
//         .innerJoin(users, eq(recommendations.userId, users.id))
//         .where(eq(recommendations.tribeId, tribeId))
//         .orderBy(desc(recommendations.createdAt));
//       allRecommendations.push(...recs);
//     }

//     return allRecommendations.slice(0, 10);
//   }

//   async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
//     const [newRec] = await db.insert(recommendations).values(recommendation).returning();
//     return newRec;
//   }

//   // Referral system operations
//   async createReferral(referral: InsertReferral): Promise<Referral> {
//     const [newReferral] = await db
//       .insert(referrals)
//       .values(referral)
//       .returning();
//     return newReferral;
//   }

//   async getReferralByCode(code: string): Promise<Referral | undefined> {
//     const [referral] = await db
//       .select()
//       .from(referrals)
//       .where(eq(referrals.referralCode, code));
//     return referral;
//   }

//   async getUserReferrals(userId: string): Promise<Referral[]> {
//     return await db
//       .select()
//       .from(referrals)
//       .where(eq(referrals.referrerId, userId));
//   }

//   async updateReferralStatus(referralId: string, status: string, completedAt?: Date): Promise<void> {
//     await db
//       .update(referrals)
//       .set({ 
//         status, 
//         completedAt: completedAt || new Date(),
//         ...(status === 'completed' && { rewardAmount: "500" }) // ₹500 reward
//       })
//       .where(eq(referrals.id, referralId));
//   }

//   // Subscription plan operations
//   async getSubscriptionPlans(): Promise<SubscriptionPlan[]> {
//     return await db
//       .select()
//       .from(subscriptionPlans)
//       .where(eq(subscriptionPlans.isActive, true))
//       .orderBy(subscriptionPlans.monthlyPrice);
//   }

//   async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> {
//     const [newPlan] = await db
//       .insert(subscriptionPlans)
//       .values(plan)
//       .returning();
//     return newPlan;
//   }

//   async getUserSubscription(userId: string): Promise<UserSubscription | undefined> {
//     const [subscription] = await db
//       .select()
//       .from(userSubscriptions)
//       .where(and(
//         eq(userSubscriptions.userId, userId),
//         eq(userSubscriptions.status, 'active')
//       ));
//     return subscription;
//   }

//   // Admin dashboard operations
//   async getPlatformAnalytics(): Promise<PlatformAnalytics[]> {
//     return await db
//       .select()
//       .from(platformAnalytics)
//       .orderBy(desc(platformAnalytics.date))
//       .limit(30);
//   }

//   async updatePlatformAnalytics(analytics: InsertPlatformAnalytics): Promise<void> {
//     await db.insert(platformAnalytics).values(analytics);
//   }

//   // Subscription renewal management
//   async getExpiringSubscriptions(): Promise<SubscriptionWithDetails[]> {
//     const expiringDate = new Date();
//     expiringDate.setDate(expiringDate.getDate() + 7); // Next 7 days

//     return await db
//       .select()
//       .from(subscriptions)
//       .leftJoin(ottServices, eq(subscriptions.ottServiceId, ottServices.id))
//       .leftJoin(tribes, eq(subscriptions.tribeId, tribes.id))
//       .where(and(
//         eq(subscriptions.isActive, true),
//         lt(subscriptions.renewalDate, expiringDate)
//       ));
//   }

//   async updateSubscriptionRenewal(subscriptionId: string, renewalDate: Date, attempts: number): Promise<void> {
//     await db
//       .update(subscriptions)
//       .set({
//         renewalDate,
//         renewalAttempts: attempts,
//         lastRenewalAttempt: new Date()
//       })
//       .where(eq(subscriptions.id, subscriptionId));
//   }

//   // Missing methods to implement IStorage interface
//   async updateMemberRole(tribeId: string, userId: string, role: string): Promise<void> {
//     await db
//       .update(tribeMembers)
//       .set({ role })
//       .where(and(eq(tribeMembers.tribeId, tribeId), eq(tribeMembers.userId, userId)));
//   }

//   async createTribeInvitation(invitation: any): Promise<any> {
//     const [newInvitation] = await db
//       .insert(tribeInvitations)
//       .values(invitation)
//       .returning();
//     return newInvitation;
//   }

//   async getTribeInvitation(token: string): Promise<any> {
//     const [invitation] = await db
//       .select()
//       .from(tribeInvitations)
//       .where(eq(tribeInvitations.token, token));
//     return invitation;
//   }

//   async updateInvitationStatus(invitationId: string, status: string, acceptedBy?: string): Promise<void> {
//     await db
//       .update(tribeInvitations)
//       .set({ 
//         status, 
//         acceptedBy,
//         acceptedAt: status === 'accepted' ? new Date() : undefined
//       })
//       .where(eq(tribeInvitations.id, invitationId));
//   }

//   async getPendingInvitations(email: string): Promise<any[]> {
//     return await db
//       .select()
//       .from(tribeInvitations)
//       .where(and(
//         eq(tribeInvitations.invitedEmail, email),
//         eq(tribeInvitations.status, 'pending')
//       ));
//   }

//   async getFreeStreams(): Promise<FreeStream[]> {
//     return await db.select().from(freeStreams);
//   }

//   async createFreeStream(stream: InsertFreeStream): Promise<FreeStream> {
//     const [newStream] = await db
//       .insert(freeStreams)
//       .values(stream)
//       .returning();
//     return newStream;
//   }

//   async incrementStreamViews(streamId: string): Promise<void> {
//     await db
//       .update(freeStreams)
//       .set({ views: sql`${freeStreams.views} + 1` })
//       .where(eq(freeStreams.id, streamId));
//   }

//   async updateUserAutoPay(userId: string, enabled: boolean): Promise<void> {
//     // Update user auto-pay settings
//   }

//   async getUserAutoPaySubscriptions(userId: string): Promise<AutoPaySubscription[]> {
//     return await db
//       .select()
//       .from(autoPaySubscriptions)
//       .where(eq(autoPaySubscriptions.userId, userId));
//   }

//   async revokeSubscriptionAccess(tribeId: string, userId: string): Promise<void> {
//     // Revoke subscription access for user
//   }

//   async getTribeMessages(tribeId: string): Promise<(TribeChat & { user: User })[]> {
//     return await db
//       .select()
//       .from(tribeChats)
//       .leftJoin(users, eq(tribeChats.userId, users.id))
//       .where(eq(tribeChats.tribeId, tribeId))
//       .orderBy(desc(tribeChats.createdAt)) as any;
//   }

//   async createTribeMessage(message: InsertTribeChat): Promise<TribeChat> {
//     const [newMessage] = await db
//       .insert(tribeChats)
//       .values(message)
//       .returning();
//     return newMessage;
//   }

//   async getUpcomingContent(): Promise<UpcomingContent[]> {
//     return await db
//       .select()
//       .from(upcomingContent)
//       .where(gte(upcomingContent.releaseDate, new Date()))
//       .orderBy(upcomingContent.releaseDate);
//   }

//   async getUserRecommendations(userId: string): Promise<(Recommendation & { user: User })[]> {
//     return await db
//       .select()
//       .from(recommendations)
//       .leftJoin(users, eq(recommendations.userId, users.id))
//       .where(eq(recommendations.userId, userId)) as any;
//   }

//   async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> {
//     const [newRecommendation] = await db
//       .insert(recommendations)
//       .values(recommendation)
//       .returning();
//     return newRecommendation;
//   }

//   async updateUserSettings(userId: string, settings: any): Promise<void> {
//     // Implementation for updating user settings
//   }

//   async deleteUserAccount(userId: string): Promise<void> {
//     // Implementation for deleting user account
//   }

// }

// // Use Simple Firebase Firestore storage with working implementations
// export const storage = new SimpleFirestoreStorage();

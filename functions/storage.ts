import {
  // users,
  // tribes,
  // tribeMembers,
  // ottServices,
  // subscriptions,
  // payments,
  // activities,
  // freeStreams,
  // autoPaySubscriptions,
  // tribeChats,
  // upcomingContent,
  // recommendations,
  // referrals,
  // subscriptionPlans,
  // userSubscriptions,
  // platformAnalytics,
  // tribeInvitations,
  type User,
  type UpsertUser,
  type InsertTribe,
  type Tribe,
  type TribeWithMembers,
  type InsertTribeMember,
  type TribeMember,
  type InsertOttService,
  type OttService,
  type InsertSubscription,
  type Subscription,
  type SubscriptionWithDetails,
  type InsertPayment,
  type Payment,
  type InsertActivity,
  type Activity,
  type FreeStream,
  type InsertFreeStream,
  type AutoPaySubscription,
  // type InsertAutoPaySubscription,
  type TribeChat,
  type InsertTribeChat,
  type UpcomingContent,
  // type InsertUpcomingContent,
  type Recommendation,
  type InsertRecommendation,
  type Referral,
  type InsertReferral,
  type SubscriptionPlan,
  type InsertSubscriptionPlan,
  type UserSubscription,
  // type InsertUserSubscription,
  type PlatformAnalytics,
  type InsertPlatformAnalytics,
  type TribeInvitation,
  type InsertTribeInvitation,
} from "./shared/schema";
import { SimpleFirestoreStorage } from "./simpleFirestoreStorage";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  upsertUser(userData: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;

  // Tribe operations
  createTribe(tribe: InsertTribe): Promise<Tribe>;
  getUserTribes(userId: string): Promise<TribeWithMembers[]>;
  getTribe(tribeId: string): Promise<TribeWithMembers | undefined>;
  addTribeMember(member: InsertTribeMember): Promise<TribeMember>;
  removeTribeMember(tribeId: string, userId: string): Promise<void>;
  updateMemberRole(tribeId: string, userId: string, role: string): Promise<void>;

  // OTT service operations
  getOttServices(): Promise<OttService[]>;
  createOttService(service: InsertOttService): Promise<OttService>;
  clearOttServices(): Promise<void>;

  // Subscription operations
  createSubscription(subscription: InsertSubscription): Promise<Subscription>;
  getUserSubscriptions(userId: string): Promise<SubscriptionWithDetails[]>;
  getSubscription(subscriptionId: string): Promise<SubscriptionWithDetails | undefined>;
  updateSubscriptionStatus(subscriptionId: string, isActive: boolean): Promise<void>;
  deleteSubscription(subscriptionId: string): Promise<void>;
  updateTribeSubscriptions(tribeId: string, subscriptions: string[]): Promise<void>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getUserPayments(userId: string): Promise<Payment[]>;
  getUpcomingPayments(userId: string): Promise<(Payment & { subscription: SubscriptionWithDetails })[]>;
  updatePaymentStatus(paymentId: string, status: string, stripePaymentIntentId?: string): Promise<void>;
  deletePayment(paymentId: string): Promise<void>;

  // Activity operations
  createActivity(activity: InsertActivity): Promise<Activity>;
  getUserActivities(userId: string): Promise<Activity[]>;
  getTribeActivities(tribeId: string): Promise<Activity[]>;

  // Statistics
  getUserStats(userId: string): Promise<{
    totalTribes: number;
    totalSubscriptions: number;
    monthlySpend: number;
    totalSavings: number;
  }>;

  // Free streaming
  getFreeStreams(): Promise<FreeStream[]>;
  createFreeStream(stream: InsertFreeStream): Promise<FreeStream>;
  incrementStreamViews(streamId: string): Promise<void>;

  // Auto-pay features
  updateUserAutoPay(userId: string, enabled: boolean): Promise<void>;
  getUserAutoPaySubscriptions(userId: string): Promise<AutoPaySubscription[]>;
  revokeSubscriptionAccess(tribeId: string, userId: string): Promise<void>;

  // Chat features
  getTribeMessages(tribeId: string): Promise<(TribeChat & { user: User })[]>;
  createTribeMessage(message: InsertTribeChat): Promise<TribeChat>;

  // Content discovery
  getUpcomingContent(): Promise<UpcomingContent[]>;
  getUserRecommendations(userId: string): Promise<(Recommendation & { user: User })[]>;
  createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation>;

  // Referral system
  createReferral(referral: InsertReferral): Promise<Referral>;
  getReferralByCode(code: string): Promise<Referral | undefined>;
  getUserReferrals(userId: string): Promise<Referral[]>;
  updateReferralStatus(referralId: string, status: string, completedAt?: Date): Promise<void>;

  // Subscription plans
  getSubscriptionPlans(): Promise<SubscriptionPlan[]>;
  createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan>;
  getUserSubscription(userId: string): Promise<UserSubscription | undefined>;

  // Analytics
  getPlatformAnalytics(): Promise<PlatformAnalytics[]>;
  updatePlatformAnalytics(analytics: InsertPlatformAnalytics): Promise<void>;

  // Subscription management
  getExpiringSubscriptions(): Promise<SubscriptionWithDetails[]>;
  updateSubscriptionRenewal(subscriptionId: string, renewalDate: Date, attempts: number): Promise<void>;

  // Invitation system
  createTribeInvitation(invitation: InsertTribeInvitation): Promise<TribeInvitation>;
  getTribeInvitation(token: string): Promise<TribeInvitation | undefined>;
  updateInvitationStatus(invitationId: string, status: string, acceptedUserId?: string): Promise<void>;
  getUserInvitations(userId: string): Promise<TribeInvitation[]>;

  // User management
  updateUserSettings(userId: string, settings: Record<string, unknown>): Promise<void>;
  deleteUserAccount(userId: string): Promise<void>;
}

// Use Simple Firebase Firestore storage with working implementations
export const storage = new SimpleFirestoreStorage();
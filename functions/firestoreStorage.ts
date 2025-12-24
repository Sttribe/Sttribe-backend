import admin from "firebase-admin";
import "./firebase"; // Initialize Firebase

const db = admin.firestore();
const { Timestamp, FieldValue } = admin.firestore;
import type { IStorage } from "./storage";
import type {
  User,
  UpsertUser,
  Tribe,
  InsertTribe,
  TribeMember,
  InsertTribeMember,
  OttService,
  InsertOttService,
  Subscription,
  InsertSubscription,
  Payment,
  InsertPayment,
  Activity,
  InsertActivity,
  FreeStream,
  InsertFreeStream,
  AutoPaySubscription,
  TribeChat,
  InsertTribeChat,
  UpcomingContent,
  Recommendation,
  InsertRecommendation,
  Referral,
  InsertReferral,
  SubscriptionPlan,
  InsertSubscriptionPlan,
  UserSubscription,
  InsertUserSubscription,
  PlatformAnalytics,
  InsertPlatformAnalytics,
  TribeWithMembers,
  SubscriptionWithDetails,
  TribeInvitation,
  InsertTribeInvitation
} from "@shared/schema";

export class FirestoreStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    try {
      const userDoc = await db.collection("users").doc(id).get();
      if (userDoc.exists) {
        return { id: userDoc.id, ...userDoc.data() } as User;
      }
      return undefined;
    } catch (error) {
      console.error("Error getting user:", error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    try {
      const usersRef = db.collection("users").where("email", "==", email).limit(1);
      const querySnapshot = await usersRef.get();
      if (!querySnapshot.empty) {
        const userDoc = querySnapshot.docs[0];
        return { id: userDoc.id, ...userDoc.data() } as User;
      }
      return undefined;
    } catch (error) {
      console.error("Error getting user by email:", error);
      return undefined;
    }
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    try {
      const userRef = db.collection("users").doc(userData.id);
      const timestamp = Timestamp.now();
      
      const existingUser = await userRef.get();
      const dataToSave = {
        ...userData,
        updatedAt: timestamp,
        ...(existingUser.exists ? {} : { createdAt: timestamp })
      };
      
      await userRef.set(dataToSave, { merge: true });
      const updatedDoc = await userRef.get();
      return { id: updatedDoc.id, ...updatedDoc.data() } as User;
    } catch (error) {
      console.error("Error upserting user:", error);
      throw error;
    }
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    try {
      const userRef = db.collection("users").doc(userId);
      await userRef.update({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        updatedAt: Timestamp.now()
      });
      const updatedDoc = await userRef.get();
      return { id: updatedDoc.id, ...updatedDoc.data() } as User;
    } catch (error) {
      console.error("Error updating user stripe info:", error);
      throw error;
    }
  }

  // Tribe operations
  async createTribe(tribe: InsertTribe): Promise<Tribe> {
    try {
      const timestamp = Timestamp.now();
      const dataToSave = {
        ...tribe,
        createdAt: timestamp,
        updatedAt: timestamp
      };
      
      const docRef = await db.collection("tribes").add(dataToSave);
      
      // Add creator as owner/admin member
      await this.addTribeMember({
        tribeId: docRef.id,
        userId: tribe.createdBy,
        role: "admin"
      });
      
      return { id: docRef.id, ...dataToSave, createdAt: timestamp.toDate(), updatedAt: timestamp.toDate() } as Tribe;
    } catch (error) {
      console.error("Error creating tribe:", error);
      throw error;
    }
  }

  async getUserTribes(userId: string): Promise<TribeWithMembers[]> {
    try {
      const membersQuery = db.collection("tribeMembers").where("userId", "==", userId);
      const membersSnapshot = await membersQuery.get();
      
      const tribes: TribeWithMembers[] = [];
      
      for (const memberDoc of membersSnapshot.docs) {
        const memberData = memberDoc.data();
        const tribeDoc = await db.collection("tribes").doc(memberData.tribeId).get();
        if (tribeDoc.exists) {
          const tribeData = tribeDoc.data();
          const allMembersQuery = db.collection("tribeMembers").where("tribeId", "==", tribeDoc.id);
          const allMembersSnapshot = await allMembersQuery.get();
          
          const members = await Promise.all(allMembersSnapshot.docs.map(async (doc) => {
            const memberData = doc.data();
            const userDoc = await db.collection("users").doc(memberData.userId).get();
            return {
              id: doc.id,
              ...memberData,
              user: userDoc.exists ? { id: userDoc.id, ...userDoc.data() } : null
            };
          }));
          
          // Get subscriptions for this tribe with OTT service data
          const subscriptionsQuery = db.collection("subscriptions").where("tribeId", "==", tribeDoc.id);
          const subscriptionsSnapshot = await subscriptionsQuery.get();
          
          const subscriptions = await Promise.all(subscriptionsSnapshot.docs.map(async (subDoc) => {
            const subData = subDoc.data();
            const ottServiceDoc = await db.collection("ottServices").doc(subData.ottServiceId).get();
            
            let ottServiceData = null;
            if (ottServiceDoc.exists) {
              ottServiceData = { 
                id: ottServiceDoc.id, 
                ...ottServiceDoc.data() 
              };
              
              // Ensure monthlyPrice is properly formatted
              if (ottServiceData.monthlyPrice) {
                const price = parseFloat(ottServiceData.monthlyPrice.toString().replace('₹', ''));
                ottServiceData.monthlyPrice = price > 0 ? `₹${price}` : '₹199'; // Default to ₹199 if invalid
              } else {
                ottServiceData.monthlyPrice = '₹199'; // Default price
              }
            }
            
            return {
              id: subDoc.id,
              ...subData,
              ottService: ottServiceData
            };
          }));
          
          tribes.push({
            id: tribeDoc.id,
            ...tribeData,
            members,
            subscriptions
          } as TribeWithMembers);
        }
      }
      
      return tribes;
    } catch (error) {
      console.error("Error getting user tribes:", error);
      return [];
    }
  }

  async getTribe(tribeId: string): Promise<TribeWithMembers | undefined> {
    try {
      const tribeDoc = await db.collection("tribes").doc(tribeId).get();
      if (!tribeDoc.exists) return undefined;
      
      const tribeData = tribeDoc.data();
      const membersQuery = db.collection("tribeMembers").where("tribeId", "==", tribeId);
      const membersSnapshot = await membersQuery.get();
      
      const members = await Promise.all(membersSnapshot.docs.map(async (doc) => {
        const memberData = doc.data();
        const userDoc = await db.collection("users").doc(memberData.userId).get();
        return {
          id: doc.id,
          ...memberData,
          user: userDoc.exists ? { id: userDoc.id, ...userDoc.data() } : null
        };
      }));
      
      return {
        id: tribeDoc.id,
        ...tribeData,
        members
      } as TribeWithMembers;
    } catch (error) {
      console.error("Error getting tribe:", error);
      return undefined;
    }
  }

  async addTribeMember(member: InsertTribeMember): Promise<TribeMember> {
    try {
      const dataToSave = {
        ...member,
        joinedAt: Timestamp.now()
      };
      
      const docRef = await db.collection("tribeMembers").add(dataToSave);
      return { id: docRef.id, ...dataToSave, joinedAt: dataToSave.joinedAt.toDate() } as TribeMember;
    } catch (error) {
      console.error("Error adding tribe member:", error);
      throw error;
    }
  }

  async removeTribeMember(tribeId: string, userId: string): Promise<void> {
    try {
      const membersQuery = db.collection("tribeMembers")
        .where("tribeId", "==", tribeId)
        .where("userId", "==", userId);
      const snapshot = await membersQuery.get();
      
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    } catch (error) {
      console.error("Error removing tribe member:", error);
      throw error;
    }
  }

  async updateMemberRole(tribeId: string, userId: string, role: string): Promise<void> {
    try {
      const membersQuery = db.collection("tribeMembers")
        .where("tribeId", "==", tribeId)
        .where("userId", "==", userId);
      const snapshot = await membersQuery.get();
      
      if (!snapshot.empty) {
        await snapshot.docs[0].ref.update({ role });
      }
    } catch (error) {
      console.error("Error updating member role:", error);
      throw error;
    }
  }

  // OTT Service operations
  async getOttServices(): Promise<OttService[]> {
    try {
      const snapshot = await db.collection("ottServices").get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as OttService));
    } catch (error) {
      console.error("Error getting OTT services:", error);
      return [];
    }
  }

  async createOttService(service: InsertOttService): Promise<OttService> {
    try {
      const docRef = await db.collection("ottServices").add(service);
      return { id: docRef.id, ...service } as OttService;
    } catch (error) {
      console.error("Error creating OTT service:", error);
      throw error;
    }
  }

  async clearOttServices(): Promise<void> {
    try {
      const snapshot = await db.collection("ottServices").get();
      const batch = db.batch();
      snapshot.docs.forEach(doc => batch.delete(doc.ref));
      await batch.commit();
    } catch (error) {
      console.error("Error clearing OTT services:", error);
    }
  }

  // Subscription operations
  async createSubscription(subscription: InsertSubscription): Promise<Subscription> {
    try {
      const timestamp = Timestamp.now();
      const dataToSave = {
        ...subscription,
        createdAt: timestamp,
        renewalDate: subscription.renewalDate ? Timestamp.fromDate(subscription.renewalDate) : undefined
      };
      
      const docRef = await db.collection("subscriptions").add(dataToSave);
      const subscriptionId = docRef.id;
      
      // Add subscription ID to the tribe's subscriptions array
      if (subscription.tribeId) {
        const tribeRef = db.collection("tribes").doc(subscription.tribeId);
        await tribeRef.update({
          subscriptions: admin.firestore.FieldValue.arrayUnion(subscriptionId)
        });
        console.log(`Added subscription ${subscriptionId} to tribe ${subscription.tribeId}`);
      }
      
      return { id: subscriptionId, ...dataToSave, createdAt: timestamp.toDate(), renewalDate: subscription.renewalDate } as Subscription;
    } catch (error) {
      console.error("Error creating subscription:", error);
      throw error;
    }
  }

  async getUserSubscriptions(userId: string): Promise<SubscriptionWithDetails[]> {
    try {
      // Get all tribes where user is member or admin
      const userTribes = await this.getUserTribes(userId);
      const tribeIds = userTribes.map(tribe => tribe.id);
      
      if (tribeIds.length === 0) {
        return [];
      }
      
      // Get all subscriptions for user's tribes
      const subscriptionsQuery = db.collection("subscriptions").where("tribeId", "in", tribeIds);
      const snapshot = await subscriptionsQuery.get();
      
      return Promise.all(snapshot.docs.map(async (doc) => {
        const data = doc.data();
        const [tribeDoc, ottServiceDoc] = await Promise.all([
          db.collection("tribes").doc(data.tribeId).get(),
          db.collection("ottServices").doc(data.ottServiceId).get()
        ]);
        
        return {
          ...data,
          id: doc.id,
          tribe: tribeDoc.exists ? { id: tribeDoc.id, ...tribeDoc.data() } : null,
          ottService: ottServiceDoc.exists ? { id: ottServiceDoc.id, ...ottServiceDoc.data() } : null
        };
      })) as SubscriptionWithDetails[];
    } catch (error) {
      console.error("Error getting user subscriptions:", error);
      return [];
    }
  }

  async getSubscription(subscriptionId: string): Promise<SubscriptionWithDetails | undefined> {
    try {
      const doc = await db.collection("subscriptions").doc(subscriptionId).get();
      if (!doc.exists) return undefined;
      
      const data = doc.data()!;
      const [tribeDoc, ottServiceDoc] = await Promise.all([
        db.collection("tribes").doc(data.tribeId).get(),
        db.collection("ottServices").doc(data.ottServiceId).get()
      ]);
      
      return {
        ...data,
        id: doc.id,
        tribe: tribeDoc.exists ? { id: tribeDoc.id, ...tribeDoc.data() } : null,
        ottService: ottServiceDoc.exists ? { id: ottServiceDoc.id, ...ottServiceDoc.data() } : null
      } as SubscriptionWithDetails;
    } catch (error) {
      console.error("Error getting subscription:", error);
      return undefined;
    }
  }

  async updateSubscriptionStatus(subscriptionId: string, isActive: boolean): Promise<void> {
    try {
      await db.collection("subscriptions").doc(subscriptionId).update({ isActive });
    } catch (error) {
      console.error("Error updating subscription status:", error);
      throw error;
    }
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    try {
      const timestamp = Timestamp.now();
      const dataToSave = {
        ...payment,
        createdAt: timestamp,
        dueDate: Timestamp.fromDate(payment.dueDate)
      };
      
      const docRef = await db.collection("payments").add(dataToSave);
      return { 
        id: docRef.id, 
        ...dataToSave, 
        createdAt: timestamp.toDate(), 
        dueDate: payment.dueDate,
        paidAt: null
      } as Payment;
    } catch (error) {
      console.error("Error creating payment:", error);
      throw error;
    }
  }

  async getUserPayments(userId: string): Promise<Payment[]> {
    try {
      const paymentsQuery = db.collection("payments").where("userId", "==", userId).orderBy("createdAt", "desc");
      const snapshot = await paymentsQuery.get();
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || null,
          dueDate: data.dueDate?.toDate() || new Date(),
          paidAt: data.paidAt?.toDate() || null
        };
      }) as Payment[];
    } catch (error) {
      console.error("Error getting user payments:", error);
      return [];
    }
  }

  async getUpcomingPayments(userId: string): Promise<(Payment & { subscription: SubscriptionWithDetails })[]> {
    try {
      const now = Timestamp.now();
      const paymentsQuery = db.collection("payments")
        .where("userId", "==", userId)
        .where("status", "==", "pending")
        .where("dueDate", ">=", now)
        .orderBy("dueDate", "asc");
      
      const snapshot = await paymentsQuery.get();
      return [] as (Payment & { subscription: SubscriptionWithDetails })[];
    } catch (error) {
      console.error("Error getting upcoming payments:", error);
      return [];
    }
  }

  async updatePaymentStatus(paymentId: string, status: string, stripePaymentIntentId?: string): Promise<void> {
    try {
      const updateData: any = { status };
      if (stripePaymentIntentId) {
        updateData.stripePaymentIntentId = stripePaymentIntentId;
      }
      if (status === "paid") {
        updateData.paidAt = Timestamp.now();
      }
      
      await db.collection("payments").doc(paymentId).update(updateData);
    } catch (error) {
      console.error("Error updating payment status:", error);
      throw error;
    }
  }

  // Activity operations
  async createActivity(activity: InsertActivity): Promise<Activity> {
    try {
      const dataToSave = {
        ...activity,
        createdAt: Timestamp.now()
      };
      
      const docRef = await db.collection("activities").add(dataToSave);
      return { id: docRef.id, ...dataToSave, createdAt: dataToSave.createdAt.toDate() } as Activity;
    } catch (error) {
      console.error("Error creating activity:", error);
      throw error;
    }
  }

  async getUserActivities(userId: string): Promise<Activity[]> {
    try {
      const activitiesQuery = db.collection("activities").where("userId", "==", userId).orderBy("createdAt", "desc").limit(50);
      const snapshot = await activitiesQuery.get();
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || null
        };
      }) as Activity[];
    } catch (error) {
      console.error("Error getting user activities:", error);
      return [];
    }
  }

  async getTribeActivities(tribeId: string): Promise<Activity[]> {
    try {
      const activitiesQuery = db.collection("activities").where("tribeId", "==", tribeId).orderBy("createdAt", "desc").limit(50);
      const snapshot = await activitiesQuery.get();
      
      return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          ...data,
          createdAt: data.createdAt?.toDate() || null
        };
      }) as Activity[];
    } catch (error) {
      console.error("Error getting tribe activities:", error);
      return [];
    }
  }

  // User stats with real data calculations
  async getUserStats(userId: string): Promise<{
    monthlySavings: number;
    activeTribes: number;
    totalSubscriptions: number;
    monthlySpend: number;
  }> {
    try {
      // Get user's tribes
      const tribesSnapshot = await db.collection("tribes")
        .where("memberIds", "array-contains", userId)
        .get();
      
      const userTribes = tribesSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      // Get all subscriptions for user's tribes
      let totalSubscriptions = 0;
      let monthlySpend = 0;
      let totalFullPrice = 0;

      for (const tribe of userTribes) {
        const subscriptionsSnapshot = await db.collection("subscriptions")
          .where("tribeId", "==", tribe.id)
          .get();

        for (const subDoc of subscriptionsSnapshot.docs) {
          const subData = subDoc.data();
          totalSubscriptions++;

          // Get OTT service pricing
          const ottServiceDoc = await db.collection("ottServices").doc(subData.ottServiceId).get();
          if (ottServiceDoc.exists) {
            const ottData = ottServiceDoc.data();
            const fullPrice = parseFloat(ottData?.monthlyPrice || '0');
            const memberCount = Array.isArray(tribe.memberIds) ? tribe.memberIds.length : 1;
            
            // Calculate user's share with 9% platform fee
            const splitAmount = fullPrice / memberCount;
            const platformFee = splitAmount * 0.09;
            const userShare = splitAmount + platformFee;
            
            monthlySpend += userShare;
            totalFullPrice += fullPrice;
          }
        }
      }

      const monthlySavings = totalFullPrice - monthlySpend;

      console.log(`User ${userId} stats:`, {
        activeTribes: userTribes.length,
        totalSubscriptions,
        monthlySpend: Math.round(monthlySpend),
        monthlySavings: Math.round(monthlySavings)
      });

      return {
        monthlySavings: Math.round(monthlySavings),
        activeTribes: userTribes.length,
        totalSubscriptions,
        monthlySpend: Math.round(monthlySpend)
      };
    } catch (error) {
      console.error("Error calculating user stats:", error);
      return {
        monthlySavings: 0,
        activeTribes: 0,
        totalSubscriptions: 0,
        monthlySpend: 0
      };
    }
  }

  // Stubs for missing interface methods
  async getFreeStreams(): Promise<FreeStream[]> { return []; }
  async createFreeStream(stream: InsertFreeStream): Promise<FreeStream> { throw new Error("Not implemented"); }
  async incrementStreamViews(streamId: string): Promise<void> {}
  async updateUserAutoPay(userId: string, enabled: boolean): Promise<void> {}
  async getUserAutoPaySubscriptions(userId: string): Promise<AutoPaySubscription[]> { return []; }
  async revokeSubscriptionAccess(tribeId: string, userId: string): Promise<void> {}
  async getTribeMessages(tribeId: string): Promise<(TribeChat & { user: User })[]> { return []; }
  async createTribeMessage(message: InsertTribeChat): Promise<TribeChat> { throw new Error("Not implemented"); }
  async getUpcomingContent(): Promise<UpcomingContent[]> { return []; }
  async getUserRecommendations(userId: string): Promise<(Recommendation & { user: User })[]> { return []; }
  async createRecommendation(recommendation: InsertRecommendation): Promise<Recommendation> { throw new Error("Not implemented"); }
  async createReferral(referral: InsertReferral): Promise<Referral> { throw new Error("Not implemented"); }
  async getReferralByCode(code: string): Promise<Referral | undefined> { return undefined; }
  async getUserReferrals(userId: string): Promise<Referral[]> { return []; }
  async updateReferralStatus(referralId: string, status: string, completedAt?: Date): Promise<void> {}
  async getSubscriptionPlans(): Promise<SubscriptionPlan[]> { return []; }
  async createSubscriptionPlan(plan: InsertSubscriptionPlan): Promise<SubscriptionPlan> { throw new Error("Not implemented"); }
  async getUserSubscription(userId: string): Promise<UserSubscription | undefined> { return undefined; }
  async getPlatformAnalytics(): Promise<PlatformAnalytics[]> { return []; }
  async updatePlatformAnalytics(analytics: InsertPlatformAnalytics): Promise<void> {}
  async getExpiringSubscriptions(): Promise<SubscriptionWithDetails[]> { return []; }
  async updateSubscriptionRenewal(subscriptionId: string, renewalDate: Date, attempts: number): Promise<void> {}
  async createTribeInvitation(invitation: InsertTribeInvitation): Promise<TribeInvitation> { throw new Error("Not implemented"); }
  async getTribeInvitation(token: string): Promise<TribeInvitation | undefined> { return undefined; }
  async updateInvitationStatus(invitationId: string, status: string, acceptedUserId?: string): Promise<void> {}
  async getUserInvitations(userId: string): Promise<TribeInvitation[]> { return []; }

  async updateUserSettings(userId: string, settings: any): Promise<void> {
    try {
      await db.collection("users").doc(userId).update({
        ...settings,
        updatedAt: Timestamp.now()
      });
    } catch (error) {
      console.error("Error updating user settings:", error);
      throw error;
    }
  }

  async deleteUserAccount(userId: string): Promise<void> {
    try {
      const batch = db.batch();
      
      // Delete user document
      batch.delete(db.collection("users").doc(userId));
      
      // Delete user's tribe memberships
      const membershipsQuery = db.collection("tribeMembers").where("userId", "==", userId);
      const membershipsSnapshot = await membershipsQuery.get();
      membershipsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
      
      // Delete user's payments
      const paymentsQuery = db.collection("payments").where("userId", "==", userId);
      const paymentsSnapshot = await paymentsQuery.get();
      paymentsSnapshot.docs.forEach(doc => batch.delete(doc.ref));
      
      // Delete user's activities
      const activitiesQuery = db.collection("activities").where("userId", "==", userId);
      const activitiesSnapshot = await activitiesQuery.get();
      activitiesSnapshot.docs.forEach(doc => batch.delete(doc.ref));
      
      await batch.commit();
    } catch (error) {
      console.error("Error deleting user account:", error);
      throw error;
    }
  }

  // Chat functionality implementation
  async getTribeMessages(tribeId: string): Promise<(TribeChat & { user: User })[]> {
    try {
      const messagesSnapshot = await db.collection("tribeMessages")
        .where("tribeId", "==", tribeId)
        .orderBy("createdAt", "desc")
        .limit(50)
        .get();

      const messages = [];
      for (const doc of messagesSnapshot.docs) {
        const messageData = doc.data();
        const userDoc = await db.collection("users").doc(messageData.userId).get();
        const userData = userDoc.data();
        
        messages.push({
          id: doc.id,
          tribeId: messageData.tribeId,
          userId: messageData.userId,
          message: messageData.message,
          messageType: messageData.messageType || 'text',
          replyToId: messageData.replyToId || null,
          createdAt: messageData.createdAt?.toDate() || new Date(),
          user: {
            id: userDoc.id,
            email: userData?.email || null,
            firstName: userData?.firstName || null,
            lastName: userData?.lastName || null,
            phoneNumber: userData?.phoneNumber || null,
            profileImageUrl: userData?.profileImageUrl || null,
            stripeCustomerId: userData?.stripeCustomerId || null,
            stripeSubscriptionId: userData?.stripeSubscriptionId || null,
            autoPayEnabled: userData?.autoPayEnabled || false,
            isVerified: userData?.isVerified || false,
            lastLoginAt: userData?.lastLoginAt?.toDate() || null,
            createdAt: userData?.createdAt?.toDate() || null,
            updatedAt: userData?.updatedAt?.toDate() || null,
            isEmailVerified: userData?.isEmailVerified || false,
            verificationCode: userData?.verificationCode || null,
            verificationCodeExpiry: userData?.verificationCodeExpiry?.toDate() || null,
            upiId: userData?.upiId || null,
            razorpayCustomerId: userData?.razorpayCustomerId || null
          }
        });
      }
      
      return messages;
    } catch (error) {
      console.error("Error fetching tribe messages:", error);
      return [];
    }
  }

  async createTribeMessage(message: InsertTribeChat): Promise<TribeChat> {
    try {
      const messageData = {
        tribeId: message.tribeId,
        userId: message.userId,
        message: message.message,
        messageType: message.messageType || 'text',
        replyToId: message.replyToId || null,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      };

      const docRef = await db.collection("tribeMessages").add(messageData);
      
      return {
        id: docRef.id,
        tribeId: message.tribeId,
        userId: message.userId,
        message: message.message,
        messageType: message.messageType || 'text',
        replyToId: message.replyToId || null,
        createdAt: new Date()
      };
    } catch (error) {
      console.error("Error creating tribe message:", error);
      throw error;
    }
  }

  // Delete subscription method
  async deleteSubscription(subscriptionId: string): Promise<void> {
    try {
      await db.collection("subscriptions").doc(subscriptionId).delete();
    } catch (error) {
      console.error("Error deleting subscription:", error);
      throw error;
    }
  }

  // Delete payment method
  async deletePayment(paymentId: string): Promise<void> {
    try {
      await db.collection("payments").doc(paymentId).delete();
    } catch (error) {
      console.error("Error deleting payment:", error);
      throw error;
    }
  }

  // Update tribe subscriptions array
  async updateTribeSubscriptions(tribeId: string, subscriptions: string[]): Promise<void> {
    try {
      await db.collection("tribes").doc(tribeId).update({
        subscriptions: subscriptions
      });
    } catch (error) {
      console.error("Error updating tribe subscriptions:", error);
      throw error;
    }
  }
}
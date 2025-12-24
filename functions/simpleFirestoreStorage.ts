

// ...existing code...
  // Recharge operations

import admin from "firebase-admin";
import "./firebase"; // Initialize Firebase Admin SDK
import type { IStorage } from "./storage";

// Simple Firestore implementation using Firebase Admin SDK
export class SimpleFirestoreStorage implements IStorage {
  // Recharge operations
  // async createRecharge(rechargeData: any): Promise<any> {
  //   try {
  //     const rechargeRef = await this.db.collection("recharges").add({
  //       ...rechargeData,
  //       createdAt: admin.firestore.FieldValue.serverTimestamp(),
  //       updatedAt: admin.firestore.FieldValue.serverTimestamp()
  //     });
  //     const rechargeDoc = await rechargeRef.get();
  //     return { id: rechargeDoc.id, ...rechargeDoc.data() };
  //   } catch (error) {
  //     console.error("Error creating recharge:", error);
  //     throw error;
  //   }
  // }
  private migrationRun = false;

  private get db() {
    return admin.firestore();
  }

  private async ensureTribeMemberIdsExist() {
    if (this.migrationRun) return;
    
    try {
      // console.log('Checking tribes for memberIds field...');
      const tribesSnapshot = await this.db.collection('tribes').limit(5).get();
      
      for (const tribeDoc of tribesSnapshot.docs) {
        const tribeData = tribeDoc.data();
        const tribeId = tribeDoc.id;
        
        if (!tribeData.memberIds || !Array.isArray(tribeData.memberIds)) {
          // console.log(`Fixing tribe ${tribeId} - adding memberIds array`);
          
          // Get all members for this tribe
          const membersSnapshot = await this.db.collection('tribeMembers')
            .where('tribeId', '==', tribeId)
            .get();
          
          const memberIds = membersSnapshot.docs.map(doc => doc.data().userId);
          
          // Update tribe with memberIds array
          await this.db.collection('tribes').doc(tribeId).update({
            memberIds: memberIds,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
          
          // console.log(`✓ Fixed tribe ${tribeId} with ${memberIds.length} members`);
        }
      }
      
      this.migrationRun = true;
      // console.log('Tribe memberIds check completed');
    } catch (error) {
      console.error('Error ensuring tribe memberIds:', error);
    }
  }


   

  // User operations
  async getUser(id: string): Promise<any> {
    try {
      const userDoc = await this.db.collection("users").doc(id).get();
      if (userDoc.exists) {
        return { id: userDoc.id, ...userDoc.data() };
      }
      return undefined;
    } catch (error) {
      console.error("Error getting user:", error);
      return undefined;
    }
  }

  async getUserByEmail(email: string): Promise<any> {
    try {
      const querySnapshot = await this.db.collection("users").where("email", "==", email).limit(1).get();
      if (!querySnapshot.empty) {
        const doc = querySnapshot.docs[0];
        return { id: doc.id, ...doc.data() };
      }
      return undefined;
    } catch (error) {
      console.error("Error getting user by email:", error);
      return undefined;
    }
  }

  async getUserByPhone(phoneNumber: string): Promise<any> {
  try {
    const querySnapshot = await this.db
      .collection("users")
      .where("phoneNumber", "==", phoneNumber)
      .limit(1)
      .get();

    if (!querySnapshot.empty) {
      const doc = querySnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    }

    return undefined;
  } catch (error) {
    console.error("Error getting user by phone:", error);
    return undefined;
  }
}


  async upsertUser(userData: any): Promise<any> {
    try {
      const userRef = this.db.collection("users").doc(userData.id);
      await userRef.set({
        ...userData,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
      
      const userDoc = await userRef.get();
      return { id: userDoc.id, ...userDoc.data() };
    } catch (error) {
      console.error("Error upserting user:", error);
      throw error;
    }
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<any> {
    try {
      const userRef = this.db.collection("users").doc(userId);
      await userRef.update({
        stripeCustomerId: customerId,
        stripeSubscriptionId: subscriptionId,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      const userDoc = await userRef.get();
      return { id: userDoc.id, ...userDoc.data() };
    } catch (error) {
      console.error("Error updating user Stripe info:", error);
      throw error;
    }
  }

  // Tribe operations
  async createTribe(tribeData: any): Promise<any> {
    console.log("Creating tribe with data:", tribeData);
    try {
      const tribeRef = await this.db.collection("tribes").add({
        ...tribeData,
        memberIds: [tribeData.createdBy], // Initialize with creator
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Add creator as tribe member with admin role
      await this.db.collection("tribeMembers").add({
        tribeId: tribeRef.id,
        userId: tribeData.createdBy,
        role: "admin",
        joinedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Return the properly populated tribe object instead of raw data
      return await this.getTribe(tribeRef.id);
    } catch (error) {
      console.error("Error creating tribe:", error);
      throw error;
    }
  }

 async getUserTribes(userId: string): Promise<any[]> {
  try {
    // Ensure tribes have memberIds field
    await this.ensureTribeMemberIdsExist();

    const memberSnapshot = await this.db.collection("tribeMembers").where("userId", "==", userId).get();
    const tribes = [];

    for (const memberDoc of memberSnapshot.docs) {
      const memberData = memberDoc.data();
      const tribeDoc = await this.db.collection("tribes").doc(memberData.tribeId).get();

      if (tribeDoc.exists) {
        const tribeData = tribeDoc.data();

        const membersSnapshot = await this.db
          .collection("tribeMembers")
          .where("tribeId", "==", tribeDoc.id)
          .get();

        const members = [];
        for (const memberDoc of membersSnapshot.docs) {
          const memberData = memberDoc.data();
          const userDoc = await this.db.collection("users").doc(memberData.userId).get();

          if (userDoc.exists) {
            const memberObj = {
              id: memberDoc.id,
              ...memberData,
              user: { id: userDoc.id, ...userDoc.data() },
            };
            members.push(memberObj);
          }
        }

        // Get subscriptions for this tribe
        console.log(tribeDoc.id, "Getting subscriptions for tribe");

        const subscriptionsSnapshot = await this.db
          .collection("subscriptions")
          .where("tribeId", "==", tribeDoc.id)
          .get();

        console.log(`Found ${subscriptionsSnapshot.docs.length} subscriptions for tribe ${tribeDoc.id}`);

        const subscriptions = [];

        if (subscriptionsSnapshot.empty) {
          console.warn("No matching subscriptions found.");
        } else {
          for (const subDoc of subscriptionsSnapshot.docs) {
            const subData = subDoc.data();

            if (!subData.ottServiceId) {
              console.warn(`Subscription ${subDoc.id} has no ottServiceId`);
              continue;
            }

            const ottServiceDoc = await this.db
              .collection("ottServices")
              .doc(subData.ottServiceId)
              .get();

            if (!ottServiceDoc.exists) {
              console.warn(`OTT Service ${subData.ottServiceId} not found for subscription ${subDoc.id}`);
              continue;
            }

            // Fetch related payments
            const paymentsSnapshot = await this.db
              .collection("payments")
              .where("subscriptionId", "==", subDoc.id)
              .get();

            const payments = paymentsSnapshot.docs.map((payDoc) => ({
              id: payDoc.id,
              ...payDoc.data(),
            }));

            subscriptions.push({
              id: subDoc.id,
              ...subData,
              ottService: { id: ottServiceDoc.id, ...ottServiceDoc.data() },
              payments, // ✅ added payments here
            });
          }

          console.log(`Total subscriptions added: ${subscriptions.length}`);
        }

        // Push final tribe object
        tribes.push({
          id: tribeDoc.id,
          ...tribeData,
          members,
          subscriptions,
          _count: {
            members: members.length,
            subscriptions: subscriptions.length,
          },
        });
      }
    }

    return tribes;
  } catch (error) {
    console.error("Error getting user tribes:", error);
    return [];
  }
}


  async getTribe(tribeId: string): Promise<any> {
    try {
      // console.log(`=== getTribe called for ${tribeId} ===`);
      const tribeDoc = await this.db.collection("tribes").doc(tribeId).get();
      if (!tribeDoc.exists) {
        // console.log(`Tribe ${tribeId} does not exist`);
        return undefined;
      }
      
      const tribeData = tribeDoc.data();
      // console.log(`Tribe data:`, tribeData);
      
      // Debug: Check what collections exist and their contents
      // const collections = await this.db.listCollections();
      // console.log(`Available collections:`, collections.map(c => c.id));
      
      // Get all members for this tribe - try both field name variations
      let membersSnapshot = await this.db.collection("tribeMembers").where("tribeId", "==", tribeId).get();
      // console.log(`Found ${membersSnapshot.docs.length} member documents with tribeId field`);
      
      if (membersSnapshot.docs.length === 0) {
        // Try alternative field name
        membersSnapshot = await this.db.collection("tribeMembers").where("tribe_id", "==", tribeId).get();
        // console.log(`Found ${membersSnapshot.docs.length} member documents with tribe_id field`);
      }
      
      if (membersSnapshot.docs.length === 0) {
        // Try to get all documents in tribeMembers to see the structure
        const allMembersSnapshot = await this.db.collection("tribeMembers").limit(5).get();
        // console.log(`Sample of all tribeMembers documents (${allMembersSnapshot.docs.length} total):`);
        allMembersSnapshot.docs.forEach((doc, index) => {
          // console.log(`  Document ${index}: ${doc.id}`, doc.data());
        });
      }
      
      const members = [];
      for (const memberDoc of membersSnapshot.docs) {
        const memberData = memberDoc.data();
        // console.log(`Member document ${memberDoc.id}:`, memberData);
        
        const userId = memberData.userId || memberData.user_id;
        if (!userId) {
          // console.log(`No userId found in member document ${memberDoc.id}`);
          continue;
        }
        
        const userDoc = await this.db.collection("users").doc(userId).get();
        // console.log(`User lookup for ${userId}: exists=${userDoc.exists}`);
        
        if (userDoc.exists) {
          const userData = userDoc.data();
          const memberObj = {
            id: memberDoc.id,
            userId: userId,
            role: memberData.role || 'member',
            joinedAt: memberData.joinedAt || memberData.joined_at,
            user: { id: userDoc.id, ...userData }
          };
          // console.log(`Adding member to array:`, memberObj);
          members.push(memberObj);
        } else {
          // console.log(`User ${userId} not found in users collection`);
        }
      }
      
      // console.log(`Final members array for tribe ${tribeId} (${members.length} members):`, members);
      
      // Get subscriptions for this tribe
      const subscriptionsSnapshot = await this.db.collection("subscriptions").where("tribeId", "==", tribeId).get();
      const subscriptions = [];
      for (const subDoc of subscriptionsSnapshot.docs) {
        const subData = subDoc.data();
        const ottServiceDoc = await this.db.collection("ottServices").doc(subData.ottServiceId).get();
        if (ottServiceDoc.exists) {
          subscriptions.push({
            id: subDoc.id,
            ...subData,
            ottService: { id: ottServiceDoc.id, ...ottServiceDoc.data() }
          });
        }
      }
      
      const result = {
        id: tribeDoc.id,
        ...tribeData,
        members,
        subscriptions,
        _count: {
          members: members.length,
          subscriptions: subscriptions.length
        }
      };
      
      // console.log(`=== Final getTribe result for ${tribeId} ===`);
      // console.log(`Members count: ${members.length}`);
      // console.log(`Subscriptions count: ${subscriptions.length}`);
      // console.log(`Result:`, JSON.stringify(result, null, 2));
      
      return result;
    } catch (error) {
      console.error("Error getting tribe:", error);
      return undefined;
    }
  }

  async addTribeMember(member: any): Promise<any> {
    try {
      // Add to tribeMembers collection
      const memberRef = await this.db.collection("tribeMembers").add({
        ...member,
        joinedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      // Update tribe's memberIds array
      await this.db.collection("tribes").doc(member.tribeId).update({
        memberIds: admin.firestore.FieldValue.arrayUnion(member.userId)
      });
      
      const memberDoc = await memberRef.get();
      return { id: memberDoc.id, ...memberDoc.data() };
    } catch (error) {
      console.error("Error adding tribe member:", error);
      throw error;
    }
  }

  async removeTribeMember(tribeId: string, userId: string): Promise<void> {
    try {
      const memberSnapshot = await this.db.collection("tribeMembers")
        .where("tribeId", "==", tribeId)
        .where("userId", "==", userId)
        .get();
      
      const batch = this.db.batch();
      memberSnapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
      
      // Update tribe's memberIds array
      await this.db.collection("tribes").doc(tribeId).update({
        memberIds: admin.firestore.FieldValue.arrayRemove(userId)
      });
    } catch (error) {
      console.error("Error removing tribe member:", error);
      throw error;
    }
  }

  async updateMemberRole(tribeId: string, userId: string, role: string): Promise<void> {
    try {
      const memberSnapshot = await this.db.collection("tribeMembers")
        .where("tribeId", "==", tribeId)
        .where("userId", "==", userId)
        .get();
      
      if (!memberSnapshot.empty) {
        const memberDoc = memberSnapshot.docs[0];
        await memberDoc.ref.update({ role });
      }
    } catch (error) {
      console.error("Error updating member role:", error);
      throw error;
    }
  }

  // OTT Service operations
  async getOttServices(): Promise<any[]> {
    try {
      const snapshot = await this.db.collection("ottServices").get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error getting OTT services:", error);
      return [];
    }
  }

  async createOttService(service: any): Promise<any> {
    try {
      const serviceRef = await this.db.collection("ottServices").add(service);
      const serviceDoc = await serviceRef.get();
      return { id: serviceDoc.id, ...serviceDoc.data() };
    } catch (error) {
      console.error("Error creating OTT service:", error);
      throw error;
    }
  }

  async clearOttServices(): Promise<void> {
    try {
      const snapshot = await this.db.collection("ottServices").get();
      const batch = this.db.batch();
      
      snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
      });
      
      await batch.commit();
    } catch (error) {
      console.error("Error clearing OTT services:", error);
      throw error;
    }
  }

  // Subscription operations
  async createSubscription(subscription: any): Promise<any> {
    try {
      // console.log('Creating subscription with data:', subscription);
      const subscriptionRef = await this.db.collection("subscriptions").add({
        ...subscription,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      const subscriptionDoc = await subscriptionRef.get();
      const result = { id: subscriptionDoc.id, ...subscriptionDoc.data() };
      // console.log('Created subscription:', result.id, 'for tribe:', subscription.tribeId);
      return result;
    } catch (error) {
      console.error("Error creating subscription:", error);
      throw error;
    }
  }

  async getUserSubscriptions(userId: string): Promise<any[]> {
    try {
      const memberSnapshot = await this.db.collection("tribeMembers").where("userId", "==", userId).get();
      const subscriptions = [];
      
      for (const memberDoc of memberSnapshot.docs) {
        const memberData = memberDoc.data();
        const subscriptionSnapshot = await this.db.collection("subscriptions").where("tribeId", "==", memberData.tribeId).get();
        
        for (const subDoc of subscriptionSnapshot.docs) {
          const subData = subDoc.data();
          const ottServiceDoc = await this.db.collection("ottServices").doc(subData.ottServiceId).get();
          const tribeDoc = await this.db.collection("tribes").doc(subData.tribeId).get();
          
          // Get all payments for this subscription
          const paymentsSnapshot = await this.db.collection("payments").where("subscriptionId", "==", subDoc.id).get();
          const payments = paymentsSnapshot.docs.map(paymentDoc => ({
            id: paymentDoc.id,
            ...paymentDoc.data()
          }));
          
          // Get all tribe members for accurate member count
          const tribeMembers = await this.db.collection("tribeMembers").where("tribeId", "==", memberData.tribeId).get();
          const members = [];
          for (const tribeMemberDoc of tribeMembers.docs) {
            const tribeMemberData = tribeMemberDoc.data();
            const userDoc = await this.db.collection("users").doc(tribeMemberData.userId).get();
            if (userDoc.exists) {
              members.push({
                id: tribeMemberDoc.id,
                ...tribeMemberData,
                user: { id: userDoc.id, ...userDoc.data() }
              });
            }
          }
          
          // console.log(`Subscription ${subDoc.id}: Found ${payments.length} payments for ${members.length} members`);
          // payments.forEach(payment => {
          //   console.log(`Payment ${payment.id}: User ${payment.userId}, Status: ${payment.status}`);
          // });
          
          subscriptions.push({
            ...subData,
            id: subDoc.id,
            ottService: ottServiceDoc.exists ? { id: ottServiceDoc.id, ...ottServiceDoc.data() } : null,
            tribe: tribeDoc.exists ? { 
              id: tribeDoc.id, 
              ...tribeDoc.data(),
              members 
            } : null,
            payments
          });
        }
      }
      
      return subscriptions;
    } catch (error) {
      console.error("Error getting user subscriptions:", error);
      return [];
    }
  }

 async getSubscription(subscriptionId: string): Promise<any> {
  try {
    const subscriptionDoc = await this.db.collection("subscriptions").doc(subscriptionId).get();

    if (!subscriptionDoc.exists) return undefined;

    const subData = subscriptionDoc.data()!;
    
    // Fetch OTT service and tribe
    const [ottServiceDoc, tribeDoc] = await Promise.all([
      this.db.collection("ottServices").doc(subData.ottServiceId).get(),
      this.db.collection("tribes").doc(subData.tribeId).get()
    ]);

    // Fetch related payments
    const paymentsSnapshot = await this.db
      .collection("payments")
      .where("subscriptionId", "==", subscriptionDoc.id)
      .get();

    const payments = paymentsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    return {
      ...subData,
      id: subscriptionDoc.id,
      ottService: ottServiceDoc.exists ? { id: ottServiceDoc.id, ...ottServiceDoc.data() } : null,
      tribe: tribeDoc.exists ? { id: tribeDoc.id, ...tribeDoc.data() } : null,
      payments
    };
  } catch (error) {
    console.error("Error getting subscription:", error);
    return undefined;
  }
}


  async updateSubscriptionStatus(subscriptionId: string, isActive: boolean): Promise<void> {
    try {
      await this.db.collection("subscriptions").doc(subscriptionId).update({
        isActive,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error("Error updating subscription status:", error);
      throw error;
    }
  }

  // Payment operations
  async createPayment(payment: any): Promise<any> {
    try {
      const paymentRef = await this.db.collection("payments").add({
        ...payment,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      const paymentDoc = await paymentRef.get();
      return { id: paymentDoc.id, ...paymentDoc.data() };
    } catch (error) {
      console.error("Error creating payment:", error);
      throw error;
    }
  }

  async getUserPayments(userId: string): Promise<any[]> {
    try {
      const snapshot = await this.db.collection("payments").where("userId", "==", userId).get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error getting user payments:", error);
      return [];
    }
  }

  async getUpcomingPayments(userId: string): Promise<any[]> {
    try {
      // console.log(`\n=== Getting upcoming payments for user: ${userId} ===`);
      
      // Get payments for user
      const snapshot = await this.db.collection("payments")
        .where("userId", "==", userId)
        .get();
      
      const payments = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() as { dueDate?: any; status?: string; subscriptionId?: string; } }));
      // console.log(`Found ${payments.length} total payments for user ${userId}`);
      
      // Filter for upcoming payments
      const now = new Date();
      const futureDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      const upcomingPayments = payments.filter((payment: { dueDate?: any; status?: string; }) => {
        const dueDate = payment.dueDate?.toDate ? payment.dueDate.toDate() : new Date(payment.dueDate);
        return dueDate >= now && dueDate <= futureDate && payment.status === 'pending';
      });
      
      // console.log(`Found ${upcomingPayments.length} upcoming payments before tribe validation`);

      // Enrich with subscription and OTT service data, and validate tribe membership
      const enrichedPayments = await Promise.all(upcomingPayments.map(async (payment) => {
        try {
          // Get subscription data
          const subscriptionDoc = await this.db.collection("subscriptions").doc((payment as { subscriptionId?: string }).subscriptionId!).get();
          const subscriptionData = subscriptionDoc.exists ? { id: subscriptionDoc.id, ...subscriptionDoc.data() as { tribeId?: string; ottServiceId?: string; } } : null;
          
          if (subscriptionData) {
            // Check if user is still a member of the tribe
            const tribeDoc = await this.db.collection("tribes").doc((subscriptionData as { tribeId?: string }).tribeId!).get();
            const tribeData = tribeDoc.exists ? tribeDoc.data() : null;
            
            // console.log(`Payment ${payment.id} - Subscription: ${subscriptionData.id}, Tribe: ${subscriptionData.tribeId}`);
            // console.log(`Tribe exists: ${!!tribeData}, Members: ${tribeData?.memberIds || 'none'}`);
            // console.log(`User ${userId} is member: ${tribeData?.memberIds?.includes(userId)}`);
            
            // If tribe doesn't exist or user is not a member, exclude this payment
            if (!tribeData || !tribeData.memberIds || !tribeData.memberIds.includes(userId)) {
              // console.log(`Excluding payment ${payment.id} - user not in tribe`);
              return null;
            }
            
            // console.log(`Including payment ${payment.id} - user is valid tribe member`);
            
            // Get OTT service data
            const ottServiceDoc = await this.db.collection("ottServices").doc((subscriptionData as { ottServiceId?: string }).ottServiceId!).get();
            const ottServiceData = ottServiceDoc.exists ? { id: ottServiceDoc.id, ...ottServiceDoc.data() } : null;
            
            return {
              ...payment,
              subscription: {
                ...subscriptionData,
                ottService: ottServiceData
              }
            };
          }
          
          return null;
        } catch (error) {
          console.error("Error enriching payment data:", error);
          return null;
        }
      }));

      // Filter out null values (payments for tribes user is no longer in)
      const validPayments = enrichedPayments.filter(payment => payment !== null);

      // console.log(`Final result: ${validPayments.length} valid payments for user ${userId}`);
      // console.log('Valid payment IDs:', validPayments.map(p => p.id));
      // console.log('=== End getUpcomingPayments ===\n');

      return validPayments;
    } catch (error) {
      console.error("Error getting upcoming payments:", error);
      return [];
    }
  }

  // Activity operations
  async createActivity(activity: any): Promise<any> {
    try {
      const activityRef = await this.db.collection("activities").add({
        ...activity,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      const activityDoc = await activityRef.get();
      return { id: activityDoc.id, ...activityDoc.data() };
    } catch (error) {
      console.error("Error creating activity:", error);
      throw error;
    }
  }

  async getUserActivities(userId: string): Promise<any[]> {
    try {
      // Simplified query without orderBy to avoid index requirements
      const snapshot = await this.db.collection("activities")
        .where("userId", "==", userId)
        .limit(20)
        .get();
      
      const activities = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          type: data.type || '',
          description: data.description || '',
          createdAt: data.createdAt?.toDate() || new Date(),
          tribeId: data.tribeId || null,
          userId: data.userId || '',
          metadata: data.metadata || null
        };
      });
      
      // Sort in memory instead of in the query
      return activities.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } catch (error) {
      console.error("Error getting user activities:", error);
      return [];
    }
  }

  async getTribeActivities(tribeId: string): Promise<any[]> {
    try {
      const snapshot = await this.db.collection("activities")
        .where("tribeId", "==", tribeId)
        .orderBy("createdAt", "desc")
        .limit(20)
        .get();
      
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error getting tribe activities:", error);
      return [];
    }
  }

  // Dashboard stats
  async getUserStats(userId: string): Promise<any> {
    try {
      // Use getUserTribes method to get proper deduplicated count
      const tribes = await this.getUserTribes(userId);
      const activeTribes = tribes.length;
      
      let totalSubscriptions = 0;
      let monthlySpend = 0;
      const processedTribes = new Set();
      
      // Get unique tribe memberships 
      const memberSnapshot = await this.db.collection("tribeMembers").where("userId", "==", userId).get();
      
      for (const memberDoc of memberSnapshot.docs) {
        const memberData = memberDoc.data();
        const tribeId = memberData.tribeId;
        
        // Skip if we've already processed this tribe (prevents duplicates)
        if (processedTribes.has(tribeId)) continue;
        processedTribes.add(tribeId);
        
        const subscriptionSnapshot = await this.db.collection("subscriptions").where("tribeId", "==", tribeId).get();
        totalSubscriptions += subscriptionSnapshot.size;
        
        // Get tribe member count for cost sharing calculation
        const tribeDoc = await this.db.collection("tribes").doc(tribeId).get();
        const tribeData = tribeDoc.exists ? tribeDoc.data() : null;
        const memberCount = tribeData?.memberIds?.length || 1;
        
        for (const subDoc of subscriptionSnapshot.docs) {
          const subData = subDoc.data();
          const ottServiceDoc = await this.db.collection("ottServices").doc(subData.ottServiceId).get();
          if (ottServiceDoc.exists) {
            const serviceData = ottServiceDoc.data();
            const totalPrice = parseFloat(serviceData?.monthlyPrice || "0");
            // Calculate user's share based on member count
            monthlySpend += totalPrice / memberCount;
          }
        }
      }
      
      // Calculate savings compared to individual subscriptions
      const totalWithoutSharing = totalSubscriptions * 299; // Average OTT price
      const monthlySavings = Math.max(0, totalWithoutSharing - monthlySpend);
      
      return {
        monthlySavings: Math.round(monthlySavings * 100) / 100,
        activeTribes,
        totalSubscriptions,
        monthlySpend: Math.round(monthlySpend * 100) / 100
      };
    } catch (error) {
      console.error("Error getting user stats:", error);
      return {
        monthlySavings: 0,
        activeTribes: 0,
        totalSubscriptions: 0,
        monthlySpend: 0
      };
    }
  }

  // Stub implementations for optional features
  async getFreeStreams(): Promise<any[]> { 
    try {
      const { authenticFreeContent } = await import('./freeContentData.js');
      return authenticFreeContent;
    } catch (error) {
      console.error("Error loading free content:", error);
      return [];
    }
  }
  async createFreeStream(stream: any): Promise<any> { 
    try {
      const streamDoc = await this.db.collection("freeStreams").add({
        ...stream,
        createdAt: new Date(),
        views: 0,
        isApproved: false
      });
      return { id: streamDoc.id, ...stream };
    } catch (error) {
      console.error("Error creating free stream:", error);
      throw error;
    }
  }
  async incrementStreamViews(streamId: string): Promise<void> {}
  async updateUserAutoPay(userId: string, enabled: boolean): Promise<void> {
    try {
      await this.db.collection("users").doc(userId).update({
        autoPayEnabled: enabled,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error("Error updating user auto-pay:", error);
      throw error;
    }
  }

  async updateUserSettings(userId: string, settings: any): Promise<void> {
    try {
      await this.db.collection("users").doc(userId).update({
        ...settings,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error("Error updating user settings:", error);
      throw error;
    }
  }

  async deleteUserAccount(userId: string): Promise<void> {
    try {
      const batch = this.db.batch();
      
      // Delete user document
      batch.delete(this.db.collection("users").doc(userId));
      
      // Delete user's tribes where they are admin
      const userTribes = await this.db.collection("tribes").where("createdBy", "==", userId).get();
      userTribes.docs.forEach(doc => batch.delete(doc.ref));
      
      // Remove user from tribe memberships
      const memberships = await this.db.collection("tribeMembers").where("userId", "==", userId).get();
      memberships.docs.forEach(doc => batch.delete(doc.ref));
      
      await batch.commit();
    } catch (error) {
      console.error("Error deleting user account:", error);
      throw error;
    }
  }

  async getUserAutoPaySubscriptions(userId: string): Promise<any[]> { 
    try {
      const autoPaySnapshot = await this.db.collection("autoPaySubscriptions")
        .where("userId", "==", userId)
        .where("isActive", "==", true)
        .get();
      
      const autoPaySubs = [];
      for (const doc of autoPaySnapshot.docs) {
        const data = doc.data();
        
        // Get subscription details
        const subscriptionDoc = await this.db.collection("subscriptions").doc(data.subscriptionId).get();
        const subscriptionData = subscriptionDoc.data();
        
        if (subscriptionData) {
          // Get OTT service details
          const ottServiceDoc = await this.db.collection("ottServices").doc(subscriptionData.ottServiceId).get();
          const ottServiceData = ottServiceDoc.data();
          
          // Get tribe details
          const tribeDoc = await this.db.collection("tribes").doc(subscriptionData.tribeId).get();
          const tribeData = tribeDoc.data();
          
          autoPaySubs.push({
            id: doc.id,
            ...data,
            subscription: {
              ...subscriptionData,
              ottService: ottServiceData || {},
              tribe: tribeData || {}
            }
          });
        }
      }
      
      return autoPaySubs;
    } catch (error) {
      console.error("Error getting user auto-pay subscriptions:", error);
      return [];
    }
  }

  async createAutoPaySubscription(data: any): Promise<any> {
    try {
      const autoPayRef = this.db.collection("autoPaySubscriptions").doc();
      const autoPayData = {
        id: autoPayRef.id,
        ...data,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      };
      
      await autoPayRef.set(autoPayData);
      return { id: autoPayRef.id, ...data };
    } catch (error) {
      console.error("Error creating auto-pay subscription:", error);
      throw error;
    }
  }
  async revokeSubscriptionAccess(tribeId: string, userId: string): Promise<void> {}
  async getTribeMessages(tribeId: string): Promise<any[]> {
    try {
      // console.log(`Getting messages for tribe: ${tribeId}`);
      
      // Query the tribeMessages collection filtering by tribeId
      const messagesSnapshot = await this.db.collection("tribeMessages")
        .where("tribeId", "==", tribeId)
        .get();
      
      const messages: Array<{ id: string; timestamp?: number; [key: string]: any }> = [];
      for (const doc of messagesSnapshot.docs) {
        const messageData = doc.data();
        
        // Get user details
        const userDoc = await this.db.collection("users").doc(messageData.userId).get();
        const userData = userDoc.exists ? userDoc.data() : null;
        
        messages.push({
          id: doc.id,
          ...messageData,
          timestamp: messageData.timestamp, // ensure this is set
          createdAt: messageData.createdAt?.toDate ? messageData.createdAt.toDate() : new Date(messageData.timestamp || Date.now()),
          user: userData
        });
      }
      
      // Sort messages by timestamp in JavaScript
      messages.sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));
      
      // console.log(`Found ${messages.length} messages for tribe ${tribeId}`);
      return messages;
    } catch (error) {
      console.error("Error getting tribe messages:", error);
      return [];
    }
  }

  async createTribeMessage(message: any): Promise<any> {
    try {
      // Store in simple collection with timestamp for sorting
      const messageData = {
        ...message,
        timestamp: Date.now(),
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      };
      
      const messageRef = await this.db.collection("tribeMessages").add(messageData);
      
      // Get user details for response
      const userDoc = await this.db.collection("users").doc(message.userId).get();
      const userData = userDoc.exists ? userDoc.data() : null;
      
      return {
        id: messageRef.id,
        ...messageData,
        timestamp: messageData.timestamp,
        user: userData
      };
    } catch (error) {
      console.error("Error creating tribe message:", error);
      throw error;
    }
  }
  async getUpcomingContent(): Promise<any[]> { return []; }
  async getUserRecommendations(userId: string): Promise<any[]> { return []; }
  async createRecommendation(recommendation: any): Promise<any> { throw new Error("Not implemented"); }
  async createReferral(referral: any): Promise<any> { throw new Error("Not implemented"); }
  async getReferralByCode(code: string): Promise<any> { return undefined; }
  async getUserReferrals(userId: string): Promise<any[]> { return []; }
  async updateReferralStatus(referralId: string, status: string, completedAt?: Date): Promise<void> {}
  async getSubscriptionPlans(): Promise<any[]> { return []; }
  async createSubscriptionPlan(plan: any): Promise<any> { throw new Error("Not implemented"); }
  async getUserSubscription(userId: string): Promise<any> { return undefined; }
  async getPlatformAnalytics(): Promise<any[]> { return []; }
  async updatePlatformAnalytics(analytics: any): Promise<void> {}
  async getExpiringSubscriptions(): Promise<any[]> { return []; }
  async updateSubscriptionRenewal(subscriptionId: string, renewalDate: Date, attempts: number): Promise<void> {}

  // Invitation system operations
  async createTribeInvitation(invitation: any): Promise<any> {
    try {
      const invitationRef = await this.db.collection("tribeInvitations").add({
        ...invitation,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      const invitationDoc = await invitationRef.get();
      return { id: invitationDoc.id, ...invitationDoc.data() };
    } catch (error) {
      console.error("Error creating tribe invitation:", error);
      throw error;
    }
  }

  async getTribeInvitation(token: string): Promise<any> {
    try {
      const invitationSnapshot = await this.db.collection("tribeInvitations")
        .where("invitationToken", "==", token)
        .get();
      
      if (invitationSnapshot.empty) return undefined;
      
      const doc = invitationSnapshot.docs[0];
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error("Error getting tribe invitation:", error);
      return undefined;
    }
  }

  async updateInvitationStatus(invitationId: string, status: string, acceptedUserId?: string): Promise<void> {
    try {
      const updateData: any = { status };
      if (status === "accepted") {
        updateData.acceptedAt = admin.firestore.FieldValue.serverTimestamp();
        if (acceptedUserId) {
          updateData.acceptedUserId = acceptedUserId;
        }
      }
      
      await this.db.collection("tribeInvitations").doc(invitationId).update(updateData);
    } catch (error) {
      console.error("Error updating invitation status:", error);
      throw error;
    }
  }

  async getPendingInvitations(email: string): Promise<any[]> {
    try {
      const invitationsSnapshot = await this.db.collection("tribeInvitations")
        .where("invitedEmail", "==", email)
        .where("status", "==", "pending")
        .get();
      
      return invitationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error("Error getting pending invitations:", error);
      return [];
    }
  }

  async getUserInvitations(userId: string): Promise<any[]> {
    try {
      const invitationsSnapshot = await this.db.collection("tribeInvitations")
        .where("invitedBy", "==", userId)
        .get();
      
      return invitationsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
    } catch (error) {
      console.error("Error getting user invitations:", error);
      return [];
    }
  }

  async updateSubscriptionSplit(subscriptionId: string, splitMethod: string, splitConfiguration: any): Promise<void> {
    try {
      await this.db.collection("subscriptions").doc(subscriptionId).update({
        splitMethod,
        splitConfiguration,
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
    } catch (error) {
      console.error("Error updating subscription split:", error);
      throw error;
    }
  }

  async updatePaymentAmount(subscriptionId: string, userId: string, amount: string): Promise<void> {
    try {
      const paymentsSnapshot = await this.db.collection("payments")
        .where("subscriptionId", "==", subscriptionId)
        .where("userId", "==", userId)
        .get();
      
      const batch = this.db.batch();
      paymentsSnapshot.docs.forEach(doc => {
        batch.update(doc.ref, { 
          amount: amount,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });
      
      await batch.commit();
    } catch (error) {
      console.error("Error updating payment amount:", error);
      throw error;
    }
  }

  async deletePayment(paymentId: string): Promise<void> {
    try {
      await this.db.collection("payments").doc(paymentId).delete();
    } catch (error) {
      console.error("Error deleting payment:", error);
      throw error;
    }
  }

  async deleteSubscription(subscriptionId: string): Promise<void> {
    try {
      await this.db.collection("subscriptions").doc(subscriptionId).delete();
    } catch (error) {
      console.error("Error deleting subscription:", error);
      throw error;
    }
  }

  // Fix tribe member ID method
  async fixTribeMemberUserId(tribeId: string, oldUserId: string, newUserId: string): Promise<void> {
    // console.log(`Fixing tribe ${tribeId}: ${oldUserId} -> ${newUserId}`);
    
    try {
      // Update the tribe document's memberIds array
      const tribeRef = this.db.collection('tribes').doc(tribeId);
      const tribeDoc = await tribeRef.get();
      
      if (tribeDoc.exists) {
        const tribeData = tribeDoc.data();
        if (tribeData && tribeData.memberIds && Array.isArray(tribeData.memberIds)) {
          const updatedMemberIds = tribeData.memberIds.map((id: string) => 
            id === oldUserId ? newUserId : id
          );
          
          await tribeRef.update({
            memberIds: updatedMemberIds,
            updatedAt: new Date()
          });
          
          // console.log(`Updated tribe memberIds: ${JSON.stringify(updatedMemberIds)}`);
        }
      }
      
      // Update tribe members subcollection
      const membersSnapshot = await tribeRef.collection('members')
        .where('userId', '==', oldUserId)
        .get();
      
      // console.log(`Found ${membersSnapshot.docs.length} member documents to update`);
      
      for (const memberDoc of membersSnapshot.docs) {
        await memberDoc.ref.update({
          userId: newUserId
        });
        // console.log(`Updated member document ${memberDoc.id}`);
      }
      
      // console.log(`Successfully fixed tribe member ID from ${oldUserId} to ${newUserId}`);
      
    } catch (error) {
      console.error('Error fixing tribe member ID:', error);
      throw error;
    }
  }

  // 1. Add missing methods to class SimpleFirestoreStorage
  async updateTribeSubscriptions(tribeId: string, subscriptions: string[]): Promise<void> {
    // Stub implementation
    return;
  }
  async updatePaymentStatus(paymentId: string, status: string, stripePaymentIntentId?: string): Promise<void> {
    // Stub implementation
    return;
  }

  // Recharge operations
  async createRecharge(rechargeData: any): Promise<any> {
    try {
      const rechargeRef = await this.db.collection("recharges").add({
        ...rechargeData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      const rechargeDoc = await rechargeRef.get();
      return { id: rechargeDoc.id, ...rechargeDoc.data() };
    } catch (error) {
      console.error("Error creating recharge:", error);
      throw error;
    }
  }

  // Recharge plans operations
  async createRechargePlan(planData: { othervalue: string; amount: number; operator_code: string; logo: string,service_plan:string,duration:string }): Promise<any> {
    try {
      const planRef = await this.db.collection("recharge_plans").add({
        ...planData,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      const planDoc = await planRef.get();
      return { id: planDoc.id, ...planDoc.data() };
    } catch (error) {
      console.error("Error creating recharge plan:", error);
      throw error;
    }
  }

  async getRechargePlans(): Promise<any[]> {
    try {
      const snapshot = await this.db.collection("recharge_plans").get();
      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error("Error getting recharge plans:", error);
      throw error;
    }
  }
}
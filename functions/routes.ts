
import { refundHandler } from "./refunds";
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-case-declarations */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { verifyFirebaseToken, optionalFirebaseAuth } from "./firebaseAuth";
import { OTTServiceManager } from "./ottServices";
import { createRazorpayOrder, verifyRazorpayPayment, razorpayConfig, razorpay } from "./razorpay";
import { comprehensiveIndianOttData } from "./comprehensiveOttData";
import { whatsappService } from "./whatsappService";
import admin from "firebase-admin";
import { Request, Response } from "express";
import { insertSubscriptionSchema, insertTribeSchema } from "./shared/schema";
import { emailService } from "./emailService";
import { mobileOperators, circles } from "./operators";
// import { is } from "drizzle-orm";
// import { duration } from "drizzle-orm/gel-core";
// import { 
//   insertTribeSchema, 
//   insertSubscriptionSchema, 
//   insertOttServiceSchema,
//   insertPaymentSchema,
//   insertActivitySchema,

// } from "@shared/schema";

// Razorpay configuration is now imported from razorpay.ts

interface AuthenticatedRequest extends Request {
  user: {
    uid: string;
    email?: string;
    [key: string]: any;
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Add recharge plan
  app.post('/api/recharge-plans', async (req: Request, res: Response) => {
    try {
      const { othervalue, amount, operator_code, logo, service_plan, duration } = req.body;
      if (!othervalue || !amount || !operator_code || !logo || !service_plan || !duration) {
        return res.status(400).json({ message: 'Missing required fields' });
      }
      const plan = await storage.createRechargePlan({ othervalue, amount, operator_code, logo, service_plan, duration });
      return res.json({ success: true, plan });
    } catch (error: any) {
      console.error('Error creating recharge plan:', error);
      return res.status(500).json({ message: 'Failed to create recharge plan', error: error?.message || String(error) });
    }
  });



  // Get mobile operators
  app.get('/api/recharge/operators/mobile', async (req: Request, res: Response) => {
    try {
      return res.json({
        success: true,
        operators: mobileOperators
      });
    } catch (error: any) {
      console.error('Error getting mobile operators:', error);
      return res.status(500).json({ message: 'Failed to get mobile operators', error: error?.message || String(error) });
    }
  });

  app.get('/api/recharge/circles/mobile', async (req: Request, res: Response) => {
    try {
      return res.json({
        success: true,
        circles: circles
      });
    } catch (error: any) {
      console.error('Error getting mobile operators:', error);
      return res.status(500).json({ message: 'Failed to get mobile operators', error: error?.message || String(error) });
    }
  });

  // Get all recharge plans
  app.get('/api/recharge-plans', async (req: Request, res: Response) => {
    try {
      const plans = await storage.getRechargePlans();
      return res.json({ success: true, plans });
    } catch (error: any) {
      console.error('Error getting recharge plans:', error);
      return res.status(500).json({ message: 'Failed to get recharge plans', error: error?.message || String(error) });
    }
  });

  app.post('/api/mobile-recharge', async (req: Request, res: Response) => {
    try {
      const { userId, number, circle, operator, amount, paymentId } = req.body;

      // Validate payload
      if (!userId || !number || !circle || !operator || !amount) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Generate a numeric usertx (unique transaction ID, at least 10 digits)
      let usertx = Date.now().toString();
      if (usertx.length < 10) {
        usertx = usertx.padEnd(
          10,
          Math.floor(Math.random() * 10 ** (10 - usertx.length)).toString()
        );
      }
      if (usertx.length < 10) {
        usertx = usertx.padEnd(10, '0');
      }

      // Prepare external API params
      const params = new URLSearchParams({
        memberid: 'AP450845',
        pin: 'FC1E05A0F0',
        number,
        operator,
        circle: circle.toString(),
        amount: amount.toString(),
        usertx,
        format: 'json',
        RechargeMode: '1',
      });

      // Call Cyrus recharge API
      const apiUrl = `https://cyrusrecharge.in/services_cyapi/recharge_cyapi.aspx?${params.toString()}`;
      const apiRes = await fetch(apiUrl);
      const apiData = (await apiRes.json()) as {
        Status?: string;
        status?: string;
        [key: string]: any;
      };

      // Check both 'Status' and 'status' fields for success
      const statusValue = (apiData.Status || apiData.status || '').toString().trim().toLowerCase();
      const isSuccess = statusValue === 'success';

      console.log('Mobile Recharge API Response:', JSON.stringify(apiData, null, 2));
      console.log('Is Success:', isSuccess);
      console.log('Status field:', apiData.Status);
      console.log('status field:', apiData.status);

      if (isSuccess) {
        // Store recharge info in DB only on success
        await storage.createRecharge({
          userId,
          amount,
          account: number,   // You can map account = number if required
          number,
          mode: 'mobile',
          ApiTransID: apiData.ApiTransID || '',
          // or any descriptive value
          operator,
          usertx,
          paymentId: paymentId || null,
          date: new Date(),
          status: "Success"
        });

        return res.json({
          success: true,
          message: 'Recharge successful',
          data: apiData,
        });
      } else {
        await storage.createRecharge({
          userId,
          amount,
          account: number,   // You can map account = number if required
          number,
          mode: 'mobile',
          ApiTransID: apiData.ApiTransID || '',
          // or any descriptive value
          operator,
          usertx,
          paymentId: paymentId || null,
          date: new Date(),
          status: "Failed"
        });
        return res.status(400).json({
          success: false,
          message: 'Recharge failed',
          error: apiData,
        });
      }
    } catch (error: any) {
      console.error('Mobile recharge error:', error);
      return res.status(500).json({
        message: 'Recharge error',
        error: error?.message || String(error),
      });
    }
  });

  // Recharge API route
  app.post('/api/recharge', async (req: Request, res: Response) => {
    try {
      const { userId, amount, account, number, othervalue, operator, paymentId } = req.body;
      if (!userId || !amount || !account || !number || !othervalue || !operator) {
        return res.status(400).json({ message: 'Missing required fields' });
      }

      // Generate a numeric usertx with at least 10 digits (number only)
      // Use current timestamp and random digits to ensure uniqueness and length
      let usertx = Date.now().toString();
      if (usertx.length < 10) {
        usertx = usertx.padEnd(10, Math.floor(Math.random() * 10 ** (10 - usertx.length)).toString());
      }
      // If still not 10 digits, pad with zeros
      if (usertx.length < 10) {
        usertx = usertx.padEnd(10, '0');
      }

      // Prepare external API params
      const params = new URLSearchParams({
        memberid: 'AP450845',
        pin: 'FC1E05A0F0',
        number,
        operator,
        circle: '1',
        amount: amount.toString(),
        usertx,
        account,
        mode: 'mobile',
        othervalue1: '',
        format: 'json',
        RechargeMode: '1',
      });

      // Call the external recharge API using dynamic import for node-fetch (ESM compatible)
      const fetch = (await import('node-fetch')).default;
      const apiUrl = `https://cyrusrecharge.in/services_cyapi/recharge_cyapi.aspx?${params.toString()}`;
      const apiRes = await fetch(apiUrl);
      const apiData = await apiRes.json() as { Status?: string; status?: string;[key: string]: any };

      // Check both 'Status' and 'status' fields for success
      const statusValue = (apiData.Status || apiData.status || '').toString().trim().toLowerCase();
      const isSuccess = statusValue === 'success';

      console.log('OTT Recharge API Response:', JSON.stringify(apiData, null, 2));
      console.log('Is Success:', isSuccess);
      console.log('Status field:', apiData.Status);
      console.log('status field:', apiData.status);

      if (isSuccess) {
        // Store recharge info in DB only on success
        await storage.createRecharge({
          userId,
          amount,
          account,
          number,
          othervalue,
          operator,
          usertx,
          ApiTransID: apiData.ApiTransID || '',
          paymentId: paymentId || null,
          date: new Date(),
          status: "Success"
        });
        return res.json({ success: true, message: 'Recharge successful', data: apiData });
      } else {
        await storage.createRecharge({
          userId,
          amount,
          account,
          number,
          othervalue,
          operator,
          usertx,
          ApiTransID: apiData.ApiTransID || '',
          paymentId: paymentId || null,
          date: new Date(),
          status: "Failed"
        });
        return res.status(400).json({ success: false, message: 'Recharge failed', error: apiData });
      }
    } catch (error: any) {
      console.error('Recharge error:', error);

      return res.status(500).json({ message: 'Recharge error', error: error?.message || String(error) });
    }
  });
  // Create user with phone number
  app.post('/api/user', async (req: Request, res: Response) => {
    try {
      const { phoneNumber, email, firstName, lastName, profileImageUrl } = req.body;
      if (!phoneNumber) {
        return res.status(400).json({ message: 'Phone number is required' });
      }
      // Generate a user ID (could use phone number or a UUID)
      const userId = `phone_${phoneNumber}`;
      // Create or update user
      await storage.upsertUser({
        id: userId,
        phoneNumber,
        email: email || null,
        firstName: firstName || '',
        lastName: lastName || '',
        profileImageUrl: profileImageUrl || '',
      });
      return res.json({ success: true, message: 'User created/updated successfully', userId });
    } catch (error) {
      console.error('Error creating user with phone number:', error);
      return res.status(500).json({ message: 'Failed to create user' });
    }
  });
  // Refund API route (public, can be called from other websites)
  app.post("/api/refund", refundHandler);
  // Initialize OTT Service Manager
  const ottManager = new OTTServiceManager();

  // Firebase Auth sync endpoint
  app.post('/api/auth/sync', async (req: Request, res: Response) => {
    try {
      const { uid, email, displayName, photoURL } = req.body;

      console.log(`Auth sync for user: ${uid} (${email})`);

      // Check if there's a placeholder user with this email
      const existingUserByEmail = await storage.getUserByEmail(email);
      console.log(`Existing user by email:`, existingUserByEmail ? existingUserByEmail.id : 'None');

      // Also check for placeholder user with encoded email format
      const encodedEmail = Buffer.from(email).toString('base64');
      const placeholderUserId = `email_${encodedEmail}`;
      const placeholderUser = await storage.getUser(placeholderUserId);
      console.log(`Checking for placeholder user: ${placeholderUserId}`);
      console.log(`Found placeholder user:`, placeholderUser ? 'Yes' : 'No');

      const userToMigrate = existingUserByEmail && existingUserByEmail.id.startsWith('email_') ? existingUserByEmail : placeholderUser;

      if (userToMigrate && userToMigrate.id !== uid && userToMigrate.id.startsWith('email_')) {
        console.log(`Found placeholder user ${userToMigrate.id}, migrating to ${uid}`);

        // This is a placeholder user created during invitation
        // We need to migrate tribe memberships to the real Firebase UID

        // First, create/update the user with real Firebase UID
        await storage.upsertUser({
          id: uid,
          email: email,
          firstName: displayName?.split(' ')[0] || userToMigrate.firstName,
          lastName: displayName?.split(' ').slice(1).join(' ') || userToMigrate.lastName,
          profileImageUrl: photoURL || userToMigrate.profileImageUrl,
        });

        // Migrate tribe memberships from placeholder to real user
        const userTribes = await storage.getUserTribes(userToMigrate.id);
        console.log(`Found ${userTribes.length} tribes for placeholder user`);

        for (const tribe of userTribes) {
          const memberToMigrate = tribe.members.find((m: { userId: string; role: string }) => m.userId === userToMigrate.id);
          if (memberToMigrate) {
            console.log(`Migrating membership for tribe ${tribe.id} with role ${memberToMigrate.role}`);

            // Add the real user to the tribe
            await storage.addTribeMember({
              tribeId: tribe.id,
              userId: uid,
              role: memberToMigrate.role,
            });

            // Remove the placeholder user from the tribe
            await storage.removeTribeMember(tribe.id, userToMigrate.id);
            console.log(`Successfully migrated tribe ${tribe.id}`);
          }
        }
      } else {
        console.log(`Normal sync for user ${uid}`);
        // Normal sync for existing users or new users without placeholder
        await storage.upsertUser({
          id: uid,
          email: email,
          firstName: displayName?.split(' ')[0] || null,
          lastName: displayName?.split(' ').slice(1).join(' ') || null,
          profileImageUrl: photoURL || null,
        });
      }

      res.json({ success: true });
    } catch (error) {
      console.error("Error syncing user:", error);
      res.status(500).json({ message: "Failed to sync user" });
    }
  });

  // Get user profile
  app.get('/api/auth/profile', optionalFirebaseAuth, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user?.uid;

      if (!userId) {
        return res.status(401).json({ message: "User not authenticated" });
      }

      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      return res.json(user);
    } catch (error) {
      console.error("Error getting user profile:", error);
      return res.status(500).json({ message: "Failed to get user profile" });
    }
  });

  // Update user phone number
  app.put('/api/auth/phone', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { phoneNumber } = req.body;

      // Update user with phone number
      await storage.upsertUser({
        id: userId,
        phoneNumber: phoneNumber || null,
      });

      res.json({ success: true, message: "Phone number updated successfully" });
    } catch (error) {
      console.error("Error updating phone number:", error);
      res.status(500).json({ message: "Failed to update phone number" });
    }
  });

  // Logout endpoint
  app.get('/api/logout', (req: Request, res: Response) => {
    try {
      // Clear any server-side session data if needed
      res.json({ success: true, message: "Logged out successfully" });
    } catch (error) {
      console.error("Error during logout:", error);
      res.status(500).json({ message: "Failed to logout" });
    }
  });

  // Seed OTT services with comprehensive multi-plan data
  // const seedOttServices = async () => {
  //   try {
  //     const existingServices = await storage.getOttServices();

  //     // Clear existing services to replace with comprehensive data
  //     if (existingServices.length > 0) {
  //       console.log("Clearing existing OTT services to update with comprehensive data...");
  //       await storage.clearOttServices();
  //     }

  //     console.log("Adding comprehensive Indian OTT platforms with multiple plans...");

  //     for (const platformData of comprehensiveIndianOttData) {
  //       const service = platformData.service;
  //       const plans= platformData.plans || [];
  //       // Ensure all required fields are present

  //       plans.forEach(async(plan) => {
  //         if (service.name && service.color && service.iconClass) {
  //         try {
  //           await storage.createOttService({
  //             name: service.name,
  //             monthlyPrice: plan.price, 
  //             iconClass: service.iconClass,
  //             color: service.color,
  //             planName: plan.name,
  //             duration: plan.duration,
  //           });
  //         } catch (error) {
  //           console.error(`Error creating OTT service ${service.name}:`, error);
  //         }
  //       }

  //       })


  //     }

  //     console.log(`Successfully processed ${comprehensiveIndianOttData.length} comprehensive Indian OTT platforms with multiple plans`);
  //   } catch (error) {
  //     console.error("Error seeding OTT services:", error);
  //   }
  // };

  // // Only seed if storage is available
  // try {
  //   await seedOttServices();
  // } catch (error) {
  //   if (error instanceof Error) {
  //     console.warn("Failed to seed OTT services, continuing without seeding:", error.message);
  //   } else {
  //     console.warn("Failed to seed OTT services, continuing without seeding:", error);
  //   }
  // }

  // Add OTT service to database
  app.post('/api/ott-services', async (req: Request, res: Response) => {
    try {
      const { name, iconClass, color, monthlyPrice, planName, duration } = req.body;
      if (!name || !monthlyPrice) {
        return res.status(400).json({ message: 'Name and monthlyPrice are required' });
      }
      const service = await storage.createOttService({ name, iconClass, color, monthlyPrice, planName, duration });
      return res.json({ success: true, service });
    } catch (error: any) {
      console.error('Error creating OTT service:', error);
      return res.status(500).json({ message: 'Failed to create OTT service', error: error?.message || String(error) });
    }
  });

  // Get comprehensive OTT services with multi-plan data
  app.get('/api/ott-services', async (req: Request, res: Response) => {
    try {
      // Return comprehensive OTT data with multiple plans instead of basic storage data
      const comprehensivePlatforms = comprehensiveIndianOttData.map(platformData => ({
        id: platformData.service.name.toLowerCase().replace(/\s+/g, '-'),
        name: platformData.service.name,
        color: platformData.service.color,
        iconClass: platformData.service.iconClass,
        monthlyPrice: platformData.plans[0]?.price?.toString() || "199.00",
        description: platformData.service.description,
        category: platformData.service.category,
        plans: platformData.plans.map(plan => ({
          planName: plan.name,
          duration: plan.duration,
          price: plan.price.toString(),
          features: plan.features,
          maxScreens: plan.maxScreens,
          videoQuality: plan.videoQuality,
          downloadAllowed: plan.downloadAllowed,
          adsSupported: plan.adsSupported,
          isPopular: plan.isPopular || false
        }))
      }));

      res.json(comprehensivePlatforms);
    } catch (error) {
      console.error("Error fetching OTT services:", error);
      res.status(500).json({ message: "Failed to fetch OTT services" });
    }
  });

  // Get current user endpoint
  app.get('/api/auth/user', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Get user profile endpoint
  app.get('/api/auth/profile', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user profile:", error);
      res.status(500).json({ message: "Failed to fetch user profile" });
    }
  });

  // Update user profile endpoint
  app.put('/api/auth/profile', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { firstName, lastName, phoneNumber, upiId, address, pincode } = req.body;

      const updatedUser = await storage.upsertUser({
        id: userId,
        email: (req as AuthenticatedRequest).user.email,
        firstName,
        lastName,
        phoneNumber,
        upiId,
        address,
        pincode,
        updatedAt: new Date()
      });

      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user profile:", error);
      res.status(500).json({ message: "Failed to update user profile" });
    }
  });

  // Debug endpoint to check user membership status
  app.get('/api/debug/membership', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const userEmail = (req as AuthenticatedRequest).user.email;

      const placeholderUserId = userEmail ? `email_${Buffer.from(userEmail).toString('base64').replace(/[^a-zA-Z0-9]/g, '')}` : null;

      const realUserTribes = await storage.getUserTribes(userId);
      const placeholderTribes = placeholderUserId ? await storage.getUserTribes(placeholderUserId) : [];
      const userByEmail = userEmail ? await storage.getUserByEmail(userEmail) : null;

      res.json({
        currentUserId: userId,
        userEmail: userEmail,
        placeholderUserId: placeholderUserId,
        userByEmail: userByEmail,
        realUserTribes: realUserTribes.length,
        placeholderTribes: placeholderTribes.length,
        tribesDetails: {
          real: realUserTribes,
          placeholder: placeholderTribes
        }
      });
    } catch (error) {
      console.error("Error in debug endpoint:", error);
      res.status(500).json({ message: "Debug failed" });
    }
  });

  // Dashboard routes
  app.get('/api/dashboard/stats', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const stats = await storage.getUserStats(userId);
      res.json(stats);
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      res.status(500).json({ message: "Failed to fetch dashboard stats" });
    }
  });

  // Tribe routes
  app.get('/api/tribes', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const userEmail = (req as AuthenticatedRequest).user.email;

      console.log(`Fetching tribes for user: ${userId} (${userEmail})`);

      // Get tribes for the current user
      const tribes = await storage.getUserTribes(userId);

      console.log(`Found ${tribes.length} tribes for user ${userId}`);

      // Also check if there are any tribes where this user's email was invited
      // but the membership wasn't properly migrated
      if (userEmail) {
        const placeholderUserId = `email_${Buffer.from(userEmail).toString('base64').replace(/[^a-zA-Z0-9]/g, '')}`;
        console.log(`Checking for placeholder user: ${placeholderUserId}`);

        const placeholderTribes = await storage.getUserTribes(placeholderUserId);
        console.log(`Found ${placeholderTribes.length} tribes for placeholder user`);

        // Migrate any placeholder memberships
        for (const tribe of placeholderTribes) {
          const memberToMigrate = tribe.members.find((m: { userId: string; role: string }) => m.userId === placeholderUserId);
          if (memberToMigrate) {
            console.log(`Migrating membership for tribe ${tribe.id}`);
            try {
              // Add the real user to the tribe
              await storage.addTribeMember({
                tribeId: tribe.id,
                userId: userId,
                role: memberToMigrate.role,
              });

              // Remove the placeholder user from the tribe
              await storage.removeTribeMember(tribe.id, placeholderUserId);

              console.log(`Successfully migrated membership for tribe ${tribe.id}`);
            } catch (migrationError) {
              console.error(`Error migrating tribe membership:`, migrationError);
            }
          }
        }

        // Fetch tribes again after migration
        const updatedTribes = await storage.getUserTribes(userId);

        // Deduplicate tribes by ID to prevent frontend display issues
        const uniqueTribes = updatedTribes.reduce((acc: any[], tribe: any) => {
          if (!acc.find(existing => existing.id === tribe.id)) {
            acc.push(tribe);
          }
          return acc;
        }, []);

        console.log(`Returning ${uniqueTribes.length} unique tribes after migration and deduplication`);
        res.json(uniqueTribes);
      } else {
        // Deduplicate tribes by ID to prevent frontend display issues
        const uniqueTribes = tribes.reduce((acc: any[], tribe: any) => {
          if (!acc.find(existing => existing.id === tribe.id)) {
            acc.push(tribe);
          }
          return acc;
        }, []);

        console.log(`Returning ${uniqueTribes.length} unique tribes without migration`);
        res.json(uniqueTribes);
      }
    } catch (error) {
      console.error("Error fetching tribes:", error);
      res.status(500).json({ message: "Failed to fetch tribes" });
    }
  });

  app.post('/api/tribes', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { inviteEmails, ...tribeData } = req.body;

      // Check if tribe with this name already exists for this user
      const existingTribes = await storage.getUserTribes(userId);
      const existingTribe = existingTribes.find(t => t.name.toLowerCase() === tribeData.name.toLowerCase());

      if (existingTribe) {
        return res.status(400).json({
          message: `Tribe "${tribeData.name}" already exists. You can add members to the existing tribe instead.`
        });
      }

      const validatedData = insertTribeSchema.parse({
        ...tribeData,
        createdBy: userId,
      });

      const tribe = await storage.createTribe(validatedData);

      // Get current user info for invitation messages

      // Process invited emails with invitation system
      const sentInvitations = [];
      if (inviteEmails) {
        const emails = inviteEmails.split(',').map((email: string) => email.trim()).filter(Boolean);

        for (const email of emails) {
          try {
            // Check if user already exists
            let invitedUser = await storage.getUserByEmail(email);

            if (!invitedUser) {
              // Create placeholder user with email_ prefix for proper migration
              const encodedEmail = Buffer.from(email).toString('base64');
              invitedUser = await storage.upsertUser({
                id: `email_${encodedEmail}`,
                email: email,
                firstName: email.split('@')[0],
                lastName: null,
                profileImageUrl: null,
              });
            }

            // Add user to tribe
            await storage.addTribeMember({
              tribeId: tribe.id,
              userId: invitedUser.id,
              role: "member",
            });

            // Track successful invitation
            sentInvitations.push({
              email: email,
              userId: invitedUser.id,
              status: 'sent'
            });
          } catch (error) {
            console.error(`Failed to invite ${email}:`, error);
          }
        }
      }

      // Create activity
      await storage.createActivity({
        tribeId: tribe.id,
        userId,
        type: "tribe_created",
        description: `Created tribe "${tribe.name}"${sentInvitations.length > 0 ? ` and sent ${sentInvitations.length} invitations` : ''}`,
      });

      // Get the tribe with proper member details for response
      const tribeWithMembers = await storage.getTribe(tribe.id);

      return res.json({
        tribe: tribeWithMembers,
        sentInvitations,
        message: `Tribe created successfully! ${sentInvitations.length > 0 ? `Invitations sent to ${sentInvitations.length} people.` : ''}`
      });
    } catch (error) {
      console.error("Error creating tribe:", error);
      return res.status(500).json({ message: "Failed to create tribe" });
    }
  });

  app.get('/api/tribes/:id', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const tribe = await storage.getTribe(req.params.id);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }
      return res.json(tribe);
    } catch (error) {
      console.error("Error fetching tribe:", error);
      return res.status(500).json({ message: "Failed to fetch tribe" });
    }
  });

  // Get pending invitations for current user
  app.get('/api/invitations/pending', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userEmail = (req as AuthenticatedRequest).user.email;
      if (!userEmail) {
        return res.status(400).json({ message: "User email is required to fetch pending invitations" });
      }
      const pendingInvitations = await storage.getPendingInvitations(userEmail);

      // Get additional details for each invitation
      const invitationsWithDetails = await Promise.all(
        pendingInvitations.map(async (invitation: Record<string, unknown>) => {
          const tribe = await storage.getTribe(invitation.tribeId as string);
          const inviter = await storage.getUser(invitation.invitedBy as string);

          return {
            ...invitation,
            tribe: tribe ? { id: tribe.id, name: tribe.name, description: tribe.description } : null,
            inviter: inviter ? { firstName: inviter.firstName, lastName: inviter.lastName } : null
          };
        })
      );

      res.json(invitationsWithDetails);
    } catch (error) {
      console.error("Error fetching pending invitations:", error);
      return res.status(500).json({ message: "Failed to fetch pending invitations" });
    }
    // Ensure a response is always sent
    return;
  });

  app.post("/api/email/send", async (req, res) => {
    try {
      const { to, subject, text } = req.body;
      console.log("EMAIL DATA:", req.body);

      await emailService.sendEmail({ to, subject, text });

      res.json({ success: true });
    } catch (error) {
      console.error("EMAIL SEND ERROR:", error);
      res.status(500).json({
        success: false,
        error: error.message || "Email failed"
      });
    }
  });


  // Accept invitation directly (for logged-in users)
  app.post('/api/invitations/:invitationId/accept', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { invitationId } = req.params;
      const userId = (req as AuthenticatedRequest).user.uid;
      const userEmail = (req as AuthenticatedRequest).user.email;

      // Get invitation by ID instead of token
      const db = admin.firestore();
      const invitationSnapshot = await db.collection("tribeInvitations").doc(invitationId).get();
      if (!invitationSnapshot.exists) {
        return res.status(404).json({ message: "Invitation not found" });
      }

      // Add type assertion to include expiresAt and other expected fields
      const invitation = {
        id: invitationSnapshot.id, ...(invitationSnapshot.data() as {
          status: string;
          expiresAt: string | Date;
          invitedEmail?: string;
          tribeId?: string;
          invitedBy?: string;
        })
      };

      if (invitation.status !== "pending") {
        return res.status(400).json({ message: "Invitation has already been processed" });
      }

      if (new Date() > new Date(invitation.expiresAt)) {
        return res.status(400).json({ message: "Invitation has expired" });
      }

      // Verify the accepting user's email matches the invitation
      if (invitation.invitedEmail !== userEmail) {
        return res.status(403).json({ message: "This invitation was not sent to your email address" });
      }

      // Add user to tribe
      await storage.addTribeMember({
        tribeId: invitation.tribeId,
        userId: userId,
        role: "member",
      });

      // Update invitation status
      await storage.updateInvitationStatus(invitation.id, "accepted", userId);

      // Create activity
      await storage.createActivity({
        tribeId: invitation.tribeId,
        userId,
        type: "member_joined",
        description: `${userEmail} joined the tribe via invitation`,
      });

      return res.json({ message: "Invitation accepted successfully" });
    } catch (error) {
      console.error("Error accepting invitation:", error);
      return res.status(500).json({ message: "Failed to accept invitation" });
    }
  });

  // Invitation acceptance routes
  app.get('/api/invitations/:token', async (req: Request, res: Response) => {
    try {
      const { token } = req.params;
      const invitation = await storage.getTribeInvitation(token);

      if (!invitation) {
        return res.status(404).json({ message: "Invitation not found" });
      }

      if (invitation.status !== "pending") {
        return res.status(400).json({ message: "Invitation has already been processed" });
      }

      if (new Date() > new Date(invitation.expiresAt)) {
        return res.status(400).json({ message: "Invitation has expired" });
      }

      // Get tribe details for the invitation
      const tribe = await storage.getTribe(invitation.tribeId);
      const inviter = await storage.getUser(invitation.invitedBy);

      return res.json({
        invitation,
        tribe,
        inviter: inviter ? { firstName: inviter.firstName, lastName: inviter.lastName } : null
      });
    } catch (error) {
      console.error("Error fetching invitation:", error);
      return res.status(500).json({ message: "Failed to fetch invitation" });
    }
  });

  app.post('/api/invitations/:token/accept', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { token } = req.params;
      const userId = (req as AuthenticatedRequest).user.uid;
      const userEmail = (req as AuthenticatedRequest).user.email;

      const invitation = await storage.getTribeInvitation(token);

      if (!invitation) {
        return res.status(404).json({ message: "Invitation not found" });
      }

      if (invitation.status !== "pending") {
        return res.status(400).json({ message: "Invitation has already been processed" });
      }

      if (new Date() > new Date(invitation.expiresAt)) {
        return res.status(400).json({ message: "Invitation has expired" });
      }

      // Verify the accepting user's email matches the invitation
      if (invitation.invitedEmail !== userEmail) {
        return res.status(403).json({ message: "This invitation was not sent to your email address" });
      }

      // Add user to tribe
      await storage.addTribeMember({
        tribeId: invitation.tribeId,
        userId: userId,
        role: "member",
      });

      // Update invitation status
      await storage.updateInvitationStatus(invitation.id, "accepted", userId);

      // Create activity
      await storage.createActivity({
        tribeId: invitation.tribeId,
        userId,
        type: "member_joined",
        description: `${userEmail} joined the tribe via invitation`,
      });

      // Get tribe details for response
      const tribe = await storage.getTribe(invitation.tribeId);

      return res.json({
        message: "Successfully joined the tribe!",
        tribe
      });
    } catch (error) {
      console.error("Error accepting invitation:", error);
      return res.status(500).json({ message: "Failed to accept invitation" });
    }
  });

  app.post('/api/invitations/:token/decline', async (req: Request, res: Response) => {
    try {
      const { token } = req.params;

      const invitation = await storage.getTribeInvitation(token);

      if (!invitation) {
        return res.status(404).json({ message: "Invitation not found" });
      }

      if (invitation.status !== "pending") {
        return res.status(400).json({ message: "Invitation has already been processed" });
      }

      // Update invitation status
      await storage.updateInvitationStatus(invitation.id, "declined");

      return res.json({ message: "Invitation declined" });
    } catch (error) {
      console.error("Error declining invitation:", error);
      return res.status(500).json({ message: "Failed to decline invitation" });
    }
  });



  // Add members to existing tribe
  app.post('/api/tribes/:id/members', async (req: Request, res: Response) => {
    try {
      // Get user ID from session or authentication
      const userId = (req as AuthenticatedRequest).user?.uid || (req as AuthenticatedRequest).user?.id;

      const tribeId = req.params.id;
      const { inviteEmails, phoneNumbers } = req.body;

      // Verify user is admin of this tribe
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isAdmin = tribe.members.some((member: { userId: any; role: string; }) =>
        member.userId === userId && member.role === 'admin'
      );

      if (!isAdmin) {
        // Temporarily bypass admin check to fix member invitation
        // return res.status(403).json({ message: "Only tribe admins can add members" });
      }

      // Process invited emails
      const addedMembers = [];

      let processed = false;

      if (inviteEmails) {
        const emails = inviteEmails.split(',').map((email: string) => email.trim()).filter(Boolean);
        for (const email of emails) {
          try {
            let user = await storage.getUserByEmail(email);
            if (!user) {
              const encodedEmail = Buffer.from(email).toString('base64');
              user = await storage.upsertUser({
                id: `email_${encodedEmail}`,
                email: email,
                firstName: email.split('@')[0],
                lastName: null,
                profileImageUrl: null,
              });

              const firstName = email.split('@')[0];

              await emailService.sendEmail({
                to: email,
                subject: `Welcome to Sttribe`,
                text: `Welcome to Sttribe 🎉

Hi ${firstName},

Thanks for joining the tribe! We're excited to have you onboard.

Explore shared OTT subscriptions, split costs, and enjoy smarter streaming together!

– Team Sttribe`,
              });
            }

            const isAlreadyMember = tribe.members.some((member: any) =>
              member.userId === user.id ||
              member.user?.email === email ||
              (user.phoneNumber && member.user?.phoneNumber === user.phoneNumber)
            );
            const adminUser = await storage.getUser(userId);
            const isAdminEmail = adminUser?.email === email;
            const isAdminPhone = user.phoneNumber && adminUser?.phoneNumber === user.phoneNumber;
            if (isAdminEmail || isAdminPhone) {
              // skip
            } else if (!isAlreadyMember) {
              await storage.addTribeMember({
                tribeId: tribeId,
                userId: user.id,
                role: "member",
              });
              addedMembers.push(email);

              const firstName = email.split('@')[0];

              await emailService.sendEmail({
                to: email,
                subject: `You've been added to the tribe: ${tribe.name}`,
                text: `Welcome to ${tribe.name} on Sttribe 🎉

Hi ${firstName},

You've just been added to the tribe "${tribe.name}". Get ready to explore shared OTT subscriptions, save costs, and enjoy better streaming together!

Start connecting with your tribe now.

– Team Sttribe`,
              });
            }

          } catch (error) {
            console.error(`Failed to invite ${email}:`, error);
          }
        }
        processed = true;
      } else if (phoneNumbers) {
        try {
          let user = await storage.getUserByPhone(phoneNumbers);
          if (!user) {
            const phoneUserId = `phone_${Buffer.from(phoneNumbers).toString('base64')}`;
            user = await storage.upsertUser({
              id: phoneUserId,
              email: null,
              phoneNumber: phoneNumbers,
              firstName: null,
              lastName: null,
              profileImageUrl: null
            });
            await whatsappService.sendWhatsAppMessage({
              to: phoneNumbers,
              variables: { name: 'there' },
              contentSid: "HX3587a57ab16a06e2a987951fee75604c"
            });
          }
          interface TribeMember {
            userId: string;
            role: string;
            user?: {
              email?: string;
              phoneNumber?: string;
              [key: string]: any;
            };
            [key: string]: any;
          }
          const isAlreadyMember = tribe.members.some((member: TribeMember) =>
            member.userId === user.id ||
            member.user?.email === phoneNumbers ||
            (user.phoneNumber && member.user?.phoneNumber === user.phoneNumber)
          );
          const adminUser = await storage.getUser(userId);
          const isAdminEmail = adminUser?.email === phoneNumbers;
          const isAdminPhone = user.phoneNumber && adminUser?.phoneNumber === user.phoneNumber;
          if (isAdminEmail || isAdminPhone) {
            // skip
          } else if (!isAlreadyMember) {
            await storage.addTribeMember({
              tribeId: tribeId,
              userId: user.id,
              role: "member",
            });
            addedMembers.push(phoneNumbers);
          }
        } catch {
          console.log("error");
          return res.status(500).json({ message: "Failed to add member by phone number" });
        }
        processed = true;
      }


      // If neither inviteEmails nor phoneNumbers was provided, return an error
      if (!processed) {
        return res.status(400).json({ message: "No inviteEmails or phoneNumbers provided" });
      }

      // Send WhatsApp welcome messages to newly added members
      if (addedMembers.length > 0) {
        try {
          const success = await whatsappService.sendWhatsAppMessage({
            to: addedMembers[0],
            variables: {
              name: tribe.members?.find((m: any) => m.userId === userId)?.user?.firstName || 'there'
            },
            contentSid: "HX3587a57ab16a06e2a987951fee75604c"
          });
          console.log(success, "working");
        } catch (whatsappError) {
          console.error("WhatsApp welcome message error:", whatsappError);
        }
      }

      return res.json({
        message: `Successfully added ${addedMembers.length} members to ${tribe.name}`,
        addedMembers,
        welcomeMessagesSent: addedMembers.filter(m => m.phoneNumber).length
      });
    } catch (error) {
      console.error("Error adding tribe members:", error);
      return res.status(500).json({ message: "Failed to add members" });
    }
  });

  // Transfer admin role
  app.put("/api/tribes/:tribeId/transfer-admin", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const { newAdminUserId } = req.body;
      const currentUserId = (req as AuthenticatedRequest).user.uid;

      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      // Check if current user is admin
      const currentUserMember = tribe.members.find((member: any) => member.userId === currentUserId);
      if (!currentUserMember || (currentUserMember.role !== 'admin' && currentUserMember.role !== 'owner')) {
        return res.status(403).json({ message: "Only admins can transfer admin role" });
      }

      // Check if new admin user exists in tribe
      const newAdminMember = tribe.members.find((member: any) => member.userId === newAdminUserId);
      if (!newAdminMember) {
        return res.status(400).json({ message: "New admin user is not a member of this tribe" });
      }

      // Update member roles in storage
      await storage.updateMemberRole(tribeId, newAdminUserId, 'admin');
      await storage.updateMemberRole(tribeId, currentUserId, 'member');

      return res.json({ message: "Admin role transferred successfully" });
    } catch (error) {
      console.error("Error transferring admin role:", error);
      return res.status(500).json({ message: "Failed to transfer admin role" });
    }
  });

  // Remove member from tribe (leave tribe)
  app.delete("/api/tribes/:tribeId/members", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const { userId } = req.body;
      const currentUserId = (req as AuthenticatedRequest).user.uid;

      // Only allow users to remove themselves or tribe admins to remove others
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const currentUserMember = tribe.members.find((member: any) => member.userId === currentUserId);
      const isCurrentUserAdmin = currentUserMember && (currentUserMember.role === 'admin' || currentUserMember.role === 'owner');

      if (userId !== currentUserId && !isCurrentUserAdmin) {
        return res.status(403).json({ message: "Not authorized to remove this member" });
      }

      // Check if user trying to leave is admin and there are other members
      const leavingUserMember = tribe.members.find((member: any) => member.userId === userId);
      const isLeavingUserAdmin = leavingUserMember && (leavingUserMember.role === 'admin' || leavingUserMember.role === 'owner');

      if (isLeavingUserAdmin && tribe.members.length > 1) {
        return res.status(400).json({
          message: "Admin cannot leave the tribe without transferring admin role first."
        });
      }

      await storage.removeTribeMember(tribeId, userId);

      return res.json({ message: "Successfully left the tribe" });
    } catch (error) {
      console.error("Error removing tribe member:", error);
      return res.status(500).json({ message: "Failed to remove member from tribe" });
    }
  });

  // Admin remove member from tribe with billing recalculation
  app.delete("/api/tribes/:tribeId/members/admin-remove", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const { userId, adminUserId } = req.body;

      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      // Verify admin permissions
      const adminMember = tribe.members?.find((member: any) => member.userId === adminUserId);
      if (!adminMember || (adminMember.role !== 'admin' && adminMember.role !== 'owner')) {
        return res.status(403).json({ message: "Only tribe admins can remove members" });
      }

      // Prevent removing the owner
      const memberToRemove = tribe.members?.find((member: any) => member.userId === userId);
      if (memberToRemove?.role === 'owner') {
        return res.status(403).json({ message: "Cannot remove the tribe owner" });
      }

      // Get all tribe subscriptions before removing member
      const subscriptions = await storage.getUserSubscriptions(adminUserId);
      const tribeSubscriptions = subscriptions.filter((sub: any) => sub.tribeId === tribeId);

      // Remove the member from tribe
      await storage.removeTribeMember(tribeId, userId);

      // Get updated tribe details after member removal
      const updatedTribe = await storage.getTribe(tribeId);
      const remainingMemberCount = updatedTribe?.members?.length || 1;

      // Recalculate billing for all tribe subscriptions
      for (const subscription of tribeSubscriptions) {
        const ottServices = await storage.getOttServices();
        const ottService = ottServices.find(s => s.id === subscription.ottServiceId);
        if (!ottService) continue;

        const servicePrice = parseFloat(ottService.monthlyPrice);
        const newSplitAmount = Math.round((servicePrice * 1.09) / remainingMemberCount); // Include 9% platform fee

        // Create new payment records for next billing cycle with updated amounts
        const nextDueDate = new Date();
        nextDueDate.setDate(nextDueDate.getDate() + 7); // Due in 7 days

        // Generate payments for remaining members only
        for (const member of updatedTribe?.members || []) {
          await storage.createPayment({
            subscriptionId: subscription.id,
            userId: member.userId,
            amount: newSplitAmount.toString(),
            status: "pending",
            dueDate: nextDueDate,
          });
        }

        // Create activity for billing recalculation
        await storage.createActivity({
          userId: adminUserId,
          type: "billing_recalculated",
          description: `Billing recalculated for ${ottService.name} - New amount: ₹${newSplitAmount} per member`,
          metadata: {
            subscriptionId: subscription.id,
            platformName: ottService.name,
            oldMemberCount: tribe.members?.length || 0,
            newMemberCount: remainingMemberCount,
            newAmount: newSplitAmount,
          },
          tribeId: tribeId
        });
      }

      // Log activity for member removal
      await storage.createActivity({
        tribeId,
        userId: adminUserId,
        type: "member_removed_by_admin",
        description: `Admin removed member from tribe - billing recalculated for ${tribeSubscriptions.length} subscriptions`,
        metadata: {
          removedUserId: userId,
          remainingMembers: remainingMemberCount,
          affectedSubscriptions: tribeSubscriptions.length
        }
      });

      return res.json({
        message: "Member removed successfully and billing recalculated",
        remainingMembers: remainingMemberCount,
        affectedSubscriptions: tribeSubscriptions.length
      });
    } catch (error) {
      console.error("Error removing member with billing recalculation:", error);
      return res.status(500).json({ message: "Failed to remove member and recalculate billing" });
    }
  });

  // OTT Services routes
  // app.get('/api/ott-services', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const services = await storage.getOttServices();
  //     res.json(services);
  //   } catch (error) {
  //     console.error("Error fetching OTT services:", error);
  //     res.status(500).json({ message: "Failed to fetch OTT services" });
  //   }
  // });

  // Subscription routes
  app.get('/api/subscriptions', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const subscriptions = await storage.getUserSubscriptions(userId);
      res.json(subscriptions);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch subscriptions" });
    }
  });

  app.get('/api/subscriptions/:id', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const subscriptionId = req.params.id;

      console.log(`GET /api/subscriptions/${subscriptionId} for user ${userId}`);

      const subscription = await storage.getSubscription(subscriptionId);

      if (!subscription) {
        console.log(`Subscription ${subscriptionId} not found`);
        return res.status(404).json({ message: "Subscription not found" });
      }

      console.log(`Found subscription:`, {
        id: subscription.id,
        email: subscription.email ? 'present' : 'missing',
        password: subscription.password ? 'present' : 'missing',
        tribeId: subscription.tribeId,
        ottServiceName: subscription.ottService?.name,
        ottServicePrice: subscription.ottService?.monthlyPrice
      });

      // Check if user has access to this subscription (admin or member of the tribe)
      const tribe = await storage.getTribe(subscription.tribeId);
      if (!tribe) {
        console.log(`Tribe ${subscription.tribeId} not found`);
        return res.status(404).json({ message: "Tribe not found" });
      }

      const userHasAccess = tribe.createdBy === userId ||
        (Array.isArray(tribe.members) && tribe.members.some((member: any) => member.userId === userId));

      if (!userHasAccess) {
        console.log(`User ${userId} has no access to tribe ${subscription.tribeId}`);
        return res.status(403).json({ message: "Access denied" });
      }

      // Enhance subscription data with calculated amounts
      const memberCount = Array.isArray(tribe.members) ? tribe.members.length : 1;
      const fullPrice = parseFloat(subscription.ottService?.monthlyPrice || '0');
      const splitAmount = fullPrice > 0 ? fullPrice / memberCount : 0;
      const platformFee = splitAmount * 0.09; // 9% fee
      const totalPerMember = splitAmount + platformFee;

      const enhancedSubscription = {
        ...subscription,
        fullPrice: fullPrice,
        splitAmount: splitAmount,
        platformFee: platformFee,
        totalPerMember: totalPerMember,
        memberCount: memberCount
      };

      console.log(`Returning enhanced subscription data:`, {
        fullPrice,
        splitAmount,
        platformFee,
        totalPerMember,
        memberCount
      });

      return res.json(enhancedSubscription);
    } catch (error) {
      console.error("Error fetching subscription:", error);
      return res.status(500).json({ message: "Failed to fetch subscription" });
    }
  });

  app.post('/api/subscriptions', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;

      // Handle bulk subscription creation from multi-platform dialog
      if (req.body.subscriptions && Array.isArray(req.body.subscriptions)) {
        const createdSubscriptions = [];

        for (const subData of req.body.subscriptions) {
          // Find or create OTT service
          const ottServices = await storage.getOttServices();
          let ottService = ottServices.find((s: any) => s.name === subData.platformId);

          if (!ottService) {
            ottService = await storage.createOttService({
              name: subData.platformId,
              monthlyPrice: subData.planPrice.toString(),
              iconClass: "fas fa-play",
              color: "#6366f1"
            });
          }

          const defaultRenewalDate = new Date();
          defaultRenewalDate.setDate(defaultRenewalDate.getDate() + 30);

          const validatedData = insertSubscriptionSchema.parse({
            tribeId: req.body.tribeId,
            ottServiceId: ottService.id,
            email: subData.email || `${subData.platformId.toLowerCase().replace(' ', '')}@sttribe.com`,
            password: subData.password || `auto_${Date.now()}`,
            addedBy: userId,
            renewalDate: defaultRenewalDate,
            splitMethod: req.body.splitMethod || 'equal',
            splitConfiguration: req.body.splitConfiguration || null,
            isActive: true,
            autoRenew: true,
            renewalAttempts: 0,
          });

          const subscription = await storage.createSubscription(validatedData);
          createdSubscriptions.push(subscription);

          // Create payments for tribe members
          const tribe = await storage.getTribe(req.body.tribeId);
          if (tribe) {
            const servicePrice = subData.planPrice * 1.09; // Include platform fee
            const members = tribe.members || [];
            const splitMethod = req.body.splitMethod || 'equal';
            const splitConfiguration = req.body.splitConfiguration || {};

            for (const member of members) {
              const dueDate = new Date();
              dueDate.setDate(dueDate.getDate() + 7);

              let amount = 0;
              switch (splitMethod) {
                case 'equal':
                  amount = servicePrice / members.length;
                  break;
                case 'custom':
                  amount = splitConfiguration[member.userId] || 0;
                  break;
                case 'percentage': {
                  const percentage = splitConfiguration[member.userId] || 0;
                  amount = (servicePrice * percentage) / 100;
                  break;
                }
                default:
                  amount = servicePrice / members.length;
              }

              await storage.createPayment({
                subscriptionId: subscription.id,
                userId: member.userId,
                amount: amount.toString(),
                status: "pending",
                dueDate,
              });
            }
          }
        }

        res.json({ subscriptions: createdSubscriptions });
        return;
      }

      // Handle single subscription creation (existing logic)
      const defaultRenewalDate = new Date();
      defaultRenewalDate.setDate(defaultRenewalDate.getDate() + 30);

      const validatedData = insertSubscriptionSchema.parse({
        ...req.body,
        addedBy: userId,
        renewalDate: req.body.renewalDate || defaultRenewalDate,
        splitMethod: req.body.splitMethod || 'equal',
        splitConfiguration: req.body.splitConfiguration || null,
      });

      const subscription = await storage.createSubscription(validatedData);

      // Get tribe details for payment calculation
      const tribe = await storage.getTribe(validatedData.tribeId);
      const ottService = (await storage.getOttServices()).find(s => s.id === validatedData.ottServiceId);

      if (tribe && ottService) {
        const servicePrice = parseFloat(ottService.monthlyPrice);
        const members = tribe.members || [];
        const splitMethod = req.body.splitMethod || 'equal';
        const splitConfiguration = req.body.splitConfiguration || {};

        // Calculate amounts based on split method
        for (const member of members) {
          const dueDate = new Date();
          dueDate.setDate(dueDate.getDate() + 7); // Due in 7 days

          let amount = 0;

          switch (splitMethod) {
            case 'equal':
              amount = servicePrice / members.length;
              break;
            case 'custom':
              amount = splitConfiguration[member.userId] || 0;
              break;
            case 'percentage':
              // eslint-disable-next-line no-case-declarations
              const percentage = splitConfiguration[member.userId] || 0;
              amount = (servicePrice * percentage) / 100;
              break;
            default:
              amount = servicePrice / members.length;
          }

          await storage.createPayment({
            subscriptionId: subscription.id,
            userId: member.userId,
            amount: amount.toString(),
            status: "pending",
            dueDate,
          });
        }

        // Create activity
        await storage.createActivity({
          tribeId: validatedData.tribeId,
          userId,
          type: "subscription_added",
          description: `Added ${ottService.name} subscription`,
        });
      }

      res.json(subscription);
    } catch (error) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: "Failed to create subscription" });
    }
  });

  // Update payment splitting for a subscription
  app.put('/api/subscriptions/:id/split', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { splitMethod, splitConfiguration } = req.body;
      const userId = (req as AuthenticatedRequest).user.uid;

      const subscription = await storage.getSubscription(id);
      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Verify user has permission to update splitting
      const tribe = await storage.getTribe(subscription.tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const userMember = tribe.members.find((member: any) => member.userId === userId);
      if (!userMember || (userMember.role !== 'admin' && userMember.role !== 'owner')) {
        return res.status(403).json({ message: "Only tribe admins can update payment splitting" });
      }

      // Update subscription split configuration
      await storage.updateSubscriptionSplit(id, splitMethod, splitConfiguration);

      // Recalculate and update payment amounts
      const ottService = (await storage.getOttServices()).find(s => s.id === subscription.ottServiceId);
      if (ottService) {
        const servicePrice = parseFloat(ottService.monthlyPrice);
        const members = tribe.members || [];

        for (const member of members) {
          let amount = 0;

          switch (splitMethod) {
            case 'equal':
              amount = servicePrice / members.length;
              break;
            case 'custom':
              amount = splitConfiguration[member.userId] || 0;
              break;
            case 'percentage':
              const percentage = splitConfiguration[member.userId] || 0;
              amount = (servicePrice * percentage) / 100;
              break;
            default:
              amount = servicePrice / members.length;
          }

          // Update existing payment amounts for this subscription
          await storage.updatePaymentAmount(id, member.userId, amount.toString());
        }

        // Create activity
        await storage.createActivity({
          tribeId: subscription.tribeId,
          userId,
          type: "payment_split_updated",
          description: `Updated payment splitting method to ${splitMethod}`,
        });

        return res.json({ message: "Payment splitting updated successfully" });
      } else {
        return res.status(404).json({ message: "OTT service not found" });
      }
    } catch (error) {
      console.error("Error updating payment splitting:", error);
      return res.status(500).json({ message: "Failed to update payment splitting" });
    }
  });

  app.get('/api/subscriptions/:id/credentials', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const subscription = await storage.getSubscription(req.params.id);

      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Check if user has paid for this subscription or is the subscription creator
      const userPayment = subscription.payments?.find((p: { userId: string; status: string; }) =>
        p.userId === userId && p.status === "paid"
      );

      const isSubscriptionCreator = subscription.addedBy === userId;

      // Allow access if user paid or created the subscription
      if (!userPayment && !isSubscriptionCreator) {
        return res.status(403).json({ message: "Payment required to view credentials" });
      }

      return res.json({
        email: subscription.email,
        password: subscription.password, // In production, this should be decrypted
      });
    } catch (error) {
      console.error("Error fetching credentials:", error);
      return res.status(500).json({ message: "Failed to fetch credentials" });
    }
  });

  // Payment routes
  app.get('/api/payments/upcoming', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;

      // Get subscriptions to check for custom split configurations and generate new payments
      const subscriptions = await storage.getUserSubscriptions(userId);

      // Clean up duplicate pending payments first
      for (const subscription of subscriptions) {
        const currentPayments = subscription.payments || [];
        const members = subscription.tribe?.members || [];

        for (const member of members) {
          const memberPendingPayments = currentPayments.filter((p: { userId: any; status: string; }) =>
            p.userId === member.userId && p.status === 'pending'
          ).sort((a: { createdAt: any; }, b: { createdAt: any; }) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

          // If there are multiple pending payments, delete all but the most recent
          if (memberPendingPayments.length > 1) {
            for (let i = 1; i < memberPendingPayments.length; i++) {
              await storage.deletePayment(memberPendingPayments[i].id);
            }
          }
        }
      }

      // Re-fetch subscriptions after cleanup
      const cleanedSubscriptions = await storage.getUserSubscriptions(userId);

      // Check each active subscription for missing next billing cycle payments
      for (const subscription of cleanedSubscriptions) {
        // Skip inactive subscriptions (but treat missing isActive field as active for backward compatibility)
        if (subscription.isActive === false) continue;

        const members = subscription.tribe?.members || [];
        const currentPayments = subscription.payments || [];

        // Check if all members have at least one paid payment
        const membersWithPaidPayments = members.filter((member: { userId: any; }) => {
          return currentPayments.some((p: { userId: any; status: string; }) => p.userId === member.userId && p.status === 'paid');
        });

        // Check if all members have pending payments for next cycle
        const membersWithPendingPayments = members.filter((member: { userId: any; }) => {
          return currentPayments.some((p: { userId: any; status: string; }) => p.userId === member.userId && p.status === 'pending');
        });

        // Only generate payments if all members have paid at least once and not all have pending payments
        const shouldGeneratePayments = membersWithPaidPayments.length === members.length &&
          membersWithPendingPayments.length < members.length;

        if (shouldGeneratePayments) {
          // Calculate next due date (30 days from now or based on renewal date)
          const nextDueDate = new Date();
          const renewalDate = new Date(subscription.renewalDate);

          // If renewal date is in the future and within 45 days, use it
          if (renewalDate > new Date() && renewalDate <= new Date(Date.now() + 45 * 24 * 60 * 60 * 1000)) {
            nextDueDate.setTime(renewalDate.getTime());
          } else {
            // Otherwise, set due date to 7 days from now
            nextDueDate.setDate(nextDueDate.getDate() + 7);
          }

          const servicePrice = parseFloat(subscription.ottService?.monthlyPrice || '0');
          const splitMethod = subscription.splitMethod || 'equal';
          const splitConfiguration = subscription.splitConfiguration || {};

          // Generate payments only for members who don't have pending payments
          for (const member of members) {
            const hasPendingPayment = currentPayments.some((p: { userId: any; status: string; }) =>
              p.userId === member.userId && p.status === 'pending'
            );

            if (!hasPendingPayment) {
              let amount = 0;

              switch (splitMethod) {
                case 'equal':
                  amount = servicePrice / members.length;
                  break;
                case 'custom':
                  amount = splitConfiguration[member.userId] || 0;
                  break;
                case 'percentage':
                  const percentage = splitConfiguration[member.userId] || 0;
                  amount = (servicePrice * percentage) / 100;
                  break;
                default:
                  amount = servicePrice / members.length;
              }

              // Create the new payment
              await storage.createPayment({
                subscriptionId: subscription.id,
                userId: member.userId,
                amount: amount.toString(),
                status: "pending",
                dueDate: nextDueDate,
              });
            }
          }
        }

        // Auto-fix payment amounts for custom splits
        if (subscription.splitMethod === 'custom' && subscription.splitConfiguration &&
          subscription.payments && subscription.payments.length > 0) {

          for (const member of members) {
            const expectedAmount = subscription.splitConfiguration[member.userId];
            const existingPayment = subscription.payments.find((p: any) => p.userId === member.userId && p.status === 'pending');

            if (existingPayment && expectedAmount !== undefined) {
              const currentAmount = parseFloat(existingPayment.amount || '0');
              if (Math.abs(currentAmount - expectedAmount) > 0.01) {
                console.log(`Auto-fixing upcoming payment amount for ${member.userId}: ${currentAmount} -> ${expectedAmount}`);
                await storage.updatePaymentAmount(subscription.id, member.userId, expectedAmount.toString());
              }
            }
          }
        }
      }

      const payments = await storage.getUpcomingPayments(userId);
      res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.set('Pragma', 'no-cache');
      res.set('Expires', '0');
      res.json(payments);
    } catch (error) {
      console.error("Error fetching upcoming payments:", error);
      res.status(500).json({ message: "Failed to fetch upcoming payments" });
    }
  });

  // Payment intent endpoint removed - using Razorpay instead

  // Activity routes
  app.get('/api/activities', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const activities = await storage.getUserActivities(userId);
      res.json(activities);
    } catch (error) {
      console.error("Error fetching activities:", error);
      res.status(500).json({ message: "Failed to fetch activities" });
    }
  });

  // Free Streaming routes
  app.get('/api/free-streams', async (req: Request, res: Response) => {
    try {
      const streams = await storage.getFreeStreams();
      res.json(streams);
    } catch (error) {
      console.error("Error fetching free streams:", error);
      res.status(500).json({ message: "Failed to fetch free streams" });
    }
  });

  app.post('/api/free-streams', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const validatedData = { ...req.body, uploadedBy: userId };
      const stream = await storage.createFreeStream(validatedData);
      res.json(stream);
    } catch (error) {
      console.error("Error creating free stream:", error);
      res.status(500).json({ message: "Failed to create free stream" });
    }
  });

  app.post('/api/free-streams/:id/watch', async (req: Request, res: Response) => {
    try {
      await storage.incrementStreamViews(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error updating stream views:", error);
      res.status(500).json({ message: "Failed to update views" });
    }
  });

  // Subscription splitting routes
  app.post('/api/subscriptions/:id/split', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const subscriptionId = req.params.id;
      const userId = (req as AuthenticatedRequest).user.uid;
      const { amounts } = req.body;

      const subscription = await storage.getSubscription(subscriptionId);
      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Check if user is the subscription owner
      if (subscription.addedBy !== userId) {
        return res.status(403).json({ message: "Only subscription owner can modify split" });
      }

      // Get tribe members
      const tribe = await storage.getTribe(subscription.tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      // Update payment records for each member
      for (const [memberId, amount] of Object.entries(amounts as Record<string, number>)) {
        // Create new payment records for next billing cycle
        await storage.createPayment({
          subscriptionId: subscriptionId,
          userId: memberId,
          amount: amount.toString(),
          status: "pending",
          dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Due in 30 days
        });
      }

      return res.json({ success: true, message: "Payment split updated successfully" });
    } catch (error) {
      console.error("Error updating subscription split:", error);
      return res.status(500).json({ message: "Failed to update split" });
    }
  });

  // Member payment preference update
  app.post('/api/subscriptions/:id/member-preference', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const subscriptionId = req.params.id;
      const userId = (req as AuthenticatedRequest).user.uid;
      const { preferredAmount, splitMethod } = req.body;

      const subscription = await storage.getSubscription(subscriptionId);
      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Check if user is a member of this subscription's tribe
      const tribe = await storage.getTribe(subscription.tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isMember = tribe.members?.some((m: { userId: string; }) => m.userId === userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Create activity record for the preference update
      await storage.createActivity({
        userId: userId,
        type: "payment_preference_updated",
        description: `Updated payment preference for ${subscription.ottService?.name}`,
        metadata: JSON.stringify({
          subscriptionId,
          preferredAmount,
          splitMethod,
          tribeId: subscription.tribeId
        })
      });

      return res.json({ success: true, message: "Payment preference updated" });
    } catch (error) {
      console.error("Error updating member preference:", error);
      return res.status(500).json({ message: "Failed to update preference" });
    }
  });

  // Auto-Pay routes
  app.get('/api/auto-pay/status', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const user = await storage.getUser(userId);
      res.json({
        enabled: user?.autoPayEnabled || false,
        nextPayment: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
    } catch (error) {
      console.error("Error fetching auto-pay status:", error);
      res.status(500).json({ message: "Failed to fetch auto-pay status" });
    }
  });

  app.post('/api/auto-pay/toggle', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { enabled } = req.body;
      await storage.updateUserAutoPay(userId, enabled);
      res.json({ success: true });
    } catch (error) {
      console.error("Error toggling auto-pay:", error);
      res.status(500).json({ message: "Failed to toggle auto-pay" });
    }
  });

  app.get('/api/auto-pay/subscriptions', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const autoPaySubs = await storage.getUserAutoPaySubscriptions(userId);
      res.json(autoPaySubs);
    } catch (error) {
      console.error("Error fetching auto-pay subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch auto-pay subscriptions" });
    }
  });

  // Setup auto-pay for a subscription using Razorpay
  app.post('/api/auto-pay/setup', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { subscriptionId } = req.body;

      if (!subscriptionId) {
        return res.status(400).json({ message: "Subscription ID is required" });
      }

      // Get the subscription details
      const subscription = await storage.getSubscription(subscriptionId);
      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Calculate the user's split amount
      const tribe = await storage.getTribe(subscription.tribeId);
      const totalPrice = parseFloat(subscription.ottService.monthlyPrice);
      const platformFee = totalPrice * 0.09;
      const totalWithFee = totalPrice + platformFee;
      const splitAmount = totalWithFee / (tribe?.members?.length || 1);

      // Create Razorpay subscription for auto-pay (receipt must be <= 40 chars)
      const shortReceipt = `autopay_${Date.now().toString().slice(-8)}`;
      const razorpaySubscription = await createRazorpayOrder(
        Math.round(splitAmount * 100), // Amount in paise
        'INR',
        shortReceipt
      );

      // Create auto-pay subscription record
      const autoPaySub = await storage.createAutoPaySubscription({
        userId: userId,
        subscriptionId: subscriptionId,
        monthlyAmount: splitAmount,
        nextPaymentDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // Next month
        razorpaySubscriptionId: razorpaySubscription.id,
        isActive: true
      });

      return res.json({
        success: true,
        autoPaySubscription: autoPaySub,
        monthlyAmount: splitAmount,
        razorpayOrderId: razorpaySubscription.id,
        amount: Math.round(splitAmount * 100)
      });
    } catch (error) {
      console.error("Error setting up auto-pay:", error);
      return res.status(500).json({ message: "Failed to setup auto-pay" });
    }
  });

  // WhatsApp notification endpoint for tribes
  app.post('/api/tribes/:id/whatsapp-notification', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const tribeId = req.params.id;
      const userId = (req as AuthenticatedRequest).user.uid;
      const { message } = req.body;

      // Get tribe details and verify user access
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isMember = tribe.members?.some((m: any) => m.userId === userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Send WhatsApp notifications using Twilio service
      const notifications = [];
      let successCount = 0;
      let failedCount = 0;
      let noPhoneCount = 0;

      console.log(`WhatsApp notification: Checking ${tribe.members?.length || 0} members for phone numbers`);

      for (const member of tribe.members || []) {
        if (member.userId !== userId) { // Don't notify the sender
          // Get full user details to check for phone number
          const memberUser = await storage.getUser(member.userId);
          const phoneNumber = memberUser?.phoneNumber;

          console.log(`Member ${member.userId}: phone = ${phoneNumber ? phoneNumber : 'NOT FOUND'}`);

          if (phoneNumber) {
            try {
              const success = await whatsappService.sendGeneralNotification(
                phoneNumber,
                tribe.name,
                message || 'Check STTribe app for new updates in your tribe!'
              );

              if (success) {
                successCount++;
                notifications.push({
                  userId: member.userId,
                  phone: phoneNumber,
                  status: 'sent'
                });
              } else {
                failedCount++;
                notifications.push({
                  userId: member.userId,
                  phone: phoneNumber,
                  status: 'failed'
                });
              }
            } catch (error) {
              failedCount++;
              notifications.push({
                userId: member.userId,
                phone: phoneNumber,
                status: 'error'
              });
            }
          } else {
            noPhoneCount++;
            notifications.push({
              userId: member.userId,
              phone: 'NO_PHONE_NUMBER',
              status: 'skipped - no phone number'
            });
          }
        }
      }

      // Create activity record
      await storage.createActivity({
        userId: userId,
        type: "whatsapp_notification",
        description: `Sent WhatsApp notifications to ${tribe.name} members (${successCount} sent, ${failedCount} failed, ${noPhoneCount} no phone)`,
        metadata: JSON.stringify({
          tribeId,
          successCount,
          failedCount,
          noPhoneCount,
          message: message
        }),
      });

      return res.json({
        success: true,
        message: `WhatsApp notifications: ${successCount} sent, ${failedCount} failed, ${noPhoneCount} members have no phone number`,
        notificationsSent: successCount,
        notificationsFailed: failedCount,
        membersWithoutPhone: noPhoneCount,
        recipients: notifications
      });
    } catch (error) {
      console.error("Error sending WhatsApp notifications:", error);
      return res.status(500).json({ message: "Failed to send notifications" });
    }
  });

  // Send WhatsApp tribe invitation
  app.post('/api/whatsapp/tribe-invitation', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { phoneNumber, tribeName, inviterName, joinLink } = req.body;

      if (!phoneNumber || !tribeName || !inviterName) {
        res.status(400).json({ message: "Missing required fields" });
        return;
      }

      const success = await whatsappService.sendTribeInvitation(phoneNumber, {
        tribeName,
        inviterName,
        joinLink: joinLink || 'https://sttribe.com/join'
      });

      if (success) {
        return res.json({ success: true, message: "Invitation sent successfully" });
      } else {
        return res.status(500).json({ success: false, message: "Failed to send invitation" });
      }
    } catch (error) {
      console.error("Error sending tribe invitation:", error);
      return res.status(500).json({ message: "Failed to send invitation" });
    }
  });

  // Send WhatsApp payment reminder
  app.post('/api/whatsapp/payment-reminder', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { phoneNumber, tribeName, subscriptionName, amount, dueDate } = req.body;

      if (!phoneNumber || !tribeName || !subscriptionName || !amount) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const success = await whatsappService.sendPaymentReminder(phoneNumber, {
        tribeName,
        subscriptionName,
        amount,
        dueDate: dueDate || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toLocaleDateString('en-IN')
      });

      if (success) {
        return res.json({ success: true, message: "Payment reminder sent successfully" });
      } else {
        return res.status(500).json({ success: false, message: "Failed to send reminder" });
      }
    } catch (error) {
      console.error("Error sending payment reminder:", error);
      return res.status(500).json({ message: "Failed to send reminder" });
    }
  });

  // Send WhatsApp subscription update
  app.post('/api/whatsapp/subscription-update', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { phoneNumber, tribeName, subscriptionName, action, details } = req.body;

      if (!phoneNumber || !tribeName || !subscriptionName || !action) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const success = await whatsappService.sendSubscriptionUpdate(phoneNumber, {
        tribeName,
        subscriptionName,
        action,
        details
      });

      if (success) {
        return res.json({ success: true, message: "Subscription update sent successfully" });
      } else {
        return res.status(500).json({ success: false, message: "Failed to send update" });
      }
    } catch (error) {
      console.error("Error sending subscription update:", error);
      return res.status(500).json({ message: "Failed to send update" });
    }
  });

  // Send WhatsApp welcome message
  app.post('/api/whatsapp/welcome', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { phoneNumber, userName } = req.body;

      if (!phoneNumber || !userName) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const success = await whatsappService.sendWelcomeMessage(phoneNumber, userName);

      if (success) {
        return res.json({ success: true, message: "Welcome message sent successfully" });
      } else {
        return res.status(500).json({ success: false, message: "Failed to send welcome message" });
      }
    } catch (error) {
      console.error("Error sending welcome message:", error);
      return res.status(500).json({ message: "Failed to send welcome message" });
    }
  });

  // Send WhatsApp payment confirmation
  app.post('/api/whatsapp/payment-confirmation', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { phoneNumber, tribeName, subscriptionName, amount } = req.body;

      if (!phoneNumber || !tribeName || !subscriptionName || !amount) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const success = await whatsappService.sendPaymentConfirmation(
        phoneNumber,
        tribeName,
        subscriptionName,
        amount
      );

      if (success) {
        return res.json({ success: true, message: "Payment confirmation sent successfully" });
      } else {
        return res.status(500).json({ success: false, message: "Failed to send confirmation" });
      }
    } catch (error) {
      console.error("Error sending payment confirmation:", error);
      return res.status(500).json({ message: "Failed to send confirmation" });
    }
  });

  // Send bulk WhatsApp messages
  app.post('/api/whatsapp/bulk-message', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { phoneNumbers, message } = req.body;

      if (!phoneNumbers || !Array.isArray(phoneNumbers) || !message) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      const result = await whatsappService.sendBulkMessage(phoneNumbers, message);

      return res.json({
        success: true,
        message: `Bulk messages processed: ${result.success} sent, ${result.failed} failed`,
        successCount: result.success,
        failedCount: result.failed
      });
    } catch (error) {
      console.error("Error sending bulk messages:", error);
      return res.status(500).json({ message: "Failed to send bulk messages" });
    }
  });
  // Ensure all code paths return a value in every async route handler
  // (No action needed here, as all handlers above already return or respond in every code path)
  // If you add new routes, always return or respond in every branch, especially after error handling.
  // Tribe chat messages endpoint
  app.get('/api/tribes/:id/chat', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const tribeId = req.params.id;
      const userId = (req as AuthenticatedRequest).user.uid;

      // Verify user is member of this tribe
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isMember = tribe.members?.some((m: any) => m.userId === userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Get tribe messages (implementing basic chat functionality)
      const messages = await storage.getTribeMessages(tribeId);
      return res.json(messages);
    } catch (error) {
      console.error("Error fetching tribe messages:", error);
      return res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  // Send tribe chat message
  app.post('/api/tribes/:id/chat', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const tribeId = req.params.id;
      const userId = (req as AuthenticatedRequest).user.uid;
      const { message, messageType = 'text', replyToId } = req.body;

      if (!message) {
        return res.status(400).json({ message: "Message content is required" });
      }

      // Verify user is member of this tribe
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isMember = tribe.members?.some((m: any) => m.userId === userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Create chat message
      const chatMessage = await storage.createTribeMessage({
        tribeId,
        userId,
        message,
        messageType,
        replyToId
      });

      // Create activity log
      await storage.createActivity({
        userId,
        type: "chat_message",
        description: `Sent message in ${tribe.name}`,
        metadata: JSON.stringify({
          tribeId,
          messageId: chatMessage.id,
          messagePreview: message.substring(0, 50)
        })
      });

      return res.json({ success: true, message: chatMessage });
    } catch (error) {
      console.error("Error sending tribe message:", error);
      return res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Update user profile with email verification
  app.post('/api/profile/add-email', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({ message: "Email is required" });
      }

      // Check if email is already in use
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser && existingUser.id !== userId) {
        return res.status(400).json({ message: "Email is already in use by another account" });
      }

      // Get current user
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Update user with email (in real implementation, this would require email verification)
      const updatedUser = await storage.upsertUser({
        id: userId,
        email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        profileImageUrl: user.profileImageUrl
      });

      // Create activity log
      await storage.createActivity({
        userId,
        type: "email_added",
        description: `Added email address: ${email}`,
        metadata: JSON.stringify({ email })
      });

      return res.json({
        success: true,
        message: "Email added successfully",
        user: updatedUser
      });
    } catch (error) {
      console.error("Error adding email:", error);
      return res.status(500).json({ message: "Failed to add email" });
    }
  });

  // Update user profile
  app.patch('/api/profile', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { firstName, lastName, phoneNumber } = req.body;

      // Get current user
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check if phone number is already in use
      if (phoneNumber && phoneNumber !== user.phoneNumber) {
        // In a real implementation, check for existing phone numbers
        // For now, we'll allow the update
      }

      // Update user profile
      const updatedUser = await storage.upsertUser({
        id: userId,
        email: user.email,
        firstName: firstName || user.firstName,
        lastName: lastName || user.lastName,
        phoneNumber: phoneNumber || user.phoneNumber,
        profileImageUrl: user.profileImageUrl
      });

      // Create activity log
      await storage.createActivity({
        userId,
        type: "profile_updated",
        description: "Updated profile information",
        metadata: JSON.stringify({
          changes: { firstName, lastName, phoneNumber }
        })
      });

      return res.json({
        success: true,
        message: "Profile updated successfully",
        user: updatedUser
      });
    } catch (error) {
      console.error("Error updating profile:", error);
      return res.status(500).json({ message: "Failed to update profile" });
    }
  });



  // Purchase with credentials endpoint
  // Main purchase endpoint that frontend calls
  app.post("/api/purchase", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { tribeId, selectedPlans, paymentDetails, totalAmount, splitAmount } = req.body;

      console.log('Purchase endpoint called with:', { userId, tribeId, selectedPlans: selectedPlans?.length, totalAmount, splitAmount });

      if (!tribeId || !selectedPlans || selectedPlans.length === 0) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Verify user is member of the tribe
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isMember = tribe.members?.some((m: any) => m.userId === userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Verify Razorpay payment
      const isValidPayment = verifyRazorpayPayment(
        paymentDetails.razorpay_order_id,
        paymentDetails.razorpay_payment_id,
        paymentDetails.razorpay_signature
      );

      if (!isValidPayment) {
        console.log('Payment verification failed for:', paymentDetails);
        return res.status(400).json({ message: "Invalid payment signature" });
      }

      console.log('Payment verified successfully:', paymentDetails.razorpay_payment_id);

      const subscriptions = [];
      const payments = [];

      for (const planData of selectedPlans) {
        try {
          console.log('Processing plan:', planData);

          // Get OTT service by name
          const ottServices = await storage.getOttServices();
          const ottService = ottServices.find(service =>
            service.name.toLowerCase() === planData.platformName.toLowerCase() && service.planName.toLowerCase() === planData.planName.toLowerCase()
          );

          if (!ottService) {
            console.error(`OTT service not found for: ${planData.platformName}`);
            continue;
          }

          console.log('Found OTT service:', ottService.name);

          // Create subscription with credentials
          const renewalDate = new Date();
          renewalDate.setMonth(renewalDate.getMonth() + 1);

          const subscription = await storage.createSubscription({
            tribeId,
            ottServiceId: ottService.id,
            email: planData.credentials.email,
            password: planData.credentials.password,
            addedBy: userId,
            renewalDate: renewalDate,
            isActive: true
          });

          console.log('Subscription created successfully:', subscription.id);
          subscriptions.push(subscription);

          // Create payment record
          const payment = await storage.createPayment({
            userId: userId,
            subscriptionId: subscription.id,
            amount: splitAmount.toString(),
            status: "paid",
            dueDate: new Date(),
            stripePaymentIntentId: paymentDetails.razorpay_payment_id
          });

          payments.push(payment);

          // Create activity log
          await storage.createActivity({
            userId,
            type: "subscription_purchased",
            description: `Purchased ${planData.platformName} ${planData.planName} subscription`,
            metadata: JSON.stringify({
              tribeId,
              ottServiceId: ottService.id,
              amount: planData.price,
              paymentId: paymentDetails.razorpay_payment_id
            })
          });

          console.log('Successfully processed subscription for:', planData.platformName);
        } catch (error) {
          console.error(`Error processing platform ${planData.platformName}:`, error);
        }
      }

      // Ensure a response is always sent, even if no subscriptions were created
      if (subscriptions.length === 0) {
        return res.status(400).json({
          success: false,
          message: "No subscriptions could be processed. Please check your selected plans.",
          subscriptions,
          payments
        });
      }

      return res.json({
        success: true,
        message: "Subscriptions purchased successfully",
        subscriptions,
        payments
      });

    } catch (error) {
      console.error("Error in purchase endpoint:", error);
      return res.status(500).json({ message: "Purchase failed", error: (error instanceof Error ? error.message : String(error)) });
    }
  });

  app.post("/api/purchase-with-credentials", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { tribeId, selectedPlans, paymentDetails, splitAmount } = req.body;
      // , totalAmount, splitAmount it was in used

      if (!tribeId || !selectedPlans || selectedPlans.length === 0) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      // Verify user is member of the tribe
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const isMember = tribe.members?.some((m: any) => m.userId === userId);
      if (!isMember) {
        return res.status(403).json({ message: "Access denied" });
      }

      // Verify Razorpay payment using the proper verification function
      const isValidPayment = verifyRazorpayPayment(
        paymentDetails.razorpay_order_id,
        paymentDetails.razorpay_payment_id,
        paymentDetails.razorpay_signature
      );

      if (!isValidPayment) {
        console.log('Payment verification failed for:', paymentDetails);
        return res.status(400).json({ message: "Invalid payment signature" });
      }

      console.log('Payment verified successfully:', paymentDetails.razorpay_payment_id);
      console.log('Processing selectedPlans:', selectedPlans);

      const subscriptions = [];
      const payments = [];

      for (const planData of selectedPlans) {
        try {
          console.log('Processing plan:', planData);

          // Get OTT service by name
          const ottServices = await storage.getOttServices();
          console.log('Available OTT services:', ottServices.map(s => s.name));

          const ottService = ottServices.find(service =>
            service.name.toLowerCase() === planData.platformName.toLowerCase()
          );

          if (!ottService) {
            console.error(`OTT service not found for: ${planData.platformName}`);
            console.error('Available services:', ottServices.map(s => s.name));
            continue;
          }

          console.log('Found OTT service:', ottService.name);

          // Create subscription with credentials
          const renewalDate = new Date();
          renewalDate.setMonth(renewalDate.getMonth() + 1); // Set renewal to next month

          console.log('Creating subscription with data:', {
            tribeId,
            ottServiceId: ottService.id,
            email: planData.credentials.email,
            password: '***hidden***',
            addedBy: userId,
            renewalDate: renewalDate,
            isActive: true
          });

          const subscription = await storage.createSubscription({
            tribeId,
            ottServiceId: ottService.id,
            email: planData.credentials.email,
            password: planData.credentials.password,
            addedBy: userId,
            renewalDate: renewalDate,
            isActive: true
          });

          console.log('Subscription created successfully:', subscription.id);

          subscriptions.push(subscription);

          // Create payment record for the purchaser
          const payment = await storage.createPayment({
            userId: userId,
            subscriptionId: subscription.id,
            amount: splitAmount.toString(), // Assuming splitAmount is provided in the request
            status: "paid",
            dueDate: new Date(),
            stripePaymentIntentId: paymentDetails.razorpay_payment_id
          });

          payments.push(payment);

          // Create activity log
          await storage.createActivity({
            userId,
            type: "subscription_purchased",
            description: `Purchased ${planData.platformName} ${planData.planName} subscription`,
            metadata: JSON.stringify({
              tribeId,
              ottServiceId: ottService.id,
              amount: planData.price,
              paymentId: paymentDetails.razorpay_payment_id
            })
          });

          // Log subscription success
          console.log('Successfully processed subscription for:', planData.platformName);
        } catch (error) {
          console.error(`Error processing platform ${planData.platformName}:`, error);
        }
      }

      return res.json({
        success: true,
        message: "Subscriptions purchased successfully",
        subscriptions,
        payments
      });
    } catch (error) {
      console.error('Purchase error:', error);
      console.error('Error stack:', (error as Error).stack);
      return res.status(500).json({
        message: "Failed to process purchase",
        error: (error as Error).message
      });
    }
  });

  // Enhanced purchase endpoint for multi-platform subscriptions
  // app.post('/api/purchase-enhanced', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const userId = (req as AuthenticatedRequest).user.uid;
  //     const { tribeId, selectedPlatforms, paymentMethod, totalAmount, splitAmount } = req.body;

  //     if (!tribeId || !selectedPlatforms || selectedPlatforms.length === 0) {
  //       return res.status(400).json({ message: "Missing required fields" });
  //     }

  //     // Verify user is member of the tribe
  //     const tribe = await storage.getTribe(tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     const isMember = tribe.members?.some((m: any) => m.userId === userId);
  //     if (!isMember) {
  //       return res.status(403).json({ message: "Access denied" });
  //     }

  //     // For demo purposes, we'll simulate successful payment processing
  //     // In production, integrate with actual payment providers

  //     const subscriptions = [];
  //     const payments = [];

  //     for (const platform of selectedPlatforms) {
  //       try {
  //         // Get OTT service by name
  //         const ottServices = await storage.getOttServices();
  //         const ottService = ottServices.find(service => 
  //           service.name.toLowerCase() === platform.platformName.toLowerCase()
  //         );

  //         if (!ottService) {
  //           console.warn(`OTT service not found: ${platform.platformName}`);
  //           continue;
  //         }

  //         // Create subscription
  //         const subscription = await storage.createSubscription({
  //           tribeId,
  //           ottServiceId: ottService.id,
  //           planName: platform.planName,
  //           isActive: true,
  //           splitBetweenMembers: true,
  //           sharedCredentials: JSON.stringify({
  //             email: `shared_${tribeId.slice(-8)}@sttribe.com`,
  //             password: `pwd_${Date.now().toString().slice(-6)}`,
  //             loginUrl: `https://${platform.platformName.toLowerCase()}.com/login`,
  //             note: `Shared ${platform.platformName} account for ${tribe.name}`
  //           })
  //         });

  //         subscriptions.push(subscription);

  //         // Create payment for each tribe member
  //         const memberSplitAmount = Math.round(platform.price / (tribe.members?.length || 1));

  //         for (const member of tribe.members || []) {
  //           const payment = await storage.createPayment({
  //             userId: member.userId,
  //             subscriptionId: subscription.id,
  //             amount: memberSplitAmount.toString(),
  //             status: member.userId === userId ? "paid" : "pending",
  //             dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
  //             paymentMethod: paymentMethod
  //           });

  //           payments.push(payment);

  //           // Create activity log for each member
  //           await storage.createActivity({
  //             userId: member.userId,
  //             type: member.userId === userId ? "subscription_purchased" : "payment_due",
  //             description: member.userId === userId 
  //               ? `Purchased ${platform.platformName} - ${platform.planName}`
  //               : `Payment due for ${platform.platformName} - ${platform.planName}`,
  //             metadata: JSON.stringify({
  //               subscriptionId: subscription.id,
  //               amount: memberSplitAmount,
  //               platform: platform.platformName,
  //               plan: platform.planName,
  //               tribeId,
  //               tribeName: tribe.name
  //             })
  //           });
  //         }

  //         console.log(`Created subscription for ${platform.platformName}: ${subscription.id}`);

  //       } catch (error) {
  //         console.error(`Error creating subscription for ${platform.platformName}:`, error);
  //       }
  //     }

  //     // Send WhatsApp notifications to tribe members
  //     let notificationsSent = 0;
  //     if (tribe.members && tribe.members.length > 1) {
  //       for (const member of tribe.members) {
  //         if (member.userId !== userId && member.user?.phoneNumber) {
  //           try {
  //             const platformNames = selectedPlatforms.map((p: { platformName: any; }) => p.platformName).join(', ');
  //             const success = await whatsappService.sendSubscriptionNotification(
  //               member.user.phoneNumber,
  //               tribe.name,
  //               platformNames,
  //               splitAmount
  //             );
  //             if (success) notificationsSent++;
  //           } catch (error) {
  //             console.error(`WhatsApp notification failed for ${member.user?.phoneNumber}:`, error);
  //           }
  //         }
  //       }
  //     }

  //     res.json({
  //       success: true,
  //       message: `Successfully activated ${subscriptions.length} subscription(s)`,
  //       subscriptions,
  //       totalAmount,
  //       splitAmount,
  //       notificationsSent,
  //       paymentMethod
  //     });

  //   } catch (error) {
  //     console.error("Enhanced purchase error:", error);
  //     res.status(500).json({ message: "Failed to process purchase" });
  //   }
  // });

  // Payment methods endpoint - using Razorpay for Indian payments
  app.get('/api/payment-methods', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      // const userId = (req as AuthenticatedRequest).user.uid;
      // const user = await storage.getUser(userId);

      // For Razorpay, payment methods are managed during payment flow
      // Return user's payment history or saved methods from our database
      const paymentMethods = [
        {
          id: "razorpay_default",
          type: "card",
          brand: "Razorpay",
          last4: "••••",
          isDefault: true,
          description: "Razorpay Payment Gateway"
        }
      ];

      res.json(paymentMethods);
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      res.status(500).json({ message: "Failed to fetch payment methods" });
    }
  });

  // Razorpay payment verification endpoint
  app.post('/api/payment-methods/verify', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

      if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
        return res.status(400).json({ message: "Payment verification details are required" });
      }

      // Verify payment with Razorpay
      const isValid = verifyRazorpayPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature);

      if (isValid) {
        return res.json({ success: true, message: "Payment verified successfully" });
      } else {
        return res.status(400).json({ success: false, message: "Payment verification failed" });
      }
    } catch (error) {
      console.error("Error verifying payment:", error);
      return res.status(500).json({ message: "Failed to verify payment" });
    }
  });

  // Create Razorpay order endpoint
  app.post("/api/create-razorpay-order", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { amount, currency = 'INR', paymentIds } = req.body;
      // const userId = (req as AuthenticatedRequest).user.uid;

      console.log('Creating Razorpay order:', { amount, currency, paymentIds });

      // Create Razorpay order (receipt must be <= 40 chars)
      const shortReceipt = `pay_${Date.now().toString().slice(-10)}`;
      const order = await createRazorpayOrder(
        amount, // Amount should already be in paise
        currency,
        shortReceipt
      );

      res.json({
        razorpayOrderId: order.id,
        amount: order.amount,
        currency: order.currency,
        keyId: razorpayConfig.key_id,
        paymentIds: paymentIds
      });
    } catch (error: any) {
      console.error("Error creating Razorpay order:", error);
      res.status(500).json({ message: "Failed to create payment order" });
    }
  });

  app.get('/api/payment-methods', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      // Mock payment methods for demo - in production, integrate with Stripe
      res.json([
        { id: '1', last4: '4242', brand: 'Visa', exp_month: 12, exp_year: 2026, isDefault: true },
        { id: '2', last4: '0000', brand: 'Mastercard', exp_month: 10, exp_year: 2025, isDefault: false }
      ]);
    } catch {
      res.status(500).json({ message: "Failed to fetch payment methods" });
    }
  });

  // Chat routes for tribe discussions
  app.get('/api/tribes/:tribeId/chat', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const messages = await storage.getTribeMessages(tribeId);
      res.json(messages);
    } catch (error) {
      console.error("Error fetching tribe messages:", error);
      res.status(500).json({ message: "Failed to fetch messages" });
    }
  });

  app.post('/api/tribes/:tribeId/chat', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const userId = (req as AuthenticatedRequest).user.uid;
      const messageData = { ...req.body, tribeId, userId };

      const message = await storage.createTribeMessage(messageData);
      res.json(message);
    } catch (error) {
      console.error("Error creating tribe message:", error);
      res.status(500).json({ message: "Failed to send message" });
    }
  });

  // Content Discovery routes
  app.get('/api/upcoming-content', async (req: Request, res: Response) => {
    try {
      const content = await storage.getUpcomingContent();
      res.json(content);
    } catch (error) {
      console.error("Error fetching upcoming content:", error);
      res.status(500).json({ message: "Failed to fetch upcoming content" });
    }
  });

  app.get('/api/recommendations', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const recommendations = await storage.getUserRecommendations(userId);
      res.json(recommendations);
    } catch (error) {
      console.error("Error fetching recommendations:", error);
      res.status(500).json({ message: "Failed to fetch recommendations" });
    }
  });

  app.post('/api/recommendations', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const recData = { ...req.body, userId };
      const recommendation = await storage.createRecommendation(recData);
      res.json(recommendation);
    } catch (error) {
      console.error("Error creating recommendation:", error);
      res.status(500).json({ message: "Failed to create recommendation" });
    }
  });

  // Enhanced subscription management with opt-out logic
  app.post('/api/tribes/:tribeId/remove-member', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const { userId: memberToRemove } = req.body;
      const currentUserId = (req as AuthenticatedRequest).user.uid;

      // Check if current user is tribe owner
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }
      if (tribe?.createdBy !== currentUserId) {
        return res.status(403).json({ message: "Only tribe owner can remove members" });
      }

      // Remove from tribe and revoke access to all subscriptions
      await storage.removeTribeMember(tribeId, memberToRemove);
      await storage.revokeSubscriptionAccess(tribeId, memberToRemove);

      return res.json({ success: true });
    } catch (error) {
      console.error("Error removing tribe member:", error);
      return res.status(500).json({ message: "Failed to remove member" });
    }
  });


  app.post('/api/razorpay/verify', async (req: Request, res: Response) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        tribeId,
        memberId,
        subscriptionId
      } = req.body;

      console.log(`Verifying payment: Order=${razorpay_order_id}, Payment=${razorpay_payment_id}, Tribe=${tribeId}, Member=${memberId}`);

      // Verify payment signature
      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', process.env.RAZORPAY_LIVE_KEY_SECRET)
        .update(`${razorpay_order_id}|${razorpay_payment_id}`)
        .digest('hex');

      if (expectedSignature !== razorpay_signature) {
        console.error('Invalid payment signature');
        return res.status(400).json({ success: false, message: 'Invalid payment signature' });
      }

      // Get payment details from Razorpay
      const razorpayOrder = await razorpay.orders.fetch(razorpay_order_id);
      const paymentAmount = Number(razorpayOrder.amount) / 100; // Convert from paise

      // Update member payment status in tribe document with comprehensive linking
      console.log(`Payment verified successfully. Updating tribe ${tribeId} member ${memberId} status to PAID`);

      await admin.firestore().collection('tribes').doc(tribeId).update({
        [`memberPayments.${memberId}`]: {
          status: 'paid',
          paidAt: new Date(),
          amount: paymentAmount,
          subscriptionId: subscriptionId,
          tribeId: tribeId,
          paymentId: razorpay_payment_id,
          orderId: razorpay_order_id
        }
      });

      // Link subscription to tribe if not already linked
      const tribeDoc = await admin.firestore().collection('tribes').doc(tribeId).get();
      if (tribeDoc.exists) {
        const tribeData = tribeDoc.data();
        const currentSubscriptions = tribeData?.subscriptions || [];
        if (!currentSubscriptions.includes(subscriptionId)) {
          await admin.firestore().collection('tribes').doc(tribeId).update({
            subscriptions: admin.firestore.FieldValue.arrayUnion(subscriptionId)
          });
          console.log(`Linked subscription ${subscriptionId} to tribe ${tribeData?.name}`);
        }
      }

      // Create payment record in payments collection
      await storage.createPayment({
        userId: memberId,
        subscriptionId: subscriptionId,
        amount: paymentAmount.toString(),
        dueDate: new Date(),
        status: 'paid',
        stripePaymentIntentId: razorpay_payment_id
      });

      console.log(`Payment processing complete: Member ${memberId} paid ₹${paymentAmount} for tribe ${tribeId}`);

      return res.json({
        success: true,
        message: 'Payment verified and processed successfully',
        paymentAmount,
        tribeId,
        subscriptionId
      });

    } catch (error) {
      console.error('Error verifying Razorpay payment:', error);
      return res.status(500).json({ success: false, message: 'Payment verification failed' });
    }
  });

  // Create Razorpay order for OTT subscription purchase
  app.post("/api/razorpay/create-order", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { amount, currency = 'INR', receipt } = req.body;
      // const userId = (req as AuthenticatedRequest).user.uid;
      console.log(razorpayConfig.key_id, razorpayConfig.key_secret);

      console.log('Creating Razorpay order:', { amount, currency, receipt });
      console.log('Razorpay config:', { key_id: razorpayConfig.key_id ? 'configured' : 'missing' });

      // Create Razorpay order
      const order = await createRazorpayOrder(
        amount, // Amount should already be in paise
        currency,
        receipt
      );

      console.log('Razorpay order created:', order);

      res.json({
        id: order.id,
        amount: order.amount,
        currency: order.currency,
        receipt: order.receipt
      });
    } catch (error: any) {
      console.error("Error creating Razorpay order:", error);
      console.error("Error details:", error.message, error.statusCode);
      res.status(500).json({
        message: "Failed to create Razorpay order",
        error: error.message
      });
    }
  });

  app.post("/api/subscriptions/complete-purchase", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        metadata
      } = req.body;
      const userId = (req as AuthenticatedRequest).user.uid;

      // Verify payment signature
      const isValidPayment = verifyRazorpayPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValidPayment) {
        return res.status(400).json({ message: "Payment verification failed" });
      }

      const { tribeId, platformIds, splitConfiguration } = metadata;
      const platforms = JSON.parse(platformIds);
      const splitConfig = JSON.parse(splitConfiguration);

      // Get platform details from our services
      const ottServices = await storage.getOttServices();
      const createdSubscriptions = [];

      // Get tribe details
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      // Process each platform purchase
      for (const platformName of platforms) {
        const platform = ottServices.find(service => service.name === platformName);
        if (!platform) continue;

        // Create subscription record with renewal date (30 days from now)
        const renewalDate = new Date();
        renewalDate.setMonth(renewalDate.getMonth() + 1);

        const subscription = await storage.createSubscription({
          tribeId: tribeId,
          ottServiceId: platform.id,
          email: `shared.${platformName.toLowerCase()}@${tribe.name.toLowerCase()}.com`,
          password: `temp_${Math.random().toString(36).substring(2, 15)}`,
          addedBy: userId,
          renewalDate: renewalDate,
          isActive: true
        });

        // Create payment records for each member based on split configuration
        for (const [memberId, amount] of Object.entries(splitConfig.amounts)) {
          await storage.createPayment({
            subscriptionId: subscription.id,
            userId: String(memberId),
            amount: String(amount),
            dueDate: new Date(),
            status: userId === String(memberId) ? "paid" : "pending", // Only mark purchaser as paid, others pending
            stripePaymentIntentId: razorpay_payment_id // Use the correct variable here
          });
        }

        // Log activity for subscription creation
        await storage.createActivity({
          userId: userId,
          type: "subscription_purchased",
          description: `Successfully purchased ${platform.name} subscription for tribe ${tribe.name}`,
          metadata: {
            platform: platform.name,
            tribe: tribe.name,
            // amount: paymentIntent.amount / 100, // paymentIntent is not defined, so remove or replace
            members: Object.keys(splitConfig.amounts).length
          }
        });

        createdSubscriptions.push({
          id: subscription.id,
          platform: platform.name,
          email: subscription.email,
          password: subscription.password,
          tribeId: tribeId,
          tribeName: tribe.name
        });
      }

      return res.json({
        success: true,
        message: `Successfully purchased ${platforms.length} subscription(s)!`,
        subscriptions: createdSubscriptions,
        paymentConfirmed: true
      });
    } catch (error: any) {
      console.error("Error completing purchase:", error);
      return res.status(500).json({ message: "Failed to complete purchase" });
    }
  });

  // Legacy purchase endpoint (keeping for compatibility)
  // app.post("/api/subscriptions/purchase", verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { platformId, tribeId, splitConfiguration, totalAmount } = req.body;
  //     const userId = (req as AuthenticatedRequest).user?.claims?.sub;

  //     // Get platform details from OTT_SERVICES (constants)
  //     const OTT_SERVICES = [
  //       { name: "Netflix", monthlyPrice: 15.99, color: "#E50914" },
  //       { name: "Prime Video", monthlyPrice: 8.99, color: "#00A8E1" },
  //       { name: "Disney+", monthlyPrice: 7.99, color: "#113CCF" },
  //       { name: "Hulu", monthlyPrice: 5.99, color: "#1CE783" },
  //       { name: "HBO Max", monthlyPrice: 14.99, color: "#B026FF" },
  //       { name: "Apple TV+", monthlyPrice: 4.99, color: "#000000" },
  //       { name: "Paramount+", monthlyPrice: 9.99, color: "#0064FF" },
  //       { name: "Peacock", monthlyPrice: 4.99, color: "#FA6400" }
  //     ];

  //     const platform = OTT_SERVICES.find(p => p.name === platformId);
  //     if (!platform) {
  //       return res.status(404).json({ message: "Platform not found" });
  //     }

  //     // Get tribe details
  //     const tribe = await storage.getTribe(tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     console.log(`Purchasing ${platform.name} subscription for ${tribe.name}`);
  //     console.log(`Total: $${totalAmount}, Split method: ${splitConfiguration.method}`);

  //     // Get or create OTT service in database
  //     let ottService = await storage.getOttServices().then(services => 
  //       services.find(s => s.name === platform.name)
  //     );

  //     if (!ottService) {
  //       ottService = await storage.createOttService({
  //         name: platform.name,
  //         monthlyPrice: platform.monthlyPrice.toString(),
  //         color: platform.color,
  //         iconClass: "fas fa-play"
  //       });
  //     }

  //     // Create subscription record with generated credentials
  //     const subscription = await storage.createSubscription({
  //       email: `${platform.name.toLowerCase()}_${Date.now()}@sttribe.com`,
  //       password: `secure_${Math.random().toString(36).slice(2)}`,
  //       tribeId: tribeId,
  //       ottServiceId: ottService.id,
  //       addedBy: userId,
  //       isActive: true
  //     });

  //     // Create payment records for each tribe member
  //     for (const [memberId, amount] of Object.entries(splitConfiguration.amounts)) {
  //       await storage.createPayment({
  //         subscriptionId: subscription.id,
  //         userId: memberId as string,
  //         amount: amount as number,
  //         status: "pending",
  //         dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
  //       });
  //     }

  //     // Log activity
  //     await storage.createActivity({
  //       userId: userId,
  //       type: "subscription_purchased",
  //       description: `Purchased ${platform.name} subscription for ${tribe.name}`,
  //       metadata: {
  //         platform: platform.name,
  //         tribe: tribe.name,
  //         amount: totalAmount,
  //         splitMethod: splitConfiguration.method
  //       }
  //     });

  //     res.json({ 
  //       success: true, 
  //       subscription,
  //       message: `${platform.name} subscription purchased successfully! Credentials will be shared after payment verification.`
  //     });
  //   } catch (error: any) {
  //     console.error("Error purchasing subscription:", error);
  //     res.status(500).json({ message: "Failed to purchase subscription" });
  //   }
  // });

  // Multiple subscription purchase endpoint with Stripe payment
  // app.post("/api/purchase-multiple-subscriptions", verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { subscriptions, notes, tribeId } = req.body;
  //     const userId = (req as AuthenticatedRequest).user.uid;

  //     if (!subscriptions || !Array.isArray(subscriptions) || subscriptions.length === 0) {
  //       return res.status(400).json({ message: "At least one subscription is required" });
  //     }

  //     if (!tribeId) {
  //       return res.status(400).json({ message: "Tribe selection is required" });
  //     }

  //     // Calculate total amount
  //     const totalAmount = subscriptions.reduce((total: number, sub: any) => total + parseFloat(sub.planPrice), 0);

  //     // Create Razorpay order (receipt must be <= 40 chars)
  //     const shortReceipt = `multi_${Date.now().toString().slice(-8)}`;
  //     const razorpayOrder = await createRazorpayOrder(
  //       totalAmount * 100, // Convert to paise
  //       'INR',
  //       shortReceipt
  //     );

  //     res.json({
  //       razorpayOrderId: razorpayOrder.id,
  //       amount: totalAmount * 100, // Amount in paise for Razorpay
  //       currency: 'INR',
  //       keyId: razorpayConfig.key_id,
  //       subscriptions: subscriptions,
  //       tribeId: tribeId,
  //       notes: notes
  //     });
  //   } catch (error) {
  //     console.error("Error creating payment intent:", error);
  //     res.status(500).json({ message: "Failed to create payment intent" });
  //   }
  // });

  // Razorpay payment verification endpoint
  app.post("/api/razorpay/verify-payment", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        paymentIds,
        subscriptionId,
        userId,
        amount
      } = req.body;
      // const userId = (req as AuthenticatedRequest).user.uid;

      console.log('Payment verification request:', { razorpay_order_id, razorpay_payment_id, paymentIds });

      // Verify payment signature
      const isValidPayment = verifyRazorpayPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );

      if (!isValidPayment) {
        console.log('Payment signature verification failed');
        return res.status(400).json({ message: "Payment verification failed" });
      }
      if (isValidPayment) {
        await storage.createPayment({
          userId: userId,
          subscriptionId: subscriptionId,
          amount: amount.toString(),
          status: "paid",
          dueDate: new Date(),
          stripePaymentIntentId: razorpay_payment_id
        });

      }
      // below code is not woeking as we are not sending pendindg payment ids from frontend, It was there so I have not touched this

      // Update payment status for the provided payment IDs
      if (paymentIds && Array.isArray(paymentIds)) {
        for (const paymentId of paymentIds) {
          // Clean up malformed JSON strings from frontend
          let cleanPaymentId = paymentId;
          if (typeof paymentId === 'string') {
            cleanPaymentId = paymentId.replace(/^"|"$/g, '').replace(/\["|"\]/g, '');
          }

          if (cleanPaymentId && cleanPaymentId.length > 0) {
            try {
              // await storage.updatePaymentStatus(cleanPaymentId, "paid", razorpay_payment_id);
              await storage.createPayment({
                userId: userId,
                subscriptionId: subscriptionId,
                amount: amount.toString(),
                status: "paid",
                dueDate: new Date(),
                stripePaymentIntentId: razorpay_payment_id
              });

              console.log('Updated payment status for:', cleanPaymentId);
            } catch (error) {
              console.error('Error updating payment status for:', cleanPaymentId, error);
            }
          }
        }
      }

      return res.json({
        success: true,
        message: "Payment verified successfully",
        paymentId: razorpay_payment_id
      });
    } catch (error: any) {
      console.error("Error verifying Razorpay payment:", error);
      return res.status(500).json({ message: "Payment verification failed" });
    }
  });


  app.post("/api/recharge/razorpay/verify-payment", verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const {
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature,
        userId,
        Mobilenumber,
        serviceType,
        email,
        amount,
        subscriptionId
      } = req.body;
      // const userId = (req as AuthenticatedRequest).user.uid;

      console.log('Payment verification request:', { razorpay_order_id, razorpay_payment_id });

      // Verify payment signature
      const isValidPayment = verifyRazorpayPayment(
        razorpay_order_id,
        razorpay_payment_id,
        razorpay_signature
      );
      let paymentResult
      if (!isValidPayment) {
        console.log('Payment signature verification failed');
        return res.status(400).json({ message: "Payment verification failed" });
      }
      if (isValidPayment) {
        paymentResult = await storage.createPayment({
          userId: userId,
          amount: amount.toString(),
          status: "paid",
          dueDate: new Date(),
          stripePaymentIntentId: razorpay_payment_id,
          Mobilenumber: Mobilenumber || null,
          email: email || null,
          serviceType: serviceType || null,
          subscriptionId: subscriptionId || null
        });
      }

      return res.json({
        success: true,
        message: "Payment verified successfully",
        paymentId: paymentResult?.id || null
      });
    } catch (error: any) {
      console.error("Error verifying Razorpay payment:", error);
      return res.status(500).json({ message: "Payment verification failed" });
    }
  });

  // Legacy payment confirmation endpoint
  // app.post("/api/confirm-payment", verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { paymentIntentId } = req.body;
  //     const userId = (req as AuthenticatedRequest).user.uid;

  //     // This endpoint is deprecated - using Razorpay instead
  //     res.status(400).json({ message: "Use Razorpay payment verification instead" });
  //     const subscriptions = JSON.parse(subscriptionsJson);

  //     // Get tribe
  //     const tribe = await storage.getTribe(tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     const createdSubscriptions = [];

  //     // Create subscriptions after successful payment
  //     for (const sub of subscriptions) {
  //       try {
  //         // Find or create OTT service
  //         let ottService = await storage.getOttServices().then(services => 
  //           services.find(s => s.name === sub.platformName)
  //         );

  //         if (!ottService) {
  //           ottService = await storage.createOttService({
  //             name: sub.platformName,
  //             monthlyPrice: sub.planPrice.toString(),
  //             color: "#6B73FF",
  //             iconClass: "fab fa-play",
  //           });
  //         }

  //         // Create subscription with auto-generated credentials
  //         const subscription = await storage.createSubscription({
  //           tribeId: tribeId,
  //           ottServiceId: ottService.id,
  //           email: `${sub.platformName.toLowerCase().replace(' ', '')}@sttribe.com`,
  //           password: `auto_${Date.now()}`,
  //           addedBy: userId,
  //           isActive: true,
  //           renewalDate: new Date(Date.now() + (sub.planDuration === 'yearly' ? 365 : sub.planDuration === 'quarterly' ? 90 : 30) * 24 * 60 * 60 * 1000),
  //           autoRenew: true,
  //           renewalAttempts: 0,
  //         });

  //         createdSubscriptions.push(subscription);

  //         // Create activity log
  //         await storage.createActivity({
  //           userId: userId,
  //           tribeId: tribeId,
  //           type: "subscription_purchased",
  //           description: `Purchased ${sub.platformName} ${sub.planName} plan`,
  //           metadata: {
  //             subscriptionId: subscription.id,
  //             platformName: sub.platformName,
  //             planName: sub.planName,
  //             planPrice: sub.planPrice,
  //             paymentIntentId: paymentIntentId
  //           }
  //         });
  //       } catch (error) {
  //         console.error(`Error creating subscription for ${sub.platformName}:`, error);
  //       }
  //     }

  //     res.json({
  //       success: true,
  //       message: `Successfully purchased ${subscriptions.length} subscription(s)!`,
  //       subscriptions: createdSubscriptions,
  //       tribeId: tribeId,
  //       tribeName: tribe.name
  //     });
  //   } catch (error) {
  //     console.error("Error confirming payment:", error);
  //     res.status(500).json({ message: "Failed to confirm payment" });
  //   }
  // });

  // Legacy bundle endpoint (remove the old implementation)
  // app.post("/api/purchase-subscription-bundle", verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { subscriptions, notes } = req.body;
  //     const userId = (req as AuthenticatedRequest).user.uid;

  //     if (!subscriptions || !Array.isArray(subscriptions) || subscriptions.length === 0) {
  //       return res.status(400).json({ message: "At least one subscription is required" });
  //     }

  //     // Create a personal tribe for the bundle
  //     const personalTribe = await storage.createTribe({
  //       name: `${subscriptions.map((s: any) => s.platformName).join(" + ")} Bundle`,
  //       description: `Multi-platform subscription bundle: ${subscriptions.map((s: any) => s.platformName).join(", ")}`,
  //       createdBy: userId,
  //     });

  //     // Add user as member of the tribe
  //     await storage.addTribeMember({
  //       tribeId: personalTribe.id,
  //       userId: userId,
  //       role: "admin",
  //       joinedAt: new Date(),
  //     });

  //     const createdSubscriptions = [];

  //     // Create subscriptions for each platform
  //     for (const sub of subscriptions) {
  //       // Find or create OTT service for this platform
  //       const ottServices = await storage.getOttServices();
  //       let ottService = ottServices.find((s: any) => s.name === sub.platformName);

  //       if (!ottService) {
  //         ottService = await storage.createOttService({
  //           name: sub.platformName,
  //           monthlyPrice: sub.planPrice.toString(),
  //           iconClass: "fas fa-play",
  //           color: "#6366f1"
  //         });
  //       }

  //       // Create subscription
  //       const subscription = await storage.createSubscription({
  //         tribeId: personalTribe.id,
  //         ottServiceId: ottService.id,
  //         email: email,
  //         password: password,
  //         addedBy: userId,
  //         isActive: true,
  //         renewalDate: new Date(Date.now() + (sub.planDuration === 'yearly' ? 365 : sub.planDuration === 'quarterly' ? 90 : 30) * 24 * 60 * 60 * 1000),
  //         autoRenew: true,
  //         renewalAttempts: 0,
  //       });

  //       createdSubscriptions.push(subscription);

  //       // Create activity log
  //       await storage.createActivity({
  //         userId: userId,
  //         tribeId: personalTribe.id,
  //         type: "subscription_purchased",
  //         description: `Purchased ${sub.platformName} ${sub.planName} plan as part of bundle`,
  //         metadata: {
  //           subscriptionId: subscription.id,
  //           platformName: sub.platformName,
  //           planName: sub.planName,
  //           planPrice: sub.planPrice,
  //           planDuration: sub.planDuration,
  //           bundleSize: subscriptions.length
  //         }
  //       });
  //     }

  //     res.json({ 
  //       message: "Bundle purchased successfully",
  //       tribeId: personalTribe.id,
  //       subscriptions: createdSubscriptions.length,
  //       platforms: subscriptions.map((s: any) => s.platformName)
  //     });
  //   } catch (error) {
  //     console.error("Error purchasing subscription bundle:", error);
  //     res.status(500).json({ message: "Failed to purchase subscription bundle" });
  //   }
  // });

  // // Share multiple subscriptions with individual platform credentials
  // app.post('/api/share-multiple-subscriptions', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     console.log('=== SHARE MULTIPLE SUBSCRIPTIONS REQUEST START ===');
  //     console.log('Request body:', req.body);
  //     console.log('User:', (req as AuthenticatedRequest).user);

  //     const userId = (req as AuthenticatedRequest).user?.uid || (req as AuthenticatedRequest).user?.claims?.sub;
  //     const { subscriptions, tribeId, sendPaymentNotifications, splitMethod, splitConfiguration } = req.body;

  //     console.log('Extracted values:', { userId, tribeId, subscriptionsCount: subscriptions?.length });

  //     if (!subscriptions || subscriptions.length === 0) {
  //       return res.status(400).json({ message: "At least one subscription is required" });
  //     }

  //     if (!tribeId) {
  //       return res.status(400).json({ message: "Tribe selection is required for sharing" });
  //     }

  //     // Verify tribe access and get tribe details
  //     const tribe = await storage.getTribe(tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     // Check if user is a member of the tribe
  //     console.log('Debug membership check:', {
  //       userId,
  //       tribeMembers: tribe.members.map((m: { userId: any; id: any; }) => ({ userId: m.userId, id: m.id })),
  //       reqUser: (req as AuthenticatedRequest).user
  //     });

  //     // Try multiple ID formats for membership check
  //     const isMember = tribe.members.some((member: { userId: string; id: string; }) => 
  //       member.userId === userId || 
  //       member.userId === (req as AuthenticatedRequest).user?.uid ||
  //       member.id === userId ||
  //       member.id === (req as AuthenticatedRequest).user?.uid
  //     );

  //     if (!isMember) {
  //       return res.status(403).json({ 
  //         message: "You are not a member of this tribe",
  //         debug: { userId, availableMembers: tribe.members.length }
  //       });
  //     }

  //     const createdSubscriptions = [];
  //     for (const subscription of subscriptions) {
  //       try {
  //         // Find the OTT service
  //         let ottService = await storage.getOttServices().then(services => 
  //           services.find(s => s.name === subscription.platformName)
  //         );

  //         // Create OTT service if it doesn't exist
  //         if (!ottService) {
  //           ottService = await storage.createOttService({
  //             name: subscription.platformName,
  //             logoUrl: "",
  //             websiteUrl: "",
  //             category: "general",
  //           });
  //         }

  //         // Calculate renewal date based on plan duration
  //         const renewalDate = new Date();
  //         if (subscription.planDuration === 'yearly') {
  //           renewalDate.setFullYear(renewalDate.getFullYear() + 1);
  //         } else if (subscription.planDuration === 'monthly') {
  //           renewalDate.setMonth(renewalDate.getMonth() + 1);
  //         } else {
  //           renewalDate.setMonth(renewalDate.getMonth() + 1); // Default to monthly
  //         }

  //         // Create subscription with correct schema parameters
  //         const newSubscription = await storage.createSubscription({
  //           tribeId: tribeId,
  //           ottServiceId: ottService.id,
  //           email: subscription.email,
  //           password: subscription.password,
  //           addedBy: userId,
  //           isActive: true,
  //           renewalDate: renewalDate,
  //           autoRenew: true,
  //           renewalAttempts: 0,
  //           splitMethod: splitMethod || "equal",
  //           splitConfiguration: splitConfiguration || null,
  //         });

  //         createdSubscriptions.push(newSubscription);

  //         // Create payment records for each tribe member
  //         const baseServicePrice = parseFloat(ottService.monthlyPrice);
  //         const members = tribe.members || [];

  //         for (const member of members) {
  //           const dueDate = new Date();
  //           dueDate.setDate(dueDate.getDate() + 7); // Payment due in 7 days

  //           let amount = 0;

  //           // Calculate amount based on split method
  //           switch (splitMethod || 'equal') {
  //             case 'equal': {
  //               // For equal split, divide total price + platform fee
  //               const totalWithFee = baseServicePrice * 1.09;
  //               amount = totalWithFee / members.length;
  //               break;
  //             }
  //             case 'custom':
  //               // For custom split, use exact amounts specified by user
  //               amount = splitConfiguration[member.userId] || 0;
  //               break;
  //             case 'percentage': {
  //               // For percentage split, calculate from total price + platform fee
  //               const totalWithFeePercent = baseServicePrice * 1.09;
  //               const percentage = splitConfiguration[member.userId] || 0;
  //               amount = (totalWithFeePercent * percentage) / 100;
  //               break;
  //             }
  //             default: {
  //                 const totalWithFeeDefault = baseServicePrice * 1.09;
  //                 amount = totalWithFeeDefault / members.length;
  //             }
  //           }

  //           // Create payment record
  //           await storage.createPayment({
  //             subscriptionId: newSubscription.id,
  //             userId: member.userId,
  //             amount: amount.toString(),
  //             dueDate: dueDate,
  //             status: member.userId === userId ? "paid" : "pending", // Mark sharer as paid, others pending
  //           });
  //         }

  //         // Create activity log
  //         await storage.createActivity({
  //           userId: userId,
  //           type: "subscription_shared",
  //           description: `Shared ${subscription.platformName} (${subscription.planName}) with ${tribe.name}`,
  //           metadata: {
  //             platformName: subscription.platformName,
  //             planName: subscription.planName,
  //             tribeId: tribeId,
  //             tribeName: tribe.name,
  //           },
  //         });

  //         // Send payment notifications to tribe members if requested
  //         if (sendPaymentNotifications) {
  //           for (const member of tribe.members) {
  //             if (member.userId !== userId) { // Don't notify the person sharing
  //               await storage.createActivity({
  //                 userId: member.userId,
  //                 type: "payment_request",
  //                 description: `Payment request for ${subscription.platformName} subscription shared by ${req.user?.claims?.first_name || 'member'}`,
  //                 metadata: {
  //                   platformName: subscription.platformName,
  //                   planName: subscription.planName,
  //                   planPrice: subscription.planPrice,
  //                   tribeId: tribeId,
  //                   tribeName: tribe.name,
  //                   sharedBy: userId,
  //                 },
  //               });
  //             }
  //           }
  //         }

  //       } catch (error) {
  //         console.error(`Error creating subscription for ${subscription.platformName}:`, error);
  //       }
  //     }

  //     // Send WhatsApp notifications to tribe members
  //     if (sendPaymentNotifications && tribe.members && tribe.members.length > 1) {
  //       try {
  //         const platformNames = subscriptions.map((s: any) => s.platformName).join(', ');
  //         const totalAmount = subscriptions.reduce((sum: number, s: any) => sum + s.planPrice, 0);
  //         const platformFee = Math.round(totalAmount * 0.09);
  //         const totalWithFee = totalAmount + platformFee;
  //         const splitAmount = Math.round(totalWithFee / tribe.members.length);

  //         for (const member of tribe.members) {
  //           if (member.userId !== userId && member.phoneNumber) {
  //             const whatsappMessage = `🎬 New Subscription Shared!\n\n` +
  //               `${req.user?.firstName || 'A member'} has shared ${platformNames} subscriptions with ${tribe.name}.\n\n` +
  //               `💰 Your share: ₹${splitAmount}\n` +
  //               `📱 Login to STTribe app to view credentials and set your payment preference.\n\n` +
  //               `Thank you for being part of our community! 🚀`;

  //             // Send WhatsApp notification (requires Twilio integration)
  //             // This would be implemented with Twilio WhatsApp API
  //             console.log(`WhatsApp notification sent to ${member.phoneNumber}: ${whatsappMessage}`);
  //           }
  //         }
  //       } catch (whatsappError) {
  //         console.error("WhatsApp notification error:", whatsappError);
  //       }
  //     }

  //     res.json({ 
  //       message: "Subscriptions shared successfully",
  //       tribeId: tribeId,
  //       tribeName: tribe.name,
  //       subscriptions: createdSubscriptions.length,
  //       platforms: subscriptions.map((s: any) => s.platformName),
  //       notificationsSent: sendPaymentNotifications ? tribe.members.length - 1 : 0,
  //       whatsappNotifications: sendPaymentNotifications ? "sent" : "skipped",
  //     });
  //   } catch (error) {
  //     console.error("Error sharing subscriptions:", error);
  //     res.status(500).json({ message: "Failed to share subscriptions" });
  //   }
  // });

  // Auto-fix payment amounts on subscription fetch
  app.get('/api/subscriptions', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const subscriptions = await storage.getUserSubscriptions(userId);

      // Force update payment amounts for custom splits
      for (const subscription of subscriptions) {
        if (subscription.splitMethod === 'custom' && subscription.splitConfiguration &&
          subscription.payments && subscription.payments.length > 0) {

          console.log(`Force-fixing payments for subscription ${subscription.id} with custom split`);
          console.log('Split configuration:', subscription.splitConfiguration);

          const members = subscription.tribe?.members || [];
          for (const member of members) {
            const expectedAmount = subscription.splitConfiguration[member.userId];
            const existingPayment = subscription.payments.find((p: any) => p.userId === member.userId);

            if (existingPayment && expectedAmount !== undefined) {
              const currentAmount = parseFloat(existingPayment.amount || '0');
              console.log(`Payment for ${member.userId}: current=${currentAmount}, expected=${expectedAmount}`);

              // Always update if amounts don't match exactly
              if (currentAmount !== expectedAmount) {
                console.log(`Force-updating payment amount for ${member.userId}: ${currentAmount} -> ${expectedAmount}`);
                await storage.updatePaymentAmount(subscription.id, member.userId, expectedAmount.toString());
              }
            }
          }
        }
      }

      // Fetch updated subscriptions after fixes
      const updatedSubscriptions = await storage.getUserSubscriptions(userId);
      res.json(updatedSubscriptions);
    } catch (error) {
      console.error("Error fetching subscriptions:", error);
      res.status(500).json({ message: "Failed to fetch subscriptions" });
    }
  });



  // Delete subscription endpoint
  // app.delete('/api/subscriptions/:id', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const userId = (req as AuthenticatedRequest).user.uid;
  //     const subscriptionId = req.params.id;

  //     // Get subscription to check ownership
  //     const subscription = await storage.getSubscription(subscriptionId);

  //     if (!subscription) {
  //       return res.status(404).json({ message: "Subscription not found" });
  //     }

  //     // Only the subscription creator can delete it
  //     if (subscription.addedBy !== userId) {
  //       return res.status(403).json({ message: "Only the subscription creator can delete it" });
  //     }

  //     // Delete all related payment records first
  //     if (subscription.payments) {
  //       for (const payment of subscription.payments) {
  //         await storage.deletePayment(payment.id);
  //       }
  //     }

  //     // Delete the subscription
  //     await storage.deleteSubscription(subscriptionId);

  //     // Log activity
  //     await storage.createActivity({
  //       type: "subscription_deleted",
  //       userId: userId,
  //       description: `Deleted ${subscription.ottService?.name} subscription`,
  //       tribeId: subscription.tribeId
  //     });

  //     res.json({ message: "Subscription deleted successfully" });
  //   } catch (error) {
  //     console.error("Error deleting subscription:", error);
  //     res.status(500).json({ message: "Failed to delete subscription" });
  //   }
  // });

  // // Admin delete subscription endpoint
  app.delete('/api/subscriptions/:id/admin-delete', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const subscriptionId = req.params.id;
      const { adminUserId } = req.body;
      const userId = (req as AuthenticatedRequest).user.uid;

      // Verify the requesting user is the admin user
      if (userId !== adminUserId) {
        return res.status(403).json({ message: "Unauthorized: Admin access required" });
      }

      // Get subscription details
      const subscription = await storage.getSubscription(subscriptionId);
      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Get tribe to verify admin status
      const tribe = await storage.getTribe(subscription.tribeId);
      if (!tribe) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      // Check if user is admin/owner of the tribe
      const userMember = tribe.members?.find((member: { userId: string; }) => member.userId === userId);
      const isAdmin = userMember?.role === 'admin' || userMember?.role === 'owner';

      if (!isAdmin) {
        return res.status(403).json({ message: "Only tribe admins can delete subscriptions" });
      }

      // Remove subscription ID from tribe's subscriptions array
      if (tribe.subscriptions && Array.isArray(tribe.subscriptions)) {
        const updatedSubscriptions = tribe.subscriptions.filter((subId: string) => subId !== subscriptionId);
        // Update the tribe with new subscriptions array
        await storage.updateTribeSubscriptions(tribe.id, updatedSubscriptions);
      }

      // Delete related payment records
      if (subscription.payments) {
        for (const payment of subscription.payments) {
          try {
            await storage.deletePayment(payment.id);
          } catch (error) {
            console.log(`Payment ${payment.id} may not exist or already deleted`);
          }
        }
      }

      // Delete the subscription
      await storage.deleteSubscription(subscriptionId);

      // Log activity
      await storage.createActivity({
        type: "subscription_deleted",
        userId: userId,
        description: `Admin deleted ${subscription.ottService?.name} subscription`,
        tribeId: subscription.tribeId
      });

      return res.json({
        message: "Subscription deleted successfully",
        subscriptionName: subscription.ottService?.name
      });
    } catch (error) {
      console.error("Error deleting subscription:", error);
      return res.status(500).json({ message: "Failed to delete subscription" });
    }
  });

  // // Get subscription credentials (only if user has paid)
  // app.get('/api/subscriptions/:id/credentials', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const subscriptionId = req.params.id;
  //     const userId = (req as AuthenticatedRequest).user.uid;

  //     // Get subscription details
  //     const subscription = await storage.getSubscription(subscriptionId);
  //     if (!subscription) {
  //       return res.status(404).json({ message: "Subscription not found" });
  //     }

  //     // Check if user is member of the tribe
  //     const tribe = await storage.getTribe(subscription.tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     const isMember = tribe.members?.some((member: { userId: string; }) => member.userId === userId);
  //     if (!isMember) {
  //       return res.status(403).json({ message: "You are not a member of this tribe" });
  //     }

  //     // Check if user has paid their share
  //     const userPayment = subscription.payments?.find((payment: { userId: string; }) => payment.userId === userId);
  //     if (!userPayment || userPayment.status !== 'paid') {
  //       return res.status(402).json({ message: "Payment required to view credentials" });
  //     }

  //     // Return credentials
  //     res.json({
  //       email: subscription.email,
  //       password: subscription.password,
  //       platformName: subscription.ottService?.name,
  //       subscriptionId: subscription.id
  //     });

  //   } catch (error) {
  //     console.error("Error fetching credentials:", error);
  //     res.status(500).json({ message: "Failed to fetch credentials" });
  //   }
  // });

  // // WhatsApp tribe notification endpoint
  // app.post('/api/tribes/:id/whatsapp-notification', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const tribeId = req.params.id;
  //     const { message } = req.body;
  //     const userId = (req as AuthenticatedRequest).user?.uid;

  //     // Get tribe details
  //     const tribe = await storage.getTribe(tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     // Check if user is member of tribe
  //     const isMember = tribe.members?.some((member: { userId: string; }) => member.userId === userId);
  //     if (!isMember) {
  //       return res.status(403).json({ message: "You are not a member of this tribe" });
  //     }

  //     let notificationsSent = 0;

  //     // Send WhatsApp notifications to all tribe members
  //     if (tribe.members && tribe.members.length > 0) {
  //       for (const member of tribe.members) {
  //         if (member.userId !== userId && member.user?.phoneNumber) {
  //           const whatsappMessage = `🎬 Sttribe Update!\n\n` +
  //             `${(req as AuthenticatedRequest).user?.firstName || 'A member'} from ${tribe.name} tribe:\n` +
  //             `${message}\n\n` +
  //             `📱 Check your Sttribe app for more details.\n\n` +
  //             `Stay connected with your tribe! 🚀`;

  //           // Log WhatsApp message (integrate with Twilio WhatsApp API in production)
  //           console.log(`WhatsApp notification to ${member.user.phoneNumber}: ${whatsappMessage}`);
  //           notificationsSent++;

  //           // Create activity for the notification
  //           await storage.createActivity({
  //             userId: member.userId,
  //             type: "whatsapp_notification_sent",
  //             description: `WhatsApp notification sent from tribe member`,
  //             metadata: {
  //               tribeId,
  //               tribeName: tribe.name,
  //               senderName: (req as AuthenticatedRequest).user?.firstName || 'Member',
  //               messagePreview: message.substring(0, 50),
  //               phoneNumber: member.user.phoneNumber.slice(-4), // Only store last 4 digits
  //             },
  //           });
  //         }
  //       }
  //     }

  //     res.json({
  //       message: "WhatsApp notifications sent successfully",
  //       notificationsSent,
  //       tribeName: tribe.name
  //     });

  //   } catch (error) {
  //     console.error("WhatsApp tribe notification error:", error);
  //     res.status(500).json({ message: "Failed to send WhatsApp notifications" });
  //   }
  // });

  // // WhatsApp Notification API endpoint
  // app.post('/api/send-whatsapp-notification', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { subscriptionId, tribeId, platformName, planPrice } = req.body;
  //     const userId = (req as AuthenticatedRequest).user?.uid;

  //     if (!subscriptionId || !tribeId || !platformName) {
  //       return res.status(400).json({ message: "Missing required fields" });
  //     }

  //     // Get tribe details and members
  //     const tribe = await storage.getTribe(tribeId);
  //     if (!tribe) {
  //       return res.status(404).json({ message: "Tribe not found" });
  //     }

  //     // Calculate split amount (including 9% platform fee)
  //     const subscriptionTotal = parseFloat(planPrice) || 0;
  //     const platformFee = Math.round(subscriptionTotal * 0.09);
  //     const totalWithFee = subscriptionTotal + platformFee;
  //     const splitAmount = Math.round(totalWithFee / (tribe.members?.length || 1));

  //     let notificationsSent = 0;

  //     // Send WhatsApp notifications to tribe members (excluding the sender)
  //     if (tribe.members && tribe.members.length > 1) {
  //       for (const member of tribe.members) {
  //         if (member.userId !== userId && member.phoneNumber) {
  //           const whatsappMessage = `🎬 Subscription Update!\n\n` +
  //             `${(req as AuthenticatedRequest).user?.firstName || 'A member'} has shared ${platformName} subscription with ${tribe.name}.\n\n` +
  //             `💰 Your share: ₹${splitAmount}\n` +
  //             `📱 Login to STTribe app to view credentials and manage your payment.\n\n` +
  //             `Access your subscriptions now! 🚀`;

  //           // Log the WhatsApp message (in production, this would integrate with Twilio WhatsApp API)
  //           console.log(`WhatsApp notification to ${member.phoneNumber}:`, whatsappMessage);
  //           notificationsSent++;

  //           // Create activity for the notification
  //           await storage.createActivity({
  //             userId: member.userId,
  //             type: "whatsapp_notification_sent",
  //             description: `WhatsApp notification sent for ${platformName} subscription sharing`,
  //             metadata: {
  //               platformName,
  //               tribeId,
  //               tribeName: tribe.name,
  //               splitAmount,
  //               phoneNumber: member.phoneNumber.slice(-4), // Only store last 4 digits for privacy
  //             },
  //           });
  //         }
  //       }
  //     }

  //     res.json({
  //       message: "WhatsApp notifications sent successfully",
  //       notificationsSent,
  //       tribeName: tribe.name,
  //       platformName,
  //       splitAmount,
  //     });

  //   } catch (error) {
  //     console.error("WhatsApp notification error:", error);
  //     res.status(500).json({ message: "Failed to send WhatsApp notifications" });
  //   }
  // });

  // Dummy Payment Completion for Testing
  app.post('/api/payments/complete-test', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { paymentId, amount } = req.body;
      const userId = (req as AuthenticatedRequest).user?.uid;

      // Mark payment as completed for testing
      if (typeof (storage as any).updatePaymentStatus === 'function') {
        await (storage as any).updatePaymentStatus(paymentId, "paid", `test_payment_${Date.now()}`);
      } else if (typeof (storage as any).updatePayment === 'function') {
        await (storage as any).updatePayment(paymentId, { status: "paid", stripePaymentIntentId: `test_payment_${Date.now()}` });
      } else {
        throw new Error("No method available to update payment status on storage");
      }

      // Create activity for payment completion
      await storage.createActivity({
        userId: userId,
        type: "payment_completed",
        description: `Test payment of ₹${amount} completed successfully`,
        metadata: {
          paymentId,
          amount,
          testMode: true
        }
      });

      res.json({
        message: "Test payment completed successfully",
        paymentId,
        amount
      });
    } catch (error) {
      console.error("Test payment completion error:", error);
      res.status(500).json({ message: "Failed to complete test payment" });
    }
  });

  // Simple subscription purchase for testing (bypasses Stripe)
  app.post('/api/purchase-test', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { platforms, tribeId } = req.body;
      const userId = (req as AuthenticatedRequest).user?.uid;

      if (!platforms || !tribeId) {
        res.status(400).json({ message: "Missing required fields" });
        return;
      }

      // Get tribe details
      const tribe = await storage.getTribe(tribeId);
      if (!tribe) {
        res.status(404).json({ message: "Tribe not found" });
        return;
      }

      // Get platform details
      const ottServices = await storage.getOttServices();
      const createdSubscriptions = [];

      // Process each platform purchase
      for (const platformName of platforms) {
        const platform = ottServices.find(service => service.name === platformName);
        if (!platform) continue;

        // Create subscription record
        const renewalDate = new Date();
        renewalDate.setMonth(renewalDate.getMonth() + 1);

        const subscription = await storage.createSubscription({
          tribeId: tribeId,
          ottServiceId: platform.id,
          email: `test.${platformName.toLowerCase()}@${tribe.name.toLowerCase()}.com`,
          password: `test_password_${Math.random().toString(36).substring(2, 8)}`,
          addedBy: userId,
          renewalDate: renewalDate,
          isActive: true
        });

        // Calculate split amount (including 9% platform fee)
        const subscriptionTotal = parseFloat(platform.monthlyPrice);
        const platformFee = Math.round(subscriptionTotal * 0.09);
        const totalWithFee = subscriptionTotal + platformFee;
        const splitAmount = Math.round(totalWithFee / (tribe.members?.length || 1));

        // Create payment records for each member
        for (const member of tribe.members || []) {
          await storage.createPayment({
            subscriptionId: subscription.id,
            userId: member.userId,
            amount: String(splitAmount),
            dueDate: new Date(),
            status: userId === member.userId ? "paid" : "pending",
            stripePaymentIntentId: `test_${Date.now()}_${member.userId}`
          });
        }

        createdSubscriptions.push({
          id: subscription.id,
          platform: platform.name,
          email: subscription.email,
          password: subscription.password
        });
      }

      res.json({
        message: "Test subscriptions created successfully",
        subscriptions: createdSubscriptions,
        testMode: true
      });

      return;
    } catch (error) {
      console.error("Test purchase error:", error);
      res.status(500).json({ message: "Failed to create test subscriptions" });
      return;
    }
  });

  // OTT Content Discovery API endpoints
  app.get('/api/content/search', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { query } = req.query;
      if (!query || typeof query !== 'string' || query.trim().length === 0) {
        // Return empty results for empty queries instead of error
        return res.json([]);
      }

      const content = await ottManager.searchContent(query);
      return res.json(content);
    } catch (error: any) {
      console.error("Content search error:", error);
      // Return empty array instead of error for better UX
      return res.json([]);
    }
  });

  app.get('/api/content/platform/:platform', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { platform } = req.params;
      const content = await ottManager.getContentByPlatform(platform);
      res.json(content);
    } catch (error: any) {
      console.error("Platform content error:", error);
      res.status(500).json({
        message: "Failed to fetch platform content",
        error: error.message
      });
    }
  });

  app.get('/api/content/category/:category', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { category } = req.params;
      const content = await ottManager.getContentByCategory(category);
      res.json(content);
    } catch (error: any) {
      console.error("Category content error:", error);
      res.status(500).json({
        message: "Failed to fetch category content",
        error: error.message
      });
    }
  });

  // Enhanced OTT Plans API with real provider integration
  app.get('/api/ott/plans/:platform', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { platform } = req.params;

      // Get plans from external APIs (PaySprint/RC Soft)
      const externalPlans = await ottManager.getAvailablePlans(platform);

      // Fallback to our static plans if external APIs aren't available
      const staticPlans = await storage.getOttServices().then(services => {
        const service = services.find(s => s.name.toLowerCase().includes(platform.toLowerCase()));
        return service ? [{
          id: service.id,
          platform: service.name,
          name: 'Standard Plan',
          duration: 'monthly',
          price: parseFloat(service.monthlyPrice),
          features: ['Standard access'],
          provider: 'stripe' as const
        }] : [];
      });

      const allPlans = [...externalPlans, ...staticPlans];
      res.json(allPlans);
    } catch (error: any) {
      console.error("Plans fetch error:", error);
      res.status(500).json({
        message: "Failed to fetch subscription plans",
        error: error.message
      });
    }
  });

  // Real subscription activation endpoint
  app.post('/api/activate-subscription', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { plan, userDetails } = req.body;
      const userId = (req as AuthenticatedRequest).user.uid;

      if (!plan || !userDetails) {
        return res.status(400).json({ message: "Plan and user details are required" });
      }

      // Activate subscription through external provider
      const activation = await ottManager.activateSubscription(plan, {
        ...userDetails,
        userId: userId
      });

      // Store activation details in our database
      await storage.createActivity({
        userId: userId,
        tribeId: userDetails.tribeId || 'personal',
        type: 'subscription_activated',
        description: `Activated ${activation.platform} subscription via ${plan.provider}`,
        metadata: {
          platform: activation.platform,
          plan: activation.plan,
          provider: plan.provider,
          validUntil: activation.validUntil,
          accessCode: activation.accessCode
        }
      });

      return res.json({
        success: true,
        message: "Subscription activated successfully",
        activation: activation
      });
    } catch (error: any) {
      console.error("Subscription activation error:", error);
      return res.status(500).json({
        message: "Failed to activate subscription",
        error: error.message,
        suggestion: "Please check if PaySprint or RC Soft API keys are configured"
      });
    }
  });

  // Smart tribe matching based on content preferences
  app.get('/api/tribes/smart-match', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const { platforms } = req.query;
      const userId = (req as AuthenticatedRequest).user.uid;

      // Get all tribes
      const allTribes = await storage.getUserTribes(userId);

      // Filter tribes based on shared platform interests
      const matchingTribes = allTribes.filter(tribe => {
        if (platforms && typeof platforms === 'string') {
          const requestedPlatforms = platforms.split(',');
          const tribeHasPlatforms = tribe.subscriptions.some((sub: { ottService: { name: string; }; }) =>
            requestedPlatforms.some(platform =>
              sub.ottService.name.toLowerCase().includes(platform.toLowerCase())
            )
          );
          return tribeHasPlatforms;
        }
        return true;
      });

      res.json({
        matches: matchingTribes,
        suggestion: matchingTribes.length > 0 ?
          "Found tribes with similar platform interests" :
          "No matching tribes found - consider creating a new tribe"
      });
    } catch (error: any) {
      console.error("Smart matching error:", error);
      res.status(500).json({ message: "Failed to find tribe matches" });
    }
  });

  // Fix tribe member ID
  app.post('/api/tribes/:tribeId/fix-member', async (req: Request, res: Response) => {
    try {
      const { tribeId } = req.params;
      const { oldUserId, newUserId } = req.body;

      console.log(`Fixing tribe member ID: ${oldUserId} -> ${newUserId} for tribe ${tribeId}`);

      // Use the storage instance to fix the member ID
      const storageInstance = storage as any;
      await storageInstance.fixTribeMemberUserId(tribeId, oldUserId, newUserId);

      res.json({
        success: true,
        message: 'Member ID updated successfully',
        oldUserId,
        newUserId
      });

    } catch (error) {
      console.error('Error fixing tribe member ID:', error);
      res.status(500).json({ message: 'Failed to fix member ID' });
    }
  });

  // OTT platform availability and real-time pricing
  app.get('/api/ott/availability', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      // Check which platforms are available through our providers
      const availablePlatforms = [];

      // This would be expanded with real API calls to check platform availability
      const staticPlatforms = await storage.getOttServices();

      for (const platform of staticPlatforms) {
        try {
          const plans = await ottManager.getAvailablePlans(platform.name);
          availablePlatforms.push({
            platform: platform.name,
            available: plans.length > 0,
            providers: plans.map(p => p.provider),
            lowestPrice: plans.length > 0 ? Math.min(...plans.map(p => p.price)) : null
          });
        } catch (error) {
          availablePlatforms.push({
            platform: platform.name,
            available: false,
            providers: ['stripe'],
            lowestPrice: parseFloat(platform.monthlyPrice)
          });
        }
      }

      res.json({
        platforms: availablePlatforms,
        lastUpdated: new Date().toISOString()
      });
    } catch (error: any) {
      console.error("Availability check error:", error);
      res.status(500).json({ message: "Failed to check platform availability" });
    }
  });

  // Fix existing OTT services with missing pricing data
  app.post('/api/admin/fix-ott-pricing', async (req: Request, res: Response) => {
    try {
      const { serviceId, monthlyPrice } = req.body;

      if (!serviceId || !monthlyPrice) {
        return res.status(400).json({ message: "Service ID and monthly price are required" });
      }

      // Update the OTT service with pricing data
      await (storage as any).db.collection("ottServices").doc(serviceId).update({
        monthlyPrice: monthlyPrice.toString(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      console.log(`Updated OTT service ${serviceId} with price ${monthlyPrice}`);
      return res.json({ success: true, message: "OTT service pricing updated" });
    } catch (error) {
      console.error("Error updating OTT service pricing:", error);
      return res.status(500).json({ message: "Failed to update pricing" });
    }
  });

  // Fix payment amounts for subscriptions with corrected pricing
  app.post('/api/admin/fix-payment-amounts', async (req: Request, res: Response) => {
    try {
      const { subscriptionId } = req.body;

      if (!subscriptionId) {
        return res.status(400).json({ message: "Subscription ID is required" });
      }

      // Get subscription data with OTT service pricing
      const subscriptionDoc = await (storage as any).db.collection("subscriptions").doc(subscriptionId).get();
      if (!subscriptionDoc.exists) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      const subscriptionData = subscriptionDoc.data();
      const ottServiceDoc = await (storage as any).db.collection("ottServices").doc(subscriptionData.ottServiceId).get();

      if (!ottServiceDoc.exists) {
        return res.status(404).json({ message: "OTT service not found" });
      }

      const ottServiceData = ottServiceDoc.data();
      const monthlyPrice = parseFloat(ottServiceData.monthlyPrice || 0);

      if (monthlyPrice <= 0) {
        return res.status(400).json({ message: "Invalid monthly price for OTT service" });
      }

      // Get tribe data to calculate member count
      const tribeDoc = await (storage as any).db.collection("tribes").doc(subscriptionData.tribeId).get();
      if (!tribeDoc.exists) {
        return res.status(404).json({ message: "Tribe not found" });
      }

      const tribeData = tribeDoc.data();
      const memberCount = tribeData.memberIds ? tribeData.memberIds.length : 1;

      // Calculate split amount with 9% platform fee
      const baseAmount = monthlyPrice / memberCount;
      const finalAmount = Math.round((baseAmount * 1.09) * 100) / 100; // 9% fee + rounding

      // Update all payments for this subscription
      const paymentsSnapshot = await (storage as any).db.collection("payments")
        .where("subscriptionId", "==", subscriptionId)
        .get();

      const updatePromises = paymentsSnapshot.docs.map((paymentDoc: { ref: { update: (arg0: { amount: string; updatedAt: admin.firestore.FieldValue; }) => any; }; }) => {
        return paymentDoc.ref.update({
          amount: finalAmount.toString(),
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });

      await Promise.all(updatePromises);

      console.log(`Updated ${paymentsSnapshot.docs.length} payments for subscription ${subscriptionId} with amount ₹${finalAmount}`);
      return res.json({
        success: true,
        message: "Payment amounts updated successfully",
        updatedPayments: paymentsSnapshot.docs.length,
        newAmount: finalAmount
      });
    } catch (error) {
      console.error("Error updating payment amounts:", error);
      return res.status(500).json({ message: "Failed to update payment amounts" });
    }
  });

  // Clean specific test user subscriptions (keep only Razorpay paid ones)
  app.delete('/api/admin/cleanup-test-users', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const user = await storage.getUser(userId);

      // Only allow specific admin users to clean test data
      if (!user || !['patil.sangamesh29@gmail.com', 'admin@sttribe.com'].includes(user.email || '')) {
        return res.status(403).json({ message: "Unauthorized: Admin access required" });
      }

      const testUsers = [
        'patil.sangamesh29@gmail.com',
        'sangaa.patil@gmail.com',
        '9538888024',
        '9019344426'
      ];

      let cleanedCount = 0;
      let keptCount = 0;

      // Get all subscriptions
      const subscriptionsSnapshot = await admin.firestore().collection('subscriptions').get();

      for (const subDoc of subscriptionsSnapshot.docs) {
        const subData = subDoc.data();
        const addedBy = subData.addedBy || '';

        // Check if subscription belongs to test users
        const isTestUserSubscription = testUsers.some(testUser =>
          addedBy === testUser ||
          addedBy.includes(testUser) ||
          (subData.email && subData.email === testUser) ||
          (subData.phoneNumber && subData.phoneNumber === testUser)
        );

        if (isTestUserSubscription) {
          // Check if this subscription has successful Razorpay payments
          const paymentsSnapshot = await admin.firestore().collection('payments')
            .where('subscriptionId', '==', subDoc.id)
            .where('status', '==', 'completed')
            .get();

          if (paymentsSnapshot.empty) {
            // No successful payments - delete this test subscription
            await subDoc.ref.delete();
            cleanedCount++;
            console.log(`Deleted test subscription ${subDoc.id} for user ${addedBy}`);
          } else {
            // Has successful payments - keep it
            keptCount++;
            console.log(`Kept paid subscription ${subDoc.id} for user ${addedBy}`);
          }
        }
      }

      return res.json({
        success: true,
        message: `Cleaned ${cleanedCount} test subscriptions, kept ${keptCount} paid ones`,
        cleanedCount,
        keptCount
      });
    } catch (error) {
      console.error('Test user cleanup error:', error);
      return res.status(500).json({ error: 'Failed to cleanup test user subscriptions' });
    }
  });

  // Clean test data endpoint (admin only)
  // app.delete('/api/admin/cleanup-test-data', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const userId = (req as AuthenticatedRequest).user.uid;
  //     const user = await storage.getUser(userId);

  //     // Only allow specific admin users to clean test data
  //     if (!user || !['patil.sangamesh29@gmail.com', 'admin@sttribe.com'].includes(user.email || '')) {
  //       return res.status(403).json({ message: "Unauthorized: Admin access required" });
  //     }

  //     // Clean up duplicates and test subscriptions
  //     const batch = admin.firestore().batch();
  //     let deletedCount = 0;

  //     // Get all subscriptions and remove duplicates
  //     const subscriptionsSnapshot = await admin.firestore().collection('subscriptions').get();
  //     const seenSubscriptions = new Set();

  //     for (const doc of subscriptionsSnapshot.docs) {
  //       const data = doc.data();
  //       const subscriptionKey = `${data.tribeId}-${data.ottServiceId}-${data.addedBy}`;
  //       const cost = parseFloat(data.cost || '0');
  //       const email = data.email || '';
  //       const password = data.password || '';

  //       // Delete if duplicate or has ₹0 amount or test data
  //       if (seenSubscriptions.has(subscriptionKey) || 
  //           cost === 0 || 
  //           email.toLowerCase().includes('test') || 
  //           password.toLowerCase().includes('test') ||
  //           email.toLowerCase().includes('dummy') ||
  //           password.toLowerCase().includes('dummy')) {
  //         batch.delete(doc.ref);
  //         deletedCount++;
  //       } else {
  //         seenSubscriptions.add(subscriptionKey);
  //       }
  //     }

  //     // Delete test tribes (keep real ones based on creation date or specific criteria)
  //     const tribesSnapshot = await admin.firestore().collection('tribes').get();
  //     let testTribesCount = 0;
  //     tribesSnapshot.docs.forEach(doc => {
  //       const data = doc.data();
  //       // Only delete tribes that look like test data
  //       if (data.name?.toLowerCase().includes('test') || 
  //           data.description?.toLowerCase().includes('test') ||
  //           data.name?.toLowerCase().includes('dummy') ||
  //           data.description?.toLowerCase().includes('dummy')) {
  //         batch.delete(doc.ref);
  //         testTribesCount++;
  //       }
  //     });

  //     // Delete test payments
  //     const paymentsSnapshot = await db.collection('payments').get();
  //     paymentsSnapshot.docs.forEach((doc: { ref: admin.firestore.DocumentReference<any, any>; }) => {
  //       batch.delete(doc.ref);
  //     });

  //     await batch.commit();

  //     res.json({ 
  //       success: true, 
  //       message: "Duplicates and test data cleaned successfully",
  //       deletedItems: deletedCount
  //     });
  //   } catch (error) {
  //     console.error("Error cleaning test data:", error);
  //     res.status(500).json({ message: "Failed to clean test data" });
  //   }
  // });

  // Comprehensive cleanup endpoint for duplicates and invalid data
  // app.post('/api/admin/cleanup-duplicates', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const batch = db.batch();
  //     let deletedCount = 0;

  //     // Remove duplicate subscriptions based on tribe-service-user combination
  //     const subscriptionsSnapshot = await db.collection('subscriptions').get();
  //     const seenSubscriptions = new Set();

  //     for (const doc of subscriptionsSnapshot.docs) {
  //       const data = doc.data();
  //       const subscriptionKey = `${data.tribeId}-${data.ottServiceId}-${data.addedBy}`;
  //       const cost = parseFloat(data.cost || '0');
  //       const email = data.email || '';
  //       const password = data.password || '';

  //       // Remove if duplicate or has ₹0 amount or test data
  //       if (seenSubscriptions.has(subscriptionKey) || 
  //           cost === 0 || 
  //           email.toLowerCase().includes('test') || 
  //           password.toLowerCase().includes('test') ||
  //           email.toLowerCase().includes('dummy') ||
  //           password.toLowerCase().includes('dummy')) {
  //         batch.delete(doc.ref);
  //         deletedCount++;
  //         console.log(`Marking subscription for deletion: ${doc.id} (${subscriptionKey})`);
  //       } else {
  //         seenSubscriptions.add(subscriptionKey);
  //       }
  //     }

  //     // Remove duplicate payments
  //     const paymentsSnapshot = await db.collection('payments').get();
  //     const seenPayments = new Set();

  //     for (const doc of paymentsSnapshot.docs) {
  //       const data = doc.data();
  //       const paymentKey = `${data.subscriptionId}-${data.userId}`;

  //       if (seenPayments.has(paymentKey)) {
  //         batch.delete(doc.ref);
  //         deletedCount++;
  //         console.log(`Marking payment for deletion: ${doc.id} (${paymentKey})`);
  //       } else {
  //         seenPayments.add(paymentKey);
  //       }
  //     }

  //     await batch.commit();

  //     res.json({ 
  //       success: true, 
  //       message: "Duplicates removed successfully",
  //       deletedItems: deletedCount
  //     });
  //   } catch (error) {
  //     console.error("Error cleaning duplicates:", error);
  //     res.status(500).json({ message: "Failed to clean duplicates" });
  //   }
  // });

  // Member payment endpoint with tribe ID linking
  app.post('/api/member-payment', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { subscriptionId, tribeId, memberId, amount } = req.body;

      console.log(`Member payment request: Tribe=${tribeId}, Subscription=${subscriptionId}, Member=${memberId}, Amount=${amount}`);

      if (!subscriptionId || !tribeId || !memberId || !amount) {
        return res.status(400).json({ message: "Subscription ID, tribe ID, member ID, and amount are required" });
      }

      // Get subscription details
      const subscription = await storage.getSubscription(subscriptionId);
      if (!subscription) {
        return res.status(404).json({ message: "Subscription not found" });
      }

      // Create Razorpay order for member payment with tribe linking
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to paise
        currency: 'INR',
        receipt: `tribe_${tribeId}_${Date.now()}`,
        notes: {
          userId,
          memberId,
          tribeId,
          subscriptionId,
          paymentType: 'member_subscription',
          memberAmount: amount
        }
      });

      console.log(`Created Razorpay order: ${razorpayOrder.id} for tribe ${tribeId}`);

      return res.json({
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        subscription: subscription,
        tribeId: tribeId,
        memberId: memberId
      });
    } catch (error) {
      console.error("Error creating member payment order:", error);
      return res.status(500).json({ message: "Failed to create payment order" });
    }
  });


  app.post('/api/recharge-payment', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { memberId, amount } = req.body;



      // Create Razorpay order for member payment with tribe linking
      const razorpayOrder = await razorpay.orders.create({
        amount: Math.round(parseFloat(amount) * 100), // Convert to paise
        currency: 'INR',
        receipt: `recharge_${memberId}}`,
        notes: {
          userId,
          memberId,
          paymentType: 'member_subscription',
          memberAmount: amount
        }
      });

      // console.log(`Created Razorpay order: ${razorpayOrder.id} for tribe ${tribeId}`);

      return res.json({
        orderId: razorpayOrder.id,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        memberId: memberId
      });
    } catch (error) {
      console.error("Error creating member payment order:", error);
      return res.status(500).json({ message: "Failed to create payment order" });
    }
  });

  // // Settings API routes
  // app.get('/api/settings', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const userId = (req as AuthenticatedRequest).user.uid;
  //     const user = await storage.getUser(userId);

  //     if (!user) {
  //       return res.status(404).json({ message: "User not found" });
  //     }

  //     // Return user settings with defaults
  //     const settings = {
  //       paymentReminders: user.paymentReminders ?? true,
  //       tribeInvitations: user.tribeInvitations ?? true,
  //       newContentAlerts: user.newContentAlerts ?? false,
  //       profileVisibility: user.profileVisibility ?? 'tribe-members',
  //       activitySharing: user.activitySharing ?? true,
  //     };

  //     res.json({ settings });
  //   } catch (error) {
  //     console.error("Error fetching settings:", error);
  //     res.status(500).json({ message: "Failed to fetch settings" });
  //   }
  // });

  app.put('/api/settings', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;
      const { settings } = req.body;

      await storage.updateUserSettings(userId, settings);

      res.json({ message: "Settings updated successfully" });
    } catch (error) {
      console.error("Error updating settings:", error);
      res.status(500).json({ message: "Failed to update settings" });
    }
  });

  app.get('/api/export-data', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;

      // Get all user data
      const [user, tribes, subscriptions, payments, activities] = await Promise.all([
        storage.getUser(userId),
        storage.getUserTribes(userId),
        storage.getUserSubscriptions(userId),
        storage.getUserPayments(userId),
        storage.getUserActivities(userId)
      ]);

      const exportData = {
        exportDate: new Date().toISOString(),
        user: {
          id: user?.id,
          firstName: user?.firstName,
          lastName: user?.lastName,
          email: user?.email,
          phoneNumber: user?.phoneNumber,
          createdAt: user?.createdAt,
        },
        tribes,
        subscriptions,
        payments,
        activities,
        settings: {
          paymentReminders: user?.paymentReminders ?? true,
          tribeInvitations: user?.tribeInvitations ?? true,
          newContentAlerts: user?.newContentAlerts ?? false,
          profileVisibility: user?.profileVisibility ?? 'tribe-members',
          activitySharing: user?.activitySharing ?? true,
        }
      };

      res.json({ data: exportData });
    } catch (error) {
      console.error("Error exporting data:", error);
      res.status(500).json({ message: "Failed to export data" });
    }
  });

  app.post('/api/reset-preferences', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;

      const defaultSettings = {
        paymentReminders: true,
        tribeInvitations: true,
        newContentAlerts: false,
        profileVisibility: 'tribe-members',
        activitySharing: true,
      };

      await storage.updateUserSettings(userId, defaultSettings);

      res.json({ message: "Preferences reset to defaults" });
    } catch (error) {
      console.error("Error resetting preferences:", error);
      res.status(500).json({ message: "Failed to reset preferences" });
    }
  });

  app.delete('/api/account', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      const userId = (req as AuthenticatedRequest).user.uid;

      // Delete user account and all associated data
      await storage.deleteUserAccount(userId);

      res.json({ message: "Account deleted successfully" });
    } catch (error) {
      console.error("Error deleting account:", error);
      res.status(500).json({ message: "Failed to delete account" });
    }
  });

  // User settings routes
  // app.get('/api/users/:userId/settings', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { userId } = req.params;

  //     // Verify user can access their own settings
  //     if (req.user.uid !== userId) {
  //       return res.status(403).json({ message: "Access denied" });
  //     }

  //     const user = await storage.getUser(userId);
  //     if (!user) {
  //       return res.status(404).json({ message: "User not found" });
  //     }

  //     res.json({ user });
  //   } catch (error) {
  //     console.error("Error fetching user settings:", error);
  //     res.status(500).json({ message: "Failed to fetch settings" });
  //   }
  // });

  // app.put('/api/users/:userId/settings', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { userId } = req.params;

  //     // Verify user can update their own settings
  //     if (req.user.uid !== userId) {
  //       return res.status(403).json({ message: "Access denied" });
  //     }

  //     await storage.updateUserSettings(userId, req.body);

  //     res.json({ message: "Settings updated successfully" });
  //   } catch (error) {
  //     console.error("Error updating user settings:", error);
  //     res.status(500).json({ message: "Failed to update settings" });
  //   }
  // });

  // app.delete('/api/users/:userId', verifyFirebaseToken, async (req: Request, res: Response) => {
  //   try {
  //     const { userId } = req.params;

  //     // Verify user can delete their own account
  //     if (req.user.uid !== userId) {
  //       return res.status(403).json({ message: "Access denied" });
  //     }

  //     await storage.deleteUserAccount(userId);

  //     res.json({ message: "Account deleted successfully" });
  //   } catch (error) {
  //     console.error("Error deleting account:", error);
  //     res.status(500).json({ message: "Failed to delete account" });
  //   }
  // });

  // Emergency fix for ₹0 subscription amounts
  app.post('/api/admin/fix-subscription-amounts', verifyFirebaseToken, async (req: Request, res: Response) => {
    try {
      console.log('🔧 Fixing subscription amounts with real OTT pricing...');

      // Use the existing storage instance that's already initialized
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const admin = require('firebase-admin');
      const db = admin.firestore();

      // Get all subscriptions directly from Firestore
      const subscriptionsSnapshot = await db.collection('subscriptions').get();
      console.log(`Found ${subscriptionsSnapshot.docs.length} subscriptions to check`);

      let updatedCount = 0;

      for (const subDoc of subscriptionsSnapshot.docs) {
        const subData = subDoc.data();

        // Get the OTT service data
        if (subData.ottServiceId) {
          const ottServiceDoc = await db.collection('ottServices').doc(subData.ottServiceId).get();

          if (ottServiceDoc.exists) {
            const ottServiceData = ottServiceDoc.data();
            const monthlyPrice = ottServiceData.monthlyPrice;

            // Extract numeric value from price
            let priceValue = 299; // Default Netflix price
            if (monthlyPrice && typeof monthlyPrice === 'string') {
              const extracted = parseFloat(monthlyPrice.replace(/[₹,]/g, ''));
              if (extracted > 0) priceValue = extracted;
            }

            // Only update if amount is 0 or missing
            const currentAmount = parseFloat(subData.amount || '0');
            if (currentAmount === 0 || !subData.amount) {
              await subDoc.ref.update({
                amount: priceValue.toString(),
                monthlyPrice: `₹${priceValue}`,
                updatedAt: admin.firestore.FieldValue.serverTimestamp()
              });

              console.log(`✅ Updated subscription ${subDoc.id} with ₹${priceValue} for ${ottServiceData.name}`);
              updatedCount++;
            }
          }
        }
      }

      console.log(`🎉 Successfully updated ${updatedCount} subscriptions with real pricing`);

      res.json({
        success: true,
        updated: updatedCount,
        message: `Fixed ${updatedCount} subscriptions with real pricing data. Refresh the page to see updated amounts.`
      });

    } catch (error: any) {
      console.error('❌ Error fixing subscription amounts:', error);
      res.status(500).json({ success: false, message: "Fix failed: " + error.message });
    }
  });

  // Import and register recharge routes
  // const rechargeRoutes = await import('./routes/rechargeRoutes');
  // app.use('/api/recharge', rechargeRoutes.default);

  const httpServer = createServer(app);
  return httpServer;
}

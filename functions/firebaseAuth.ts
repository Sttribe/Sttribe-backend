import admin from "firebase-admin";
import "./firebase"; // Initialize Firebase Admin
import type { RequestHandler } from "express";

// Middleware to verify Firebase ID token
export const verifyFirebaseToken: RequestHandler = async (req: any, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const userInfoHeader = req.headers['x-user-info'];
    
    // Handle demo mode
    if (authHeader === 'Bearer demo_token') {
      if (userInfoHeader) {
        try {
          const userInfo = JSON.parse(decodeURIComponent(userInfoHeader as string));
          req.user = userInfo;
          return next();
        } catch (e) {
          console.warn("Failed to parse demo user info");
        }
      }
      req.user = {
        uid: 'demo_user_123',
        email: 'demo@example.com',
        name: 'Demo User',
        picture: null,
      };
      return next();
    }
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    const idToken = authHeader.split('Bearer ')[1];
    
    // Skip verification for empty or invalid tokens
    if (!idToken || idToken.length < 10) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // Verify the ID token using Firebase Admin SDK
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    
    // Add the user info to the request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      name: decodedToken.name,
      picture: decodedToken.picture,
    };
    
    next();
  } catch (error) {
    console.error("Error verifying Firebase token:", error);
    if (error && typeof error === 'object') {
      console.error("Token verification failed with error code:", (error as any).code);
      console.error("Token verification failed with message:", (error as any).message);
    }
    
    // Fallback: try to use user info from headers if available
    const userInfoHeader = req.headers['x-user-info'];
    if (userInfoHeader) {
      try {
        const userInfo = JSON.parse(decodeURIComponent(userInfoHeader as string));
        req.user = userInfo;
        return next();
      } catch (e) {
        console.warn("Failed to parse user info from headers");
      }
    }
    
    res.status(401).json({ message: "Unauthorized" });
  }
};

// Alternative middleware for routes that don't require authentication but can use it
export const optionalFirebaseAuth: RequestHandler = async (req: any, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    const userInfoHeader = req.headers['x-user-info'];
    
    // Handle demo mode
    if (authHeader === 'Bearer demo_token') {
      if (userInfoHeader) {
        try {
          const userInfo = JSON.parse(decodeURIComponent(userInfoHeader as string));
          req.user = userInfo;
        } catch (e) {
          console.warn("Failed to parse demo user info");
        }
      } else {
        req.user = {
          uid: 'demo_user_123',
          email: 'demo@example.com',
          name: 'Demo User',
          picture: null,
        };
      }
      return next();
    }
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const idToken = authHeader.split('Bearer ')[1];
      
      if (idToken && idToken.length >= 10) {
        try {
          const decodedToken = await admin.auth().verifyIdToken(idToken);
          
          req.user = {
            uid: decodedToken.uid,
            email: decodedToken.email,
            name: decodedToken.name,
            picture: decodedToken.picture,
          };
        } catch (error) {
          // If token verification fails, try fallback method
          if (userInfoHeader) {
            try {
              const userInfo = JSON.parse(decodeURIComponent(userInfoHeader as string));
              req.user = userInfo;
            } catch (e) {
              console.warn("Failed to parse user info from headers");
            }
          }
        }
      }
    }
    
    next();
  } catch (error) {
    // If token verification fails, continue without user info
    next();
  }
};
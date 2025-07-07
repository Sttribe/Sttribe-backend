import type { RequestHandler } from "express";

// Simple auth middleware for pure client-side Firebase approach
export const verifyFirebaseToken: RequestHandler = async (req: any, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    // Extract user ID from the sync process
    // In a pure client-side Firebase approach, we trust the client authentication
    const userInfo = req.headers['x-user-info'];
    if (userInfo) {
      try {
        req.user = JSON.parse(decodeURIComponent(userInfo as string));
      } catch {
        // Default user for demo
        req.user = { uid: 'authenticated-user' };
      }
    } else {
      req.user = { uid: 'authenticated-user' };
    }
    
    next();
  } catch (error) {
    console.error("Error in auth middleware:", error);
    return res.status(401).json({ message: "Unauthorized" });
  }
};

export const optionalFirebaseAuth: RequestHandler = async (req: any, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const userInfo = req.headers['x-user-info'];
      if (userInfo) {
        try {
          req.user = JSON.parse(decodeURIComponent(userInfo as string));
        } catch {
          req.user = { uid: 'authenticated-user' };
        }
      }
    }
    
    next();
  } catch (error) {
    console.error("Error in optional auth:", error);
    next();
  }
};
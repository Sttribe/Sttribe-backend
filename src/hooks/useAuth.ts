import { useState, useEffect } from "react";
import { User } from "firebase/auth";
import { onAuthStateChange, signInWithGoogle, logOut, handleRedirectResult, signInWithPhone, verifyOTP, initializeRecaptcha } from "../lib/firebase";
import { apiRequest } from "../lib/queryClient";
import { clearAllTribeStores } from "../store/tribeStore";

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for demo user flag in localStorage
    const isDemoUser = localStorage.getItem('demo_user');
    
    if (isDemoUser) {
      // Create a mock user for development
      const mockUser = {
        uid: 'demo_user_123',
        email: 'demo@example.com',
        displayName: 'Demo User',
        photoURL: null,
      } as User;
      
      setUser(mockUser);
      localStorage.setItem("firebaseUser", JSON.stringify(mockUser));
      setIsLoading(false);
      return;
    }

    // Initialize authentication
    const initAuth = async () => {
      // First check for redirect result from Google sign-in
      try {
        const redirectUser = await handleRedirectResult();
        if (redirectUser) {
          console.log("User signed in via redirect:", redirectUser.email);
          // Don't set loading to false here, let the auth state listener handle it
        }
      } catch (error) {
        console.error("Error handling redirect result:", error);
      }

      // Set up auth state listener
      const unsubscribe = onAuthStateChange(async (firebaseUser) => {
        // console.log("Auth state changed:", firebaseUser ? firebaseUser.email : "null");
        setUser(firebaseUser);
        
        // If user is logged in, sync with backend
        if (firebaseUser) {
          try {
            await apiRequest("POST", "/api/auth/sync", {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
            });
            // console.log("User synced with backend successfully");
          } catch (error) {
            console.error("Error syncing user with backend:", error);
          }
        }
        
        setIsLoading(false);
      });

      return unsubscribe;
    };

    const unsubscribePromise = initAuth();
    
    return () => {
      unsubscribePromise.then(unsubscribe => unsubscribe?.());
    };
  }, []);

  const login = async () => {
    try {
      // console.log("Initiating Google sign-in...");
      const user = await signInWithGoogle();
      // console.log("Login successful for user:", user?.email);
      return user;
    } catch (error: any) {
      // console.error("Login failed:", error);
      // Re-throw with user-friendly message
      if (error.message && typeof error.message === 'string') {
        throw new Error(error.message);
      }
      throw new Error("Sign-in failed. Please try again.");
    }
  };

  const loginWithPhone = async (phoneNumber: string) => {
    try {
      console.log("Initiating phone sign-in for:", phoneNumber);
      const confirmationResult = await signInWithPhone(phoneNumber);
      return confirmationResult;
    } catch (error: any) {
      console.error("Phone login failed:", error);
      throw new Error(error.message || "Failed to send OTP. Please try again.");
    }
  };

  const verifyPhoneOTP = async (confirmationResult: any, otp: string) => {
    try {
      console.log("Verifying OTP:", otp);
      const user = await verifyOTP(confirmationResult, otp);
      console.log("Phone login successful for user:", user?.phoneNumber);
      return user;
    } catch (error: any) {
      console.error("OTP verification failed:", error);
      throw new Error(error.message || "OTP verification failed. Please try again.");
    }
  };

  const loginAsDemo = () => {
    localStorage.setItem('demo_user', 'true');
    window.location.reload();
  };

  const logout = async () => {
    try {
      localStorage.removeItem('demo_user');
      clearAllTribeStores();
      localStorage.removeItem("hasSeenLogoIntro")
      localStorage.removeItem("firebaseUser");
      await logOut();
      // Redirect to homepage after logout
      window.location.href = "/";
    } catch (error) {
      console.error("Logout failed:", error);
      // Even if Firebase logout fails, clear local state and redirect
      localStorage.removeItem('demo_user');
      clearAllTribeStores();
      window.location.href = "/";
    }
  };

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    login,
    loginWithPhone,
    verifyPhoneOTP,
    initializeRecaptcha,
    loginAsDemo,
    logout,
  };
}

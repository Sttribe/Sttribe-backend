import { initializeApp, getApps, getApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithRedirect,
  getRedirectResult,
  signOut,
  onAuthStateChanged,
  User,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  ConfirmationResult,
} from "firebase/auth";
import { getFirestore } from "firebase/firestore"; 

const firebaseConfig = {
  apiKey: "AIzaSyCauLpc-3OCKx3D2wd0_Vo9Ei5dwTMomjA",
  authDomain: "sttribe-85b3b.firebaseapp.com",
  projectId: "sttribe-85b3b",
  storageBucket: "sttribe-85b3b.firebasestorage.app",
  messagingSenderId: "699272670821",
  appId: "1:699272670821:web:dc7f20a1f33fce09fa208c",
  measurementId: "G-GXCSEMY23E"
};

// Check if Firebase is properly configured
export const isFirebaseConfigured = () => {
  return !!(
    firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    firebaseConfig.appId &&
    firebaseConfig.apiKey !== "demo-key" &&
    firebaseConfig.projectId !== "demo-project"
  );
};

// Initialize Firebase only if properly configured
let app: any = null;
let auth: any = null;
let db: any = null;

if (isFirebaseConfigured()) {
  try {
    // Check if app already exists to prevent duplicate app error
    try {
      app = initializeApp(firebaseConfig);
    } catch (error: any) {
      if (error.code === "app/duplicate-app") {
        // Use existing app if already initialized
        app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
      } else {
        throw error;
      }
    }

    auth = getAuth(app);
    db = getFirestore(app);
    // console.log("Firebase initialized successfully with config:", {
    //   apiKey: firebaseConfig.apiKey?.substring(0, 10) + "...",
    //   projectId: firebaseConfig.projectId,
    //   appId: firebaseConfig.appId?.substring(0, 10) + "...",
    // });
  } catch (error) {
    console.error("Firebase initialization failed:", error);
  }
} else {
  console.warn(
    "Firebase not properly configured. Missing required environment variables:",
    {
      hasApiKey:
        !!firebaseConfig.apiKey && firebaseConfig.apiKey !== "demo-key",
      hasProjectId:
        !!firebaseConfig.projectId &&
        firebaseConfig.projectId !== "demo-project",
      hasAppId: !!firebaseConfig.appId,
    },
  );
}

export { auth, db };

// Google Auth Provider with additional configuration
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account",
});

// Authentication functions
export const signInWithGoogle = async () => {
  if (!auth || !isFirebaseConfigured()) {
    throw new Error("Firebase authentication is not configured");
  }

  try {
    // Always use popup method to open sign-in in a new tab/window
    // console.log("Opening Google sign-in in popup/new tab");
    const result = await signInWithPopup(auth, googleProvider);
    // console.log("Sign-in successful:", result.user.email);
    return result.user;
  } catch (error: any) {
    // console.error("Error signing in with Google:", error);

    // Handle specific popup-related errors
    if (error.code === "auth/popup-blocked") {
      throw new Error(
        "Popup was blocked by your browser. Please allow popups for this site and try again.",
      );
    } else if (error.code === "auth/popup-closed-by-user") {
      throw new Error("Sign-in was cancelled. Please try again.");
    } else if (error.code === "auth/unauthorized-domain") {
      throw new Error(
        "This domain is not authorized for Google sign-in. Please contact support.",
      );
    }

    throw error;
  }
};

// Phone authentication functions
let recaptchaVerifier: RecaptchaVerifier | null = null;

export const initializeRecaptcha = (elementId: string) => {
  if (!auth || !isFirebaseConfigured()) {
    throw new Error("Firebase authentication is not configured");
  }

  if (recaptchaVerifier) {
    recaptchaVerifier.clear();
  }

  recaptchaVerifier = new RecaptchaVerifier(auth, elementId, {
    size: "normal",
    callback: () => {
      console.log("Recaptcha verified successfully");
    },
    "expired-callback": () => {
      console.log("Recaptcha expired");
    },
  });

  return recaptchaVerifier;
};

export const signInWithPhone = async (
  phoneNumber: string,
): Promise<ConfirmationResult> => {
  if (!auth || !isFirebaseConfigured()) {
    throw new Error("Firebase authentication is not configured");
  }

  if (!recaptchaVerifier) {
    throw new Error("Recaptcha verifier not initialized");
  }

  try {
    // console.log("Sending SMS to:", phoneNumber);
    const confirmationResult = await signInWithPhoneNumber(
      auth,
      phoneNumber,
      recaptchaVerifier,
    );
    // console.log("SMS sent successfully");
    return confirmationResult;
  } catch (error: any) {
    // console.error("Error sending SMS:", error);

    if (error.code === "auth/invalid-phone-number") {
      throw new Error("Please enter a valid phone number");
    } else if (error.code === "auth/too-many-requests") {
      throw new Error("Too many requests. Please try again later");
    } else if (error.code === "auth/captcha-check-failed") {
      throw new Error("Captcha verification failed. Please try again");
    }

    throw error;
  }
};

export const verifyOTP = async (
  confirmationResult: ConfirmationResult,
  otp: string,
): Promise<User> => {
  try {
    // console.log("Verifying OTP:", otp);
    const result = await confirmationResult.confirm(otp);
    // console.log("OTP verified successfully for user:", result.user.phoneNumber);
    return result.user;
  } catch (error: any) {
    console.error("Error verifying OTP:", error);

    if (error.code === "auth/invalid-verification-code") {
      throw new Error("Invalid OTP. Please check and try again");
    } else if (error.code === "auth/code-expired") {
      throw new Error("OTP has expired. Please request a new one");
    }

    throw error;
  }
};

// Handle redirect result on page load
export const handleRedirectResult = async () => {
  if (!auth || !isFirebaseConfigured()) {
    console.log("Firebase not configured, skipping redirect result check");
    return null;
  }

  try {
    // console.log("Checking for redirect result...");
    const result = await getRedirectResult(auth);
    if (result && result.user) {
      // console.log(
      //   "Redirect result found - user authenticated:",
      //   result.user.email,
      // );
      return result.user;
    } else {
      // console.log("No redirect result found");
      return null;
    }
  } catch (error: any) {
    // console.error("Error handling redirect result:", error);
    // Don't throw the error, just return null to allow normal flow
    return null;
  }
};

export const logOut = async () => {
  if (!auth || !isFirebaseConfigured()) {
    return; // No need to sign out if Firebase isn't configured
  }

  try {
    await signOut(auth);
  } catch (error) {
    // console.error("Error signing out:", error);
    throw error;
  }
};

// Auth state observer
export const onAuthStateChange = (callback: (user: User | null) => void) => {
  if (!auth || !isFirebaseConfigured()) {
    // If Firebase isn't configured, just call the callback with null
    callback(null);
    return () => {}; // Return empty unsubscribe function
  }

  return onAuthStateChanged(auth, callback);
};

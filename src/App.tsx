import React, { useState } from "react";
import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider, useQuery } from "@tanstack/react-query";
import { Toaster } from "./components/ui/toaster";
import { TooltipProvider } from "./components/ui/tooltip";
import { useAuth } from "./hooks/useAuth";
import { PhoneNumberDialog } from "./components/phone-number-dialog";
import { LogoIntro } from "./components/logo-intro";
import Landing from "./pages/landing";
import Dashboard from "./pages/dashboard";
import Discover from "./pages/discover";
import Tribes from "./pages/tribes";
import Subscriptions from "./pages/subscriptions";
import Checkout from "./pages/checkout";
import AutoPay from "./pages/auto-pay";

import Recharge from "./pages/recharge";
import Plans from "./pages/plans";
import Invitation from "./pages/invitation";
import Demo from "./pages/demo";
import NotFound from "./pages/not-found";
import PrivacyPolicy from "./pages/privacy-policy";
import RefundPolicy from "./pages/refund-policy";
import TermsAndConditions from "./pages/terms-and-conditions";
import { Navigation } from "./components/navigation";
import { Footer } from "./components/footer";

function PhoneNumberCheck({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [showPhoneDialog, setShowPhoneDialog] = useState(false);

  const { data: userProfile } = useQuery({
    queryKey: ["/api/auth/profile"],
    enabled: !!user,
    refetchInterval: false, // disables polling
    refetchOnWindowFocus: false, // disables refetch on window focus
  });
   if (typeof window !== "undefined" && window.location.hostname.endsWith(".com")) {
  console.log = () => {};
  console.error = () => {};
  console.warn = () => {};
  console.info = () => {};
  console.debug = () => {};
}



  // Check if user needs to provide phone number
  const needsPhoneNumber = user && userProfile && 
    ((userProfile as any).phoneNumber === null || (userProfile as any).phoneNumber === undefined) && 
    !localStorage.getItem(`phone_dialog_shown_${user.uid}`);

  // Show dialog if needed
  React.useEffect(() => {
    if (needsPhoneNumber) {
      setShowPhoneDialog(true);
    }
  }, [needsPhoneNumber]);

  const handlePhoneComplete = () => {
    setShowPhoneDialog(false);
    // Mark as shown so it doesn't appear again
    if (user) {
      localStorage.setItem(`phone_dialog_shown_${user.uid}`, 'true');
    }
  };

  return (
    <>
      {children}
      <PhoneNumberDialog 
        open={showPhoneDialog} 
        onComplete={handlePhoneComplete}
      />
    </>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div>
        <Navigation/>
      <div className="min-h-screen flex items-center justify-center bg-neutral-light">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
      <Footer/>
      </div>
    );
  }

  return (
    <PhoneNumberCheck>
      <Switch>
        <Route path="/invite/:token" component={Invitation} />
        <Route path="/demo" component={Demo} />
        {!isAuthenticated ? (
          <Route path="/" component={Landing} />
        ) : (
          <>
            <Route path="/" component={Dashboard} />
            <Route path="/discover" component={Discover} />
            <Route path="/tribes" component={Tribes} />
            <Route path="/subscriptions" component={Subscriptions} />
            <Route path="/plans" component={Plans} />
            <Route path="/auto-pay" component={AutoPay} />

            <Route path="/recharge" component={Recharge} />
            <Route path="/checkout" component={Checkout} />
          </>
        )}
        <Route path="/T&C" component={TermsAndConditions} />
        <Route path="/refund_policy" component={RefundPolicy} />
        <Route path="/privacy_policy" component={PrivacyPolicy} />
        <Route component={NotFound} />
      </Switch>
    </PhoneNumberCheck>
  );
}

function App() {
  const [showIntro, setShowIntro] = useState(() => {
    // Check if user has seen the intro before
    const hasSeenIntro = localStorage.getItem('hasSeenLogoIntro');
    return !hasSeenIntro;
  });

  const handleIntroComplete = () => {
    localStorage.setItem('hasSeenLogoIntro', 'true');
    setShowIntro(false);
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        {showIntro ? (
          <LogoIntro onComplete={handleIntroComplete} />
        ) : (
          <Router />
        )}
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Navigation } from "../components/navigation";
import { CredentialsDialog } from "../components/credentials-dialog";
import { Footer } from "../components/footer";
import { useState, useEffect } from "react";
import { Tv, Plus, Eye, Users, Calendar, Calculator, ShoppingCart, Share, ChevronDown, ChevronUp, Settings, MessageCircle, Loader2, CreditCard, RefreshCw, UserMinus } from "lucide-react";
import { PaymentSplittingDialog } from "../components/payment-splitting-dialog";
import { EnhancedTribeOttSelection } from "../components/enhanced-tribe-ott-selection";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "../components/ui/alert-dialog";
import { MemberPaymentPreferenceDialog } from "../components/member-payment-preference-dialog";

import { formatCurrency } from "../lib/utils";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { useLocation } from "wouter";

export default function Subscriptions() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  // All useState hooks must be at the top, before any conditional logic
  const [selectedSubscription, setSelectedSubscription] = useState<string | null>(null);
  const [showPaymentSplitting, setShowPaymentSplitting] = useState(false);
  const [selectedSplitSubscription, setSelectedSplitSubscription] = useState<any>(null);
  const [showMemberPreference, setShowMemberPreference] = useState(false);
  const [selectedPreferenceSubscription, setSelectedPreferenceSubscription] = useState<any>(null);
  const [isSharedExpanded, setIsSharedExpanded] = useState(true);
  const [showDeleteSubscriptionDialog, setShowDeleteSubscriptionDialog] = useState(false);
  const [subscriptionToDelete, setSubscriptionToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // ALL useQuery hooks must be at the top before conditional logic
  const { data: subscriptions = [], isLoading: isSubsLoading, error: subsError } = useQuery({
    queryKey: ["/api/subscriptions"],
  });

  // Fetch user tribes for sharing subscriptions
  const { data: tribes = [], isLoading: isTribesLoading, error: tribesError } = useQuery({
    queryKey: ["/api/tribes"],
  });

  const { data: userData, isLoading: isUserDataLoading, error: userDataError } = useQuery({ queryKey: ["/api/auth/user"] });
  console.log("DEBUG - Subscriptions page userData:", subscriptions);
  // useEffect hook for authentication redirect
  useEffect(() => {
    if (!isLoading && !user) {
      setLocation('/');
    }
  }, [user, isLoading, setLocation]);

  // WhatsApp notification mutation
  const whatsappNotificationMutation = useMutation({
    mutationFn: async (subscriptionData: any) => {
      const response = await apiRequest("POST", "/api/send-whatsapp-notification", {
        subscriptionId: subscriptionData.id,
        tribeId: subscriptionData.tribeId,
        platformName: subscriptionData.ottService?.name,
        planPrice: subscriptionData.ottService?.monthlyPrice
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "WhatsApp Notifications Sent!",
        description: "All tribe members have been notified about the subscription sharing."
      });
    },
    onError: (error: any) => {
      toast({
        title: "Notification Failed",
        description: error.message || "Failed to send WhatsApp notifications",
        variant: "destructive"
      });
    }
  });

  const sendWhatsAppNotification = (subscription: any) => {
    whatsappNotificationMutation.mutate(subscription);
  };

  const tribesArray = Array.isArray(tribes) ? tribes : [];
  const userId = (userData as any)?.uid || (userData as any)?.id;

  const isDataLoading = isSubsLoading || isTribesLoading || isUserDataLoading;
  const isDataError = subsError || tribesError || userDataError;

  // Show loading while checking auth or data
  if (isLoading || isDataLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            {/* Geometric Background */}
            <div className="relative mb-8">
              <div className="w-24 h-24 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl transform rotate-45 animate-pulse shadow-2xl">
                <div className="w-full h-full flex items-center justify-center transform -rotate-45">
                  <div className="w-8 h-8 border-4 border-white border-t-transparent rounded-full animate-spin" />
                </div>
              </div>
              {/* Floating shapes */}
              <div className="absolute -top-2 -right-2 w-6 h-6 bg-cyan-400 rounded-full animate-bounce" />
              <div className="absolute -bottom-2 -left-2 w-4 h-4 bg-blue-400 rounded-full animate-bounce delay-75" />
            </div>

            <h3 className="text-2xl font-bold text-white mb-3">Loading Your Subscriptions</h3>
            <p className="text-slate-300 text-lg">Preparing your streaming experience...</p>

            {/* Progress dots */}
            <div className="flex gap-2 mt-6">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse delay-100" />
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse delay-200" />
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Show error if data fails to load
  if (isDataError) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
        <Navigation />
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col items-center justify-center min-h-[60vh]">
            {/* Broken Hexagon Design */}
            <div className="relative mb-8">
              <div className="w-28 h-28 bg-gradient-to-br from-red-500 to-orange-600 rounded-2xl transform rotate-45 shadow-2xl">
                <div className="w-full h-full flex items-center justify-center transform -rotate-45">
                  <div className="text-white text-4xl">⚠️</div>
                </div>
              </div>
              {/* Crack effect */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-16 h-1 bg-red-300 transform rotate-45 rounded-full" />
              </div>
            </div>

            <h3 className="text-2xl font-bold text-white mb-3">Failed to Load Data</h3>
            <p className="text-slate-300 text-lg mb-6 text-center max-w-md">
              We encountered an issue while loading your subscriptions. Please check your connection and try again.
            </p>

            <Button
              onClick={() => window.location.reload()}
              className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white px-8 py-3 border-0 shadow-lg"
            >
              <RefreshCw className="w-5 h-5 mr-2" />
              Try Again
            </Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Don't render if not authenticated
  if (!user) {
    return null;
  }

  // Render subscriptions page for authenticated users

  // All subscriptions from the API are tribe-based, so they should all be in "shared"
  const purchasedSubscriptions: any[] = [];
  const splitSubscriptions = Array.isArray(subscriptions) ? subscriptions : [];

  // Fix missing button actions by adding proper click handlers
  const handleViewCredentials = (subscriptionId: string) => {
    setSelectedSubscription(subscriptionId);
  };

  const handleManageSplit = (subscription: any) => {
    setSelectedSplitSubscription(subscription);
    setShowPaymentSplitting(true);
  };

  const handleSetPreference = (subscription: any) => {
    setSelectedPreferenceSubscription(subscription);
    setShowMemberPreference(true);
  };

  const handleDeleteSubscription = (subscription: any) => {
    setSubscriptionToDelete(subscription);
    setShowDeleteSubscriptionDialog(true);
  };

  const handleConfirmDeleteSubscription = async () => {
    if (!subscriptionToDelete || !user) return;

    setIsDeleting(true);
    try {
      const response = await apiRequest("DELETE", `/api/subscriptions/${subscriptionToDelete.id}/admin-delete`, {
        adminUserId: user.uid
      });

      if (response.ok) {
        queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
        queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });

        toast({
          title: "Subscription deleted successfully",
          description: `${subscriptionToDelete.ottService?.name} subscription has been removed.`,
        });

        setShowDeleteSubscriptionDialog(false);
        setSubscriptionToDelete(null);
      } else {
        throw new Error("Failed to delete subscription");
      }
    } catch (error: any) {
      toast({
        title: "Error deleting subscription",
        description: error.message || "Failed to delete subscription. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const renderSubscriptionCard = (sub: any, isPurchased: boolean) => {
    const userPayment = sub.payments?.find((p: any) => p.userId === userId);
    const isPaid = userPayment?.status === "paid";
    const pendingPayment = sub.payments?.find((p: any) => p.userId === userId && p.status === "pending");

    // Unified pricing calculation logic - matching tribes page exactly
    const calculatePricing = () => {
      let fullPrice = 0;

      // Extract price from OTT service data (same as tribes page)
      if (sub.ottService?.monthlyPrice) {
        const priceStr = sub.ottService.monthlyPrice.toString();
        fullPrice = parseFloat(priceStr.replace(/[₹,]/g, ''));
      }

      // Fallback to stored subscription amount if OTT price not available
      if (fullPrice === 0 && sub.amount) {
        fullPrice = parseFloat(sub.amount);
      }

      // Use default pricing based on OTT service name if still zero
      if (fullPrice === 0) {
        const serviceName = sub.ottService?.name?.toLowerCase() || '';
        if (serviceName.includes('netflix')) fullPrice = 649;
        else if (serviceName.includes('prime')) fullPrice = 299;
        else if (serviceName.includes('disney') || serviceName.includes('hotstar')) fullPrice = 499;
        else if (serviceName.includes('jiocinema')) fullPrice = 99;
        else if (serviceName.includes('sony')) fullPrice = 299;
        else fullPrice = 299; // Default fallback
      }

      // Find the correct tribe data from tribes array to get accurate member count
      const correctTribe = Array.isArray(tribes) ? tribes.find((t: any) => t.id === sub.tribeId) : null;
      const memberCount = Math.max(correctTribe?.members?.length || sub.tribe?.members?.length || 1, 1);
      console.log(`DEBUG MEMBER COUNT - Subscription tribe:`, sub.tribe?.members, `Correct tribe:`, correctTribe?.members, `Final count: ${memberCount}`);
      const splitAmount = fullPrice / memberCount;
      const platformFee = splitAmount * 0.09;
      const memberAmount = Math.round(splitAmount + platformFee);

      console.log(`SUBSCRIPTION PAGE CALC - Service: ${sub.ottService?.name}, Full: ₹${fullPrice}, Members: ${memberCount}, Split: ₹${splitAmount}, Fee: ₹${platformFee}, Total: ₹${memberAmount}`);

      return {
        fullAmount: fullPrice,
        memberAmount: memberAmount,
        memberCount,
        splitAmount
      };
    };

    const pricing = calculatePricing();

    return (
      <div key={sub.id} className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 shadow-xl hover:shadow-2xl transition-all duration-300 overflow-hidden">
        {/* Header with tribe name and badges */}
        <div className="p-6 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg">
                <i className="fas fa-play text-white text-xl"></i>
              </div>
              <div>
                <h3 className="font-bold text-white text-lg">{sub.tribe?.name}</h3>
                <p className="text-slate-300 text-sm mt-1">Shared Subscription</p>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-end">
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-0 text-xs">
                Payment Due
              </Badge>
              <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30 text-xs">
                <Share className="w-3 h-3 mr-1" />
                Shared
              </Badge>
            </div>
          </div>
        </div>

        {/* Pricing section with gradient background */}
        <div className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 px-6 py-5 border-b border-amber-500/30">
          <div className="grid grid-cols-2 gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-white">
                {formatCurrency(pricing.fullAmount)}
              </p>
              <p className="text-sm text-slate-300 mt-1">Full Price</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-amber-300">
                {formatCurrency(pricing.memberAmount)}
              </p>
              <p className="text-sm text-amber-200 mt-1">Your Share (incl. 9% fee)</p>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="p-6">
          <div className="flex flex-col gap-3">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleViewCredentials(sub.id)}
              className="border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20 flex items-center gap-3 justify-center py-3"
            >
              <Eye size={18} />
              View Credentials
            </Button>
            <div className="grid grid-cols-2 gap-3">
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleDeleteSubscription(sub)}
                className="border-red-500/30 text-red-400 hover:bg-red-500/20 flex items-center gap-2"
              >
                <Users size={16} />
                Delete
              </Button>
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleSetPreference(sub)}
                className="border-blue-500/30 text-blue-400 hover:bg-blue-500/20 flex items-center gap-2"
              >
                <Settings size={16} />
                Preference
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
      <Navigation />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-12">
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 mb-4">
              <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
              <span className="text-sm font-semibold text-white/90">My Subscriptions</span>
            </div>
            <h1 className="text-4xl font-bold text-white mb-3">
              📺 Streaming Subscriptions
            </h1>
            <p className="text-slate-300 text-lg">Manage your shared streaming services • {splitSubscriptions.length} active subscriptions</p>
          </div>
          <div className="flex gap-3">
            {tribesArray.length > 0 ? (
              <EnhancedTribeOttSelection source="subscription">
                <Button
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white border-0 shadow-lg flex items-center gap-3 px-6 py-3"
                >
                  <Share size={18} />
                  Share Subscription
                </Button>
              </EnhancedTribeOttSelection>
            ) : (
              <Button
                onClick={() => toast({ title: "Create a tribe first", description: "You need to create a tribe before sharing subscriptions" })}
                className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white border-0 shadow-lg flex items-center gap-3 px-6 py-3"
              >
                <Share size={18} />
                Share Subscription
              </Button>
            )}
          </div>
        </div>

        {/* Shared Subscriptions Section */}
        <div className="mb-8">
          <div
            className="flex items-center justify-between cursor-pointer p-6 bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-2xl border border-cyan-500/30 hover:border-cyan-400/50 transition-all duration-300"
            onClick={() => setIsSharedExpanded(!isSharedExpanded)}
          >
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                <Share className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-white">🤝 Shared Subscriptions</h2>
                <Badge className="bg-cyan-500 text-white border-0 mt-2">{splitSubscriptions.length}</Badge>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {splitSubscriptions.length > 0 && (
                <span className="text-slate-300 text-lg">
                  {formatCurrency(splitSubscriptions.reduce((total, sub) => {
                    const price = sub.ottService?.monthlyPrice;
                    const fullAmount = price ? parseFloat(price.toString().replace('₹', '')) : 199;
                    const memberAmount = Math.round((fullAmount / (sub.tribe?.members?.length || 1)) * 1.09);
                    return total + memberAmount;
                  }, 0))}/month your share
                </span>
              )}
              <div className="w-10 h-10 bg-slate-700/50 rounded-xl flex items-center justify-center border border-slate-600">
                {isSharedExpanded ? (
                  <ChevronUp className="w-5 h-5 text-cyan-400" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-cyan-400" />
                )}
              </div>
            </div>
          </div>

          {isSharedExpanded && (
            <div className="mt-6">
              {splitSubscriptions.length === 0 ? (
                <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 p-12 text-center shadow-xl">
                  <div className="w-20 h-20 bg-gradient-to-r from-cyan-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <Share className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">No shared subscriptions yet</h3>
                  <p className="text-slate-300 text-lg mb-8 max-w-md mx-auto">Share subscription costs with family and friends!</p>
                  {tribesArray.length > 0 ? (
                    <EnhancedTribeOttSelection source="subscription">
                      <Button
                        className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white border-0 shadow-lg px-8 py-3 text-lg"
                      >
                        Share Your First Subscription
                      </Button>
                    </EnhancedTribeOttSelection>
                  ) : (
                    <Button
                      onClick={() => toast({ title: "Create a tribe first", description: "You need to create a tribe before sharing subscriptions" })}
                      className="bg-gradient-to-r from-cyan-500 to-purple-600 hover:from-cyan-600 hover:to-purple-700 text-white border-0 shadow-lg px-8 py-3 text-lg"
                    >
                      Share Your First Subscription
                    </Button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {splitSubscriptions.map((sub: any) => renderSubscriptionCard(sub, false))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* If no subscriptions at all */}
        {splitSubscriptions.length === 0 && (
          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 p-12 text-center shadow-xl">
            <div className="w-24 h-24 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg">
              <Tv className="w-10 h-10 text-white" />
            </div>
            <h3 className="text-3xl font-bold text-white mb-4">Welcome to Sttribe!</h3>
            <p className="text-slate-300 text-lg mb-8 max-w-lg mx-auto">Start saving money by sharing streaming costs with your family and friends.</p>
            <div className="flex gap-4 justify-center flex-wrap">
              <EnhancedTribeOttSelection source="subscription">
                <Button className="bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white border-0 shadow-lg px-6 py-3 text-lg">
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Buy New Subscription
                </Button>
              </EnhancedTribeOttSelection>
              <EnhancedTribeOttSelection source="subscription">
                <Button
                  className="bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white border-0 shadow-lg px-6 py-3 text-lg"
                >
                  <Share className="w-5 h-5 mr-2" />
                  Share Subscription
                </Button>
              </EnhancedTribeOttSelection>
            </div>
          </div>
        )}
      </main>

      {/* Updated Dialogs */}
      <CredentialsDialog
        open={!!selectedSubscription}
        onOpenChange={(open) => !open && setSelectedSubscription(null)}
        subscriptionId={selectedSubscription || ""}
      />

      {selectedSplitSubscription && (
        <PaymentSplittingDialog
          open={showPaymentSplitting}
          onOpenChange={setShowPaymentSplitting}
          subscriptionId={selectedSplitSubscription.id}
          subscriptionName={selectedSplitSubscription.ottService?.name || "Subscription"}
          totalAmount={parseFloat(selectedSplitSubscription.ottService?.monthlyPrice || "0")}
          tribeMembers={selectedSplitSubscription.tribe?.members || []}
        />
      )}

      {selectedPreferenceSubscription && (
        <MemberPaymentPreferenceDialog
          open={showMemberPreference}
          onOpenChange={setShowMemberPreference}
          subscription={selectedPreferenceSubscription}
          currentUserAmount={selectedPreferenceSubscription.payments?.find((p: any) => p.userId === (user as any)?.id)?.amount}
        />
      )}

      <AlertDialog open={showDeleteSubscriptionDialog} onOpenChange={setShowDeleteSubscriptionDialog}>
        <AlertDialogContent className="bg-slate-900 border-cyan-500/30">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-white flex items-center gap-3">
              <UserMinus className="h-6 w-6 text-red-400" />
              Delete Subscription
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-300">
              Are you sure you want to delete the {subscriptionToDelete?.ottService?.name} subscription from {subscriptionToDelete?.tribe?.name}?
              <br /><br />
              <div className="p-4 bg-red-500/20 rounded-xl border border-red-500/30 mt-3">
                <strong className="text-red-300">Warning:</strong> This action cannot be undone. All payments made by members are non-refundable.
                Members will lose access to the shared credentials immediately.
              </div>
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-600 text-slate-300 hover:bg-slate-700/50">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteSubscription}
              disabled={isDeleting}
              className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 border-0"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Deleting...
                </>
              ) : (
                "Delete Subscription"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Footer />
    </div>
  );
}
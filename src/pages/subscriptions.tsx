import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Navigation } from "../components/navigation";
import { CredentialsDialog } from "../components/credentials-dialog";
import { Footer } from "../components/footer";
import { useState, useEffect } from "react";
import { Tv, Plus, Eye, Users, Calendar, Calculator, ShoppingCart, Share, ChevronDown, ChevronUp, Settings, MessageCircle, Loader2, CreditCard } from "lucide-react";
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
      <div className="mobile-container bg-gray-50">
        <Navigation />
        <div className="container mx-auto mobile-safe-area py-4 sm:py-8">
          <div className="flex flex-col items-center justify-center min-h-[40vh]">
            <div className="animate-spin w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full mb-4" />
            <div className="text-gray-500 text-lg">Loading your subscriptions...</div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Show error if data fails to load
  if (isDataError) {
    return (
      <div className="mobile-container bg-gray-50">
        <Navigation />
        <div className="container mx-auto mobile-safe-area py-4 sm:py-8">
          <div className="flex flex-col items-center justify-center min-h-[40vh]">
            <div className="text-red-500 text-lg">Failed to load data. Please try again.</div>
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
      <Card key={sub.id} className="bg-white shadow-sm border border-gray-200 rounded-lg overflow-hidden">
        <CardContent className="p-0">
          {/* Header with tribe name and badges */}
          <div className="p-4 pb-3">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div 
                  className="w-12 h-12 rounded-lg flex items-center justify-center text-white shadow-sm bg-gray-600"
                >
                  <i className="fas fa-play text-white text-lg"></i>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 text-lg">{sub.tribe?.name}</h3>
                </div>
              </div>
              <div className="flex gap-2">
                <Badge variant="destructive" className="text-xs">
                  Payment Due
                </Badge>
                <Badge variant="outline" className="border-blue-500 text-blue-600 text-xs">
                  <Share className="w-3 h-3 mr-1" />
                  Shared
                </Badge>
              </div>
            </div>
          </div>

          {/* Pricing section with yellow background */}
          <div className="bg-yellow-50 px-4 py-4">
            <div className="grid grid-cols-2 gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(pricing.fullAmount)}
                </p>
                <p className="text-sm text-gray-600 mt-1">Full Price</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-yellow-600">
                  {formatCurrency(pricing.memberAmount)}
                </p>
                <p className="text-sm text-gray-600 mt-1">Your Share (incl. 9% fee)</p>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="p-4 pt-3">
            <div className="flex flex-wrap gap-2">
              <Button 
                size="sm" 
                variant="outline" 
                onClick={() => handleViewCredentials(sub.id)}
                className="flex items-center gap-2 text-gray-700 flex-1"
              >
                <Eye size={16} />
                View Credentials
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleDeleteSubscription(sub)}
                className="border-red-500 text-red-600 hover:bg-red-50 flex items-center gap-2"
              >
                <Users size={16} />
                Delete
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleSetPreference(sub)}
                className="border-blue-500 text-blue-600 hover:bg-blue-50 flex items-center gap-2"
              >
                <Settings size={16} />
                Set Preference
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-readable mb-2">
              📺 My Subscriptions
            </h1>
            <p className="text-muted-readable">Manage your shared streaming services • {splitSubscriptions.length} active subscriptions</p>
          </div>
          <div className="flex gap-3">
            {tribesArray.length > 0 ? (
              <EnhancedTribeOttSelection source="subscription">
                <Button 
                  variant="outline"
                  className="border-blue-500 text-blue-600 hover:bg-blue-50 flex items-center gap-2"
                >
                  <Share size={16} />
                  Share Subscription
                </Button>
              </EnhancedTribeOttSelection>
            ) : (
              <Button 
                onClick={() => toast({ title: "Create a tribe first", description: "You need to create a tribe before sharing subscriptions" })} 
                variant="outline"
                className="border-blue-500 text-blue-600 hover:bg-blue-50 flex items-center gap-2"
              >
                <Share size={16} />
                Share Subscription
              </Button>
            )}
          </div>
        </div>

        {/* Shared Subscriptions Section */}
        <div className="mb-8">
          <div 
            className="flex items-center justify-between cursor-pointer p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg border border-purple-200 hover:border-purple-300 transition-colors"
            onClick={() => setIsSharedExpanded(!isSharedExpanded)}
          >
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold text-gray-900">🤝 Shared Subscriptions</h2>
              <Badge variant="secondary">{splitSubscriptions.length}</Badge>
            </div>
            <div className="flex items-center gap-2">
              {splitSubscriptions.length > 0 && (
                <span className="text-sm text-gray-600">
                  {formatCurrency(splitSubscriptions.reduce((total, sub) => {
                    // Use exact same calculation as tribes page
                    const price = sub.ottService?.monthlyPrice;
                    const fullAmount = price ? parseFloat(price.toString().replace('₹', '')) : 199;
                    const memberAmount = Math.round((fullAmount / (sub.tribe?.members?.length || 1)) * 1.09);
                    return total + memberAmount;
                  }, 0))}/month your share
                </span>
              )}
              {isSharedExpanded ? (
                <ChevronUp className="w-5 h-5 text-gray-600" />
              ) : (
                <ChevronDown className="w-5 h-5 text-gray-600" />
              )}
            </div>
          </div>
          
          {isSharedExpanded && (
            <div className="mt-4">
              {splitSubscriptions.length === 0 ? (
                <Card className="text-center py-8 bg-gradient-to-br from-purple-50 to-pink-50">
                  <CardContent>
                    <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Share className="w-6 h-6 text-purple-600" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">No shared subscriptions yet</h3>
                    <p className="text-gray-600 mb-4 text-sm">Share subscription costs with family and friends!</p>
                    {tribesArray.length > 0 ? (
                      <EnhancedTribeOttSelection source="subscription">
                        <Button 
                          className="bg-purple-600 hover:bg-purple-700"
                          size="sm"
                        >
                          Share Your First Subscription
                        </Button>
                      </EnhancedTribeOttSelection>
                    ) : (
                      <Button 
                        onClick={() => toast({ title: "Create a tribe first", description: "You need to create a tribe before sharing subscriptions" })} 
                        className="bg-purple-600 hover:bg-purple-700"
                        size="sm"
                      >
                        Share Your First Subscription
                      </Button>
                    )}
                  </CardContent>
                </Card>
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
          <Card className="text-center py-12 bg-gradient-to-br from-blue-50 to-purple-50">
            <CardContent>
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Tv className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-dark mb-2">Welcome to Sttribe!</h3>
              <p className="text-gray-600 mb-6">Start saving money by sharing streaming costs with your family and friends.</p>
              <div className="flex gap-3 justify-center">
                <EnhancedTribeOttSelection source="subscription">
                  <Button className="bg-green-600 hover:bg-green-700">
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Buy New Subscription
                  </Button>
                </EnhancedTribeOttSelection>
                <EnhancedTribeOttSelection source="subscription">
                  <Button 
                    variant="outline"
                    className="border-purple-500 text-purple-600 hover:bg-purple-50"
                  >
                    <Share className="w-4 h-4 mr-2" />
                    Share Subscription
                  </Button>
                </EnhancedTribeOttSelection>
              </div>
            </CardContent>
          </Card>
        )}
      </main>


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
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Subscription</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the {subscriptionToDelete?.ottService?.name} subscription from {subscriptionToDelete?.tribe?.name}?
              <br /><br />
              <strong>Warning:</strong> This action cannot be undone. All payments made by members are non-refundable. 
              Members will lose access to the shared credentials immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDeleteSubscription}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700"
            >
              {isDeleting ? "Deleting..." : "Delete Subscription"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <Footer />
    </div>
  );
}
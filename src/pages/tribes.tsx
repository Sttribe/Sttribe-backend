import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Navigation } from "../components/navigation";
import { Footer } from "../components/footer";
import { CreateTribeDialog } from "../components/create-tribe-dialog";
import { AddMemberDialog } from "../components/add-member-dialog";
import { FloatingChat } from "../components/floating-chat";
import { EnhancedTribeOttSelection } from "../components/enhanced-tribe-ott-selection";
import { useState, useEffect } from "react";
import { useAuth } from "../hooks/useAuth";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Users, Crown, Tv, MessageCircle, Plus, UserPlus, UserMinus, UserCheck, MessageSquare, Eye, Loader2, CreditCard } from "lucide-react";
import { useLocation } from "wouter";
import { useTribeStore } from "../store/tribeStore";
//   import { doc, onSnapshot } from "firebase/firestore";
// import { db } from "../lib/firebase"; 
import { listenToDocuments, listenToPaymentsForSubscriptionIds, listenToTribeSubscriptions,  listenToUserTribes } from "../lib/listener";
// import { tr } from "date-fns/locale";

export default function Tribes() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { tribes, setTribes, fetchTribes, clearTribes } = useTribeStore();
  // console.log(tribes,"tribes")

  
  // All useState hooks must be at the top, before any conditional logic
  const [showCreateTribe, setShowCreateTribe] = useState(false);
  const [showAddMember, setShowAddMember] = useState(false);
  const [selectedTribe, setSelectedTribe] = useState<any>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const [chatTribe, setChatTribe] = useState<any>(null);
  const [showLeaveDialog, setShowLeaveDialog] = useState(false);
  const [showTransferDialog, setShowTransferDialog] = useState(false);
  const [selectedNewAdmin, setSelectedNewAdmin] = useState<string>("");
  const [showRemoveMemberDialog, setShowRemoveMemberDialog] = useState(false);
  const [memberToRemove, setMemberToRemove] = useState<any>(null);
  const [showCredentialsDialog, setShowCredentialsDialog] = useState(false);
  const [selectedSubscription, setSelectedSubscription] = useState<any>(null);
  const [credentials, setCredentials] = useState<any>(null);
  const [showDeleteSubscriptionDialog, setShowDeleteSubscriptionDialog] = useState(false);
  const [subscriptionToDelete, setSubscriptionToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isRemovingMember, setIsRemovingMember] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);
  const [isTribeRefreshing, setIsTribeRefreshing] = useState(false);
  const [subscribers, setSubscribers] = useState<string[]>([]);



  // useEffect hook for authentication redirect
  useEffect(() => {
    if (!isLoading && !user) {
      setLocation('/');
    }
  }, [user, isLoading, setLocation]);

  const { data: tribesData, isLoading: tribesLoading } = useQuery({
    queryKey: ["/api/tribes"],
    enabled: !tribes, // Only fetch if not in store
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity, // Cache forever
  });

  useEffect(() => {
    if (Array.isArray(tribesData) && !tribes) {
      setTribes(tribesData);
    }
  }, [tribesData, tribes, setTribes]);

  // Clear tribe store on logout
  useEffect(() => {
    if (!user && !isLoading) {
      clearTribes();
    }
  }, [user, isLoading, clearTribes]);

  // If tribes data is loading, show a spinner
  if (isTribeRefreshing || (tribesLoading && !tribes)) {
    return (
      <div className="flex flex-col min-h-screen">
        <Navigation />
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="h-10 w-10 animate-spin text-primary" />
          <span className="ml-2 text-primary">Loading</span>
        </div>
        <Footer />
      </div>
    );
  }

  const handleLeaveTribe = async (tribe: any) => {
    if (!user) return;

    const currentUserMember = tribe.members?.find((member: any) => member.userId === user.uid);
    const isAdmin = currentUserMember?.role === 'admin' || currentUserMember?.role === 'owner';

    if (isAdmin && tribe.members?.length > 1) {
      // Admin needs to transfer ownership first
      setSelectedTribe(tribe);
      setShowTransferDialog(true);
    } else {
      // Regular member can leave directly
      setSelectedTribe(tribe);
      setShowLeaveDialog(true);
    }
  };

// Your Firebase config file



useEffect(() => {
  fetchTribes()
  if (!tribes || tribes.length === 0) return;

  const unsubscribes: (() => void)[] = [];

  // 1. Listen to tribe documents
  const unsubscribeDocs = listenToDocuments(tribes, (tribeId, data) => {
    fetchTribes();
  });
  unsubscribes.push(unsubscribeDocs);

  // 2. Listen to tribe subscriptions
  const unsubscribeSubs = listenToTribeSubscriptions(tribes, (type, id, data) => {
    fetchTribes();
  });
  unsubscribes.push(unsubscribeSubs);

  // 3. Listen to user being added to tribes
  const userId = tribes[0]?.userId;
  if (userId) {
    const unsubscribeUserTribes = listenToUserTribes(userId, (tribe) => {
      console.log("User added to tribe:", tribe);
      fetchTribes();
    });
    unsubscribes.push(unsubscribeUserTribes);
  }

  const subscriptionIds = tribes.flatMap((tribe) =>
    tribe.subscriptions?.map((sub) => sub.id) || []
  );
     
  console.log("Subscription IDs to listen for payments:", subscriptionIds);
  // 3. Listen to payments for those subscriptions
  const unsubscribePayments = listenToPaymentsForSubscriptionIds(
    subscriptionIds,
    (type, id, data) => {
      console.log("Payment update:", type, id, data);
      fetchTribes(); // Your refresh logic
    }
  );
  unsubscribes.push(unsubscribePayments);

  return () => {
    unsubscribes.forEach((unsub) => unsub?.());
  };
}, []);


    

 useEffect(() => {
  if (!tribes || tribes.length === 0) return;

  const subscriptionIds = tribes.flatMap((tribe) =>
    tribe.subscriptions?.map((sub) => sub.id) || []
  );

  setSubscribers(subscriptionIds); // ✅ update the state

}, [tribes]);


 useEffect(() => {
  const unsubscribes: (() => void)[] = [];

  const subscriptionIds = tribes.flatMap(
    (tribe) => tribe.subscriptions?.map((sub) => sub.id) || []
  );

  console.log("Subscription IDs to listen for payments:", subscriptionIds);

  const unsubscribePayments = listenToPaymentsForSubscriptionIds(
    subscriptionIds,
    (type, id, data) => {
      console.log("Payment update:", type, id, data);
      fetchTribes(); // Your refresh logic
    }
  );
  unsubscribes.push(unsubscribePayments);

  return () => {
    unsubscribes.forEach((unsub) => unsub?.());
  };
}, [subscribers]);






  const handleTransferAdminAndLeave = async () => {
    if (!selectedTribe || !selectedNewAdmin || !user) return;

    try {
      // Transfer admin role
      await apiRequest("PUT", `/api/tribes/${selectedTribe.id}/transfer-admin`, {
        newAdminUserId: selectedNewAdmin
      });

      // Leave the tribe
      await apiRequest("DELETE", `/api/tribes/${selectedTribe.id}/members`, {
        userId: user.uid
      });

      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      
      toast({
        title: "Left tribe successfully",
        description: `Admin role transferred and you left ${selectedTribe.name}`,
      });

      setShowTransferDialog(false);
      setSelectedTribe(null);
      setSelectedNewAdmin("");
    } catch (error) {
      toast({
        title: "Error leaving tribe",
        description: "Failed to transfer admin role and leave tribe",
        variant: "destructive",
      });
    }
  };

  const handleConfirmLeave = async () => {
    if (!selectedTribe || !user) return;
    setIsLeaving(true);
    try {
      await apiRequest("DELETE", `/api/tribes/${selectedTribe.id}/members`, {
        userId: user.uid
      });
      if (fetchTribes) await fetchTribes();
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      toast({
        title: "Left tribe successfully",
        description: `You have left ${selectedTribe.name}`,
      });
      setShowLeaveDialog(false);
      setSelectedTribe(null);
    } catch (error) {
      toast({
        title: "Error leaving tribe",
        description: "Failed to leave the tribe. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLeaving(false);
    }
  };

  const handleRemoveMember = (tribeId: string, userId: string, memberName: string) => {
    setMemberToRemove({ tribeId, userId, memberName });
    setShowRemoveMemberDialog(true);
  };

  const handleConfirmRemoveMember = async () => {
    if (!memberToRemove || !user) return;
    setIsRemovingMember(true);
    try {
      await apiRequest("DELETE", `/api/tribes/${memberToRemove.tribeId}/members/admin-remove`, {
        userId: memberToRemove.userId,
        adminUserId: user.uid
      });

      await fetchTribes();
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      
      toast({
        title: "Member removed successfully",
        description: `${memberToRemove.memberName} has been removed from the tribe. Billing amounts have been recalculated for the next cycle.`,
      });

      setShowRemoveMemberDialog(false);
      setMemberToRemove(null);
    } catch (error) {
      toast({
        title: "Error removing member",
        description: "Failed to remove member from tribe",
        variant: "destructive",
      });
    } finally {
      setIsRemovingMember(false);
    }
  };

  const handleSendWhatsAppNotification = async (tribe: any) => {
    try {
      const response = await apiRequest("POST", `/api/tribes/${tribe.id}/whatsapp-notification`, {
        message: `Hi! You have updates in the ${tribe.name} tribe. Check your subscriptions and payments in Sttribe app.`
      });

      if (response.ok) {
        toast({
          title: "WhatsApp notifications sent",
          description: `All ${tribe.name} members have been notified via WhatsApp`,
        });
      } else {
        throw new Error("Failed to send notifications");
      }
    } catch (error) {
      toast({
        title: "Notification failed",
        description: "Unable to send WhatsApp notifications. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleViewCredentials = async (subscription: any) => {
    try {
      const response = await apiRequest("GET", `/api/subscriptions/${subscription.id}/credentials`);
      const data = await response.json();
      
      if (response.ok) {
        setCredentials(data);
        setSelectedSubscription(subscription);
        setShowCredentialsDialog(true);
      } else {
        throw new Error(data.message || "Failed to fetch credentials");
      }
    } catch (error: any) {
      console.log(error,"error")
      if (error.message?.includes("Payment required") || error.message?.includes("402")) {
        toast({
          title: "Payment Required",
          description: "You need to pay your share to view credentials. Complete your payment first.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: error.message || "Failed to fetch credentials. Please try again.",
          variant: "destructive",
        });
      }
    }
  };

  const getPaymentStatus = (subscription: any, userId: string) => {
      
    const userPayment = subscription.payments?.find((p: any) => p.userId === userId);
    return userPayment?.status || 'pending';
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
          description: `${subscriptionToDelete.ottService?.name} subscription has been removed from the tribe.`,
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

  return (
    <div className="mobile-container bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-readable mb-2">
              👥 My Tribes
            </h1>
            <p className="text-muted-readable">Manage your subscription sharing groups and chat with family about shows</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => setShowCreateTribe(true)} className="bg-primary hover:bg-primary/90 text-white flex items-center gap-2 shadow-lg">
              <Plus size={16} />
              ✨ Create Tribe
            </Button>
          </div>
        </div>

        {!Array.isArray(tribes) || tribes.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="text-primary text-2xl" size={32} />
              </div>
              <h3 className="text-xl font-semibold text-neutral-dark mb-2">No tribes yet</h3>
              <p className="text-gray-600 mb-6">Create your first tribe to start sharing subscriptions and chatting with friends and family about shows.</p>
              <Button onClick={() => setShowCreateTribe(true)} className="bg-primary hover:bg-primary/90">
                Create Your First Tribe
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            {Array.isArray(tribes) && tribes.filter((tribe: any, index: number, arr: any[]) => 
              arr.findIndex((t: any) => t.id === tribe.id) === index
            ).map((tribe: any) => {
              // Define currentUserMember and isAdmin for this tribe
              const currentUserMember = tribe.members?.find((m: any) => m.userId === user?.uid);
              const isAdmin = currentUserMember?.role === 'admin' || currentUserMember?.role === 'owner';
              return (
                <div key={`tribe-${tribe.id}`} className="space-y-6">
                  {/* Tribe Info Card */}
                  <Card className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                            <Crown className="text-white" size={20} />
                          </div>
                          {tribe.name}
                        </CardTitle>
                        <Badge variant="secondary" className="flex items-center gap-1 text-white">
                          <Users size={14} />
                          {Array.isArray(tribe.members) ? tribe.members.length : 0} members
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <p className="text-gray-600">{tribe.description}</p>
                      
                      {/* Members List */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                          <Users size={16} />
                          Members ({Array.isArray(tribe.members) ? tribe.members.length : 0})
                        </div>
                        <div className="grid grid-cols-1 gap-2">
                          {Array.isArray(tribe.members) && tribe.members.map((member: any) => {
                            const canRemoveMember = isAdmin && member.userId !== user?.uid && member.role !== 'owner';
                            // console.log(member,"memeber")
                            return (
                              <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                                <div className="flex items-center gap-3">
                                  <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                                    {(member.user?.firstName || member.user?.email || 'U')[0].toUpperCase()}
                                  </div>
                                  <div>
                                    <div className="font-medium text-sm">
                                      {member.user?.firstName ? `${member.user.firstName} ${member.user.lastName || ''}` : member.user?.email?.split('@')[0] || 'Unknown User'}
                                    </div>
                                    <div className="text-xs text-gray-500">
                                      {member.user?.email || member.user?.phoneNumber||'No email'}
                                    </div>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Badge variant={member.role === 'admin' || member.role === 'owner' ? 'default' : 'secondary'} className="text-xs text-white">
                                    {member.role === 'admin' || member.role === 'owner' ? (
                                      <>
                                        <Crown size={10} className="mr-1 " />
                                        {member.role}
                                      </>
                                    ) : (
                                      'Member'
                                    )}
                                  </Badge>
                                  {canRemoveMember && (
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => handleRemoveMember(tribe.id, member.userId, member.user?.firstName || member.user?.email)}
                                      className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 border-red-200"
                                    >
                                      <UserMinus size={10} className="mr-1" />
                                      Remove
                                    </Button>
                                  )}
                                  {!isAdmin && member.userId === user?.uid && (
                                    <div className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                      To leave this tribe, contact Sttribe Support
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                          {(!Array.isArray(tribe.members) || tribe.members.length === 0) && (
                            <span className="text-sm text-gray-500 italic p-3">No members yet - invite people to join!</span>
                          )}
                        </div>
                      </div>

                      {/* Subscriptions */}
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-700">
                          <Tv size={16} />
                          Active Subscriptions ({tribe.subscriptions?.length || 0})
                        </div>
                        
                        {(tribe.subscriptions || []).map((sub: any) => (
                          <div key={sub.id} className="p-4 bg-gray-50 rounded-lg border">
                            <div className="flex items-center space-x-3 mb-3">
                              <div 
                                className="w-12 h-12 rounded-lg flex items-center justify-center"
                                style={{ backgroundColor: sub.ottService?.color || '#666' }}
                              >
                                <i className={`${sub.ottService?.iconClass || 'fas fa-play'} text-white text-lg`}></i>
                              </div>
                              <div className="flex-1">
                                <h4 className="font-semibold text-gray-900">{sub.ottService?.name}</h4>
                                <p className="text-sm text-gray-600">{tribe.name}</p>
                                <Badge variant="outline" className="mt-1 bg-blue-50 border-blue-200 text-blue-700">
                                  Shared in Tribe
                                </Badge>
                              </div>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-3 mb-3">
                              <div className="text-center p-2 bg-white rounded border">
                                {(() => {
                                  const price = sub.ottService?.monthlyPrice;
                                  const fullAmount = price ? parseFloat(price.toString().replace('₹', '')) : 199;
                                  return <p className="text-sm font-bold text-gray-900">₹{fullAmount}</p>;
                                })()}
                                <p className="text-xs text-gray-600">Full Price</p>
                              </div>
                              <div className="text-center p-2 bg-green-50 rounded border border-green-200">
                                {(() => {
                                  const price = sub.ottService?.monthlyPrice;
                                  const fullAmount = price ? parseFloat(price.toString().replace('₹', '')) : 199;
                                  const memberAmount = Math.round((fullAmount / (tribe.members?.length || 1)) * 1.09);
                                  return <p className="text-sm font-bold text-green-700">₹{memberAmount}</p>;
                                })()}
                                <p className="text-xs text-gray-600">Per Member (incl. 9% fee)</p>
                              </div>
                            </div>
                            
                            {/* Payment Status for Each Member */}
                            <div className="mb-3">
                              <div className="text-xs font-medium text-gray-700 mb-2">Payment Status:</div>
                              <div className="space-y-1">
                                {(tribe.members || []).map((member: any) => {
                                  const paymentStatus = getPaymentStatus(sub, member.userId);
                                  return (
                                    <div key={member.id} className="flex justify-between items-center text-xs">
                                      <span className="text-gray-600">
                                        {member.user?.firstName || member.user?.email?.split('@')[0] || 'Unknown'}
                                      </span>
                                      <Badge 
                                        variant={paymentStatus === 'paid' ? 'default' : 'destructive'}
                                        className={`text-xs ${paymentStatus === 'paid' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}
                                      >
                                        {paymentStatus === 'paid' ? 'Paid' : 'Pending'}
                                      </Badge>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                            
                            <div className="flex gap-2 text-xs">
                              {(() => {
                                const userPaymentStatus = getPaymentStatus(sub, user?.uid || '');
                                // Calculate real member amount with proper platform fee
                                let fullPrice = 0;
                                
                                // Extract price from OTT service data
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
                                console.log(fullPrice,"fullPrice")
                                
                                const memberCount = tribe.members?.length || 1;
                                const commision = fullPrice * 0.09;
                                console.log(commision,"commision")
                                const total = Math.round(fullPrice + commision);
                                const splitAmount = total / memberCount;
                               
                                const memberAmount = splitAmount.toFixed(2);
                                
                                // console.log(`REAL AMOUNT CALC - Tribe: ${tribe.id}, Full: ₹${fullPrice}, Members: ${memberCount}, Split: ₹${splitAmount}, Fee: ₹${platformFee}, Total: ₹${memberAmount}`);

                                if (isAdmin) {
                                  return (
                                    <>
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="flex-1"
                                        onClick={() => handleViewCredentials(sub)}
                                      >
                                        <Eye size={12} className="mr-1" />
                                        View Credentials
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="border-green-500 text-green-600 hover:bg-green-50"
                                        onClick={() => handleSendWhatsAppNotification(tribe)}
                                      >
                                        <MessageSquare size={12} className="mr-1" />
                                        Notify
                                      </Button>
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="border-red-500 text-red-600 hover:bg-red-50"
                                        onClick={() => handleDeleteSubscription(sub)}
                                      >
                                        <UserMinus size={12} className="mr-1" />
                                        Delete
                                      </Button>
                                    </>
                                  );
                                } else {
                                  // Member view
                                  if (userPaymentStatus === 'paid') {
                                    return (
                                      <Button 
                                        size="sm" 
                                        variant="outline" 
                                        className="flex-1"
                                        onClick={() => handleViewCredentials(sub)}
                                      >
                                        <Eye size={12} className="mr-1" />
                                        View Credentials
                                      </Button>
                                    );
                                  } else {
                                    return (
                                      <div className="flex-1 space-y-2">
                                        <div className="bg-amber-50 border border-amber-200 rounded p-2">
                                          <p className="text-xs text-amber-800 font-medium">Payment Required</p>
                                          <p className="text-xs text-amber-700">Amount: ₹{memberAmount} (includes 9% platform fee)</p>
                                        </div>
                                        <Button 
                                          size="sm" 
                                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                                          onClick={async () => {
                                            try {
                                              // Create member payment order with tribe ID
                                              // console.log(`Creating payment for tribe: ${tribe.id}, subscription: ${sub.id}, member: ${user?.uid}`);
                                              const orderResponse = await apiRequest("POST", "/api/member-payment", {
                                                subscriptionId: sub.id,
                                                tribeId: tribe.id,
                                                memberId: user?.uid,
                                                amount: memberAmount
                                              });

                                              const orderData = orderResponse && typeof orderResponse.json === 'function' ? await orderResponse.json() : orderResponse;
                                              if (orderData.orderId) {
                                                // Open Razorpay payment modal
                                                const options = {
                                                  key:"rzp_live_RPrSOy1pADkWRe",
                                                  amount: orderData.amount,
                                                  currency: orderData.currency,
                                                  name: "Sttribe - Ebirtts Technologies Pvt Ltd",
                                                  description: `Member payment for ${sub.ottService?.name}`,
                                                  order_id: orderData.orderId,
                                                  handler: async (response: any) => {
                                                    try {
                                                      // Verify payment and update member status
                                                      await apiRequest("POST", "/api/razorpay/verify-payment", {
                                                        razorpay_order_id: orderData.orderId,
                                                        razorpay_payment_id: response.razorpay_payment_id,
                                                        razorpay_signature: response.razorpay_signature,
                                                        paymentIds: [/* array of payment IDs, or leave empty if not applicable */],
                                                        subscriptionId: sub.id,
                                                        userId: user?.uid,
                                                        amount:(orderData.amount/100).toFixed(2),
                                                      });


                                                      toast({
                                                        title: "Payment Successful!",
                                                        description: "You can now view the subscription credentials.",
                                                      });

                                                      // Refresh data
                                                      // queryClient.invalidateQueries({ queryKey: ['/api/tribes'] });
                                                      // queryClient.invalidateQueries({ queryKey: ['/api/subscriptions'] });
                                                    } catch (error: any) {
                                                      toast({
                                                        title: "Payment verification failed",
                                                        description: error.message || "Please contact support.",
                                                        variant: "destructive",
                                                      });
                                                    }
                                                  },
                                                  prefill: {
                                                    name: `${(user as any)?.firstName || ''} ${(user as any)?.lastName || ''}`.trim() || user?.email?.split('@')[0],
                                                    email: user?.email
                                                  },
                                                  theme: {
                                                    color: "#6366f1"
                                                  }
                                                };

                                                const rzp = new (window as any).Razorpay(options);
                                                rzp.open();
                                              }
                                            } catch (error: any) {
                                              toast({
                                                title: "Payment Error",
                                                description: error.message || "Failed to initiate payment. Please try again.",
                                                variant: "destructive",
                                              });
                                            }
                                          }}
                                        >
                                          <CreditCard size={12} className="mr-1" />
                                          Pay ₹{memberAmount}
                                        </Button>
                                      </div>
                                    );
                                  }
                                }
                              })()}
                            </div>
                          </div>
                        ))}
                        
                        {(!tribe.subscriptions || tribe.subscriptions.length === 0) && (
                          <div className="p-4 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300 text-center">
                            <Tv className="mx-auto mb-2 text-gray-400" size={32} />
                            {isAdmin?(<p className="text-sm text-gray-500 mb-3">No subscriptions yet - add some to start sharing!</p>):<p className="text-sm text-gray-500 mb-3">No subscriptions yet</p>}
                          </div>
                        )}
                        
                        {/* Add OTT Platforms Button */}
                        {
                          isAdmin&&(<div className="pt-2">
                          <EnhancedTribeOttSelection 
                            preSelectedTribeId={tribe.id} 
                            preSelectedTribeName={tribe.name}
                            source="tribe"
                          >
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="w-full flex items-center gap-2 text-blue-600 hover:text-blue-700 hover:bg-blue-50 border-blue-200"
                            >
                              <Tv size={16} />
                              Add OTT Platforms to Tribe
                            </Button>
                          </EnhancedTribeOttSelection>
                        </div>)
                        }
                      </div>
                      
                      <div className="flex items-center justify-between pt-4 border-t">
                        <span className="text-xs text-gray-500">
                          Active Tribe
                        </span>
                        <div className="flex gap-2 flex-wrap">
                          <Button 
                            variant="outline" 
                            size="sm" 
                            className="flex items-center gap-1"
                            onClick={() => {
                              setSelectedTribe(tribe);
                              setShowAddMember(true);
                            }}
                          >
                            <UserPlus size={14} />
                            Add Member
                          </Button>
                          {isAdmin && (
                            <Button 
                              variant="outline" 
                              size="sm" 
                              className="flex items-center gap-1 text-green-600 hover:text-green-700 hover:bg-green-50"
                              onClick={() => handleSendWhatsAppNotification(tribe)}
                            >
                              <MessageSquare size={14} />
                              WhatsApp Notify
                            </Button>
                          )}
                          {
                            isAdmin&&(<Button 
                            variant="outline" 
                            size="sm" 
                            className="flex items-center gap-1 text-red-600 hover:text-red-700 hover:bg-red-50"
                            onClick={() => handleLeaveTribe(tribe)}
                          >
                            <UserMinus size={14} />
                            Leave Group
                          </Button>)
                          }
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Chat Section - Your Family Discussion Hub! */}
                  <div className="bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-4 rounded-xl shadow-sm">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <MessageCircle className="h-8 w-8 text-blue-600" />
                        <div>
                          <h3 className="font-semibold text-gray-800">{tribe.name} Chat</h3>
                          <p className="text-sm text-gray-600">Click to open floating chat window</p>
                        </div>
                      </div>
                      <Button
                        onClick={() => {
                          setChatTribe(tribe);
                          setChatOpen(true);
                          setChatMinimized(false);
                        }}
                        className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white shadow-lg"
                      >
                        Open Chat
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <CreateTribeDialog
          open={showCreateTribe}
          onOpenChange={setShowCreateTribe}
          onSuccess={async (newTribe) => {
            setIsTribeRefreshing(true);

            // Optimistically add the new tribe if available
            if (newTribe) {
              queryClient.setQueryData(['/api/tribes'], (old: any) =>
                Array.isArray(old) ? [newTribe, ...old] : [newTribe]
              );
            }

            // Refetch to ensure consistency
            // if (fetchTribes) await fetchTribes();
            await queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });

            // No need to manually wait — tribes will update naturally via state/store
            setIsTribeRefreshing(false);
          }}
          onOpenAddMember={(tribeId, tribeName) => {
            const tribe = tribes?.find((t: any) => t.id === tribeId);
            setSelectedTribe(tribe);
            setShowAddMember(true);
          }}
/>

        
        {selectedTribe && (
          <AddMemberDialog
            open={showAddMember}
            onOpenChange={setShowAddMember}
            tribeId={selectedTribe.id}
            tribeName={selectedTribe.name}
          />
        )}

        {/* Floating Chat Component */}
        {chatTribe && (
          <FloatingChat
            tribeId={chatTribe.id}
            tribeName={chatTribe.name}
            isOpen={chatOpen}
            onClose={() => {
              setChatOpen(false);
              setChatTribe(null);
            }}
            onMinimize={() => setChatMinimized(!chatMinimized)}
            isMinimized={chatMinimized}
          />
        )}

        {/* Leave Tribe Dialog */}
        <Dialog open={showLeaveDialog} onOpenChange={setShowLeaveDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserMinus className="h-5 w-5 text-red-600" />
                Leave Tribe
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to leave "{selectedTribe?.name}"? You will lose access to all shared subscriptions in this tribe.
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => setShowLeaveDialog(false)}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                className="flex-1"
                onClick={handleConfirmLeave}
                disabled={isLeaving}
              >
                {isLeaving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Leaving...
                  </>
                ) : (
                  "Leave Tribe"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Transfer Admin Dialog */}
        <Dialog open={showTransferDialog} onOpenChange={setShowTransferDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-blue-600" />
                Transfer Admin Role
              </DialogTitle>
              <DialogDescription>
                As an admin, you need to transfer your role to another member before leaving the tribe. Select a new admin from the list below.
              </DialogDescription>
            </DialogHeader>
           <div className="space-y-4 mt-4">
  <Select value={selectedNewAdmin} onValueChange={setSelectedNewAdmin}>
    <SelectTrigger className="w-full max-h-60 overflow-y-auto bg-white text-black">
      <SelectValue placeholder="Select new admin" />
    </SelectTrigger>
    <SelectContent className="max-h-60 overflow-y-auto bg-white text-black">
      {selectedTribe?.members
        ?.filter(
          (member: any) =>
            member.userId !== user?.uid &&
            member.role !== 'admin' &&
            member.role !== 'owner'
        )
        ?.map((member: any) => (
          <SelectItem
            key={member.userId}
            value={member.userId}
            className="py-2 px-3 hover:bg-gray-100 cursor-pointer"
          >
            {member.user?.firstName || member.user?.email || 'Member'}
          </SelectItem>
        ))}
    </SelectContent>
  </Select>

  <div className="flex gap-3 mt-6">
    <Button
      variant="outline"
      className="flex-1"
      onClick={() => {
        setShowTransferDialog(false);
        setSelectedNewAdmin("");
      }}
    >
      Cancel
    </Button>
    <Button
      variant="destructive"
      className="flex-1"
      disabled={!selectedNewAdmin}
      onClick={handleTransferAdminAndLeave}
    >
      Transfer & Leave
    </Button>
  </div>
</div>

          </DialogContent>
        </Dialog>

        {/* Remove Member Confirmation Dialog */}
        <Dialog open={showRemoveMemberDialog} onOpenChange={setShowRemoveMemberDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <UserMinus className="h-5 w-5 text-red-600" />
                Remove Member
              </DialogTitle>
              <DialogDescription>
                Are you sure you want to remove {memberToRemove?.memberName} from the tribe? 
                This action will automatically recalculate billing amounts for all remaining members starting from the next billing cycle.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <p className="text-sm text-yellow-800">
                  <strong>Note:</strong> Billing amounts will be redistributed among remaining members. 
                  The removed member will lose access to all tribe subscriptions immediately.
                </p>
              </div>
              <div className="flex gap-3 mt-6">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => {
                    setShowRemoveMemberDialog(false);
                    setMemberToRemove(null);
                  }}
                  disabled={isRemovingMember}
                >
                  Cancel
                </Button>
                <Button 
                  variant="destructive" 
                  className="flex-1"
                  onClick={handleConfirmRemoveMember}
                  disabled={isRemovingMember}
                >
                  {isRemovingMember ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Removing...
                    </>
                  ) : (
                    "Remove Member"
                  )}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>

        {/* Credentials Dialog */}
        <Dialog open={showCredentialsDialog} onOpenChange={setShowCredentialsDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-blue-600" />
                {selectedSubscription?.ottService?.name} Credentials
              </DialogTitle>
              <DialogDescription>
                Use these credentials to access your shared subscription.
              </DialogDescription>
            </DialogHeader>
            {credentials ? (
              <div className="space-y-4 mt-4">
                <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm font-medium text-gray-700">Email/Username:</label>
                      <div className="mt-1 p-2 bg-white rounded border text-sm font-mono">
                        {credentials.email}
                      </div>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-700">Password:</label>
                      <div className="mt-1 p-2 bg-white rounded border text-sm font-mono">
                        {credentials.password}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <p className="text-sm text-amber-800">
                    <strong>Important:</strong> Please don't change the password or profile settings. 
                    This is shared with other tribe members.
                  </p>
                </div>
                <Button 
                  className="w-full"
                  onClick={() => setShowCredentialsDialog(false)}
                >
                  Got it
                </Button>
              </div>
            ) : (
              <div className="flex justify-center p-8">
                <div className="text-center">
                  <div className="h-8 w-8 animate-spin mx-auto mb-2 border-4 border-blue-200 border-t-blue-600 rounded-full"></div>
                  <p className="text-sm text-gray-600">Loading credentials...</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Delete Subscription Confirmation Dialog */}
        <Dialog open={showDeleteSubscriptionDialog} onOpenChange={setShowDeleteSubscriptionDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2 text-red-600">
                <UserMinus className="h-5 w-5" />
                Delete Subscription
              </DialogTitle>
              <DialogDescription className="space-y-3 pt-2">
                <p>Are you sure you want to delete the <strong>{subscriptionToDelete?.ottService?.name}</strong> subscription from this tribe?</p>
                
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800 font-medium">⚠️ Important Warning:</p>
                  <p className="text-sm text-red-700 mt-1">
                    Any payments already made by tribe members for this subscription are <strong>non-refundable</strong>. 
                    This action cannot be undone.
                  </p>
                </div>
                
                <p className="text-sm text-gray-600">
                  This will remove the subscription from the tribe and revoke access for all members.
                </p>
              </DialogDescription>
            </DialogHeader>
            <div className="flex gap-3 mt-6">
              <Button 
                variant="outline" 
                className="flex-1"
                onClick={() => {
                  setShowDeleteSubscriptionDialog(false);
                  setSubscriptionToDelete(null);
                }}
                disabled={isDeleting}
              >
                Cancel
              </Button>
              <Button 
                variant="destructive" 
                className="flex-1"
                onClick={handleConfirmDeleteSubscription}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <UserMinus className="h-4 w-4 mr-2" />
                    Delete Subscription
                  </>
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </main>
      <Footer />
    </div>
  );
}


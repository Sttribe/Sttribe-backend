import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { apiRequest, queryClient } from "../lib/queryClient";
import { toast, useToast } from "../hooks/use-toast";
import { Loader2, Star, Crown, CreditCard, Users, IndianRupee, Eye, EyeOff, Shield, AlertCircle, Check } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";
import { useTribeStore } from "../store/tribeStore";
import { useProfileStore } from "../store/profileStore";

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface OttPlan {
  planName: string;
  duration: string;
  price: string;
  features: string[];
  maxScreens: number;
  videoQuality: string;
  downloadAllowed: boolean;
  adsSupported: boolean;
  isPopular: boolean;
}

interface OttPlatform {
  id: string;
  name: string;
  color: string;
  iconClass: string;
  monthlyPrice: string;
  description?: string;
  category?: string;
  plans?: OttPlan[];
}

interface SelectedPlan {
  platformId: string;
  platformName: string;
  plan: OttPlan;
  credentials: {
    email: string;
    password: string;
    profileName?: string;
    notes?: string;
  };
}

interface Tribe {
  id: string;
  name: string;
  description: string;
  members: any[];
}

interface EnhancedTribeOttSelectionProps {
  preSelectedTribeId?: string; // Auto-select if coming from tribe page
  preSelectedTribeName?: string;
  source: 'tribe' | 'subscription'; // Track source for different flows
  children: React.ReactNode;
}

export function EnhancedTribeOttSelection({ 
  preSelectedTribeId, 
  preSelectedTribeName, 
  source, 
  children 
}: EnhancedTribeOttSelectionProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'tribe-selection' | 'ott-selection' | 'credentials' | 'payment'>('tribe-selection');
  const [selectedTribeId, setSelectedTribeId] = useState(preSelectedTribeId || '');
  const [selectedTribeName, setSelectedTribeName] = useState(preSelectedTribeName || '');
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [processing, setProcessing] = useState(false);
  const [showPasswords, setShowPasswords] = useState<{[key: string]: boolean}>({});
  const userProfile = useProfileStore((s) => s.profile);
  const updateProfile = useProfileStore((s) => s.updateProfile);
  const fetchProfile = useProfileStore((s) => s.fetchProfile);
  const [showMobileDialog, setShowMobileDialog] = useState(false);
  const [mobileInput, setMobileInput] = useState("");

  const updatePhoneMutation = useMutation({
    mutationFn: async (data: { phoneNumber: string }) => {
      const response = await apiRequest("PUT", "/api/auth/phone", data);
      return response.json();
    },
    onSuccess: async () => {
      await fetchProfile();
      setShowMobileDialog(false);
      handlePayment();
    },
    onError: (error: any) => {
      // Optionally handle error, but do not show toast
    },
  });

  const saveNumber = () => {
    if (!mobileInput.trim()) return;
    updatePhoneMutation.mutate({ phoneNumber: mobileInput });
  };
  // Get user's tribes for selection from Zustand store
  const tribes = useTribeStore(state => state.tribes || []);
  const tribesLoading = false; // Set this to true if you implement a loading state in the store

  // Fetch OTT platforms with comprehensive plan data
  const { data: platforms = [], isLoading: platformsLoading } = useQuery({
    queryKey: ["/api/ott-services"],
    enabled: open && step !== 'tribe-selection',
  });

  // Get selected tribe data from tribes list for member count
  const selectedTribe = tribes.find((tribe: any) => tribe.id === selectedTribeId);

  const purchaseMutation = useMutation({
    mutationFn: async (purchaseData: any) => {
      console.log('Calling purchase API with data:', purchaseData);
      const response = await apiRequest("POST", "/api/purchase", purchaseData);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Purchase Successful!",
        description: "Subscriptions created and credentials shared with tribe members.",
      });
      resetState();
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Purchase Failed",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
      setProcessing(false);
    },
  });

  const resetState = () => {
    setSelectedPlans([]);
    if (source === 'subscription') {
      setStep('tribe-selection');
      setSelectedTribeId('');
      setSelectedTribeName('');
    } else {
      setStep('ott-selection');
    }
    setSearchTerm("");
    setShowPasswords({});
    setProcessing(false);
  };

  const handleDialogOpen = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      // Set initial step based on source
      if (source === 'tribe' && preSelectedTribeId) {
        setStep('ott-selection');
        setSelectedTribeId(preSelectedTribeId);
        setSelectedTribeName(preSelectedTribeName || '');
      } else {
        setStep('tribe-selection');
      }
    } else {
      resetState();
    }
  };

  const handleTribeSelection = (tribeId: string, tribeName: string) => {
    setSelectedTribeId(tribeId);
    setSelectedTribeName(tribeName);
    setStep('ott-selection');
  };

  const handlePlanSelect = (platform: OttPlatform, plan: OttPlan) => {
    // console.log('Plan selected:', { platformId: platform.id, platformName: platform.name, plan });
    // console.log('Current selectedPlans before:', selectedPlans);
    
    const existingIndex = selectedPlans.findIndex(sp => sp.platformId === platform.id);
    
    if (existingIndex >= 0) {
      // console.log('Updating existing plan at index:', existingIndex);
      setSelectedPlans(prev => prev.map((sp, index) => 
        index === existingIndex 
          ? { ...sp, plan, credentials: { email: '', password: '', profileName: '', notes: '' } }
          : sp
      ));
    } else {
      // console.log('Adding new plan to selection');
      setSelectedPlans(prev => {
        const newPlans = [...prev, {
          platformId: platform.id,
          platformName: platform.name,
          plan,
          credentials: { email: '', password: '', profileName: '', notes: '' }
        }];
        // console.log('New selectedPlans:', newPlans);
        return newPlans;
      });
    }
  };

  const removePlatform = (platformId: string) => {
    setSelectedPlans(prev => prev.filter(sp => sp.platformId !== platformId));
  };

  const updateCredentials = (platformId: string, field: string, value: string) => {
    setSelectedPlans(prev => prev.map(sp => 
      sp.platformId === platformId 
        ? { ...sp, credentials: { ...sp.credentials, [field]: value } }
        : sp
    ));
  };

  const togglePasswordVisibility = (platformId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [platformId]: !prev[platformId]
    }));
  };

  const filteredPlatforms = Array.isArray(platforms) 
    ? (platforms as OttPlatform[]).filter((platform: OttPlatform) =>
        platform.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    : [];

  const totalAmount = selectedPlans.reduce((sum, sp) => sum + parseFloat(sp.plan.price), 0);
  const memberCount = (selectedTribe as any)?.members?.length || 1;
  
  // Transaction-based platform fee: 9% for each member (admin and members both pay 9% on their share)
  const baseSplitAmount = totalAmount / memberCount; // Base amount per member without fee
  const memberPlatformFee = Math.round(baseSplitAmount * 0.09); // 9% fee per member
  const splitAmount = baseSplitAmount + memberPlatformFee; // Each member pays their share + 9% fee
  
  // Total fee collected = memberPlatformFee * memberCount (everyone pays 9% on their transaction)
  const totalPlatformFee = memberPlatformFee * memberCount;
  const totalWithFee = totalAmount + totalPlatformFee;
  
  // console.log('Payment calculation:', { 
  //   totalAmount, 
  //   memberPlatformFee, 
  //   totalPlatformFee, 
  //   totalWithFee, 
  //   memberCount, 
  //   splitAmount,
  //   baseSplitAmount,
  //   selectedTribe: selectedTribe?.members 
  // });

  const canProceedToCredentials = selectedPlans.length > 0;
  const canProceedToPayment = selectedPlans.every(sp => 
    sp.credentials.email.trim() && sp.credentials.password.trim()
  );

  const handleCredentialsNext = () => {
    if (canProceedToPayment) {
      setStep('payment');
    }
  };

  const handlePayment = async () => {
    setProcessing(true);

    try {
      // Remove any existing Razorpay scripts to force fresh load
      const existingScripts = document.querySelectorAll('script[src*="razorpay"]');
      existingScripts.forEach(script => script.remove());
      
      // Clear any cached Razorpay instance
      if ((window as any).Razorpay) {
        delete (window as any).Razorpay;
      }
      
      // Load fresh Razorpay script with cache buster
      const script = document.createElement('script');
      script.src = `https://checkout.razorpay.com/v1/checkout.js?v=${Date.now()}`;
      script.async = true;
      document.body.appendChild(script);

      script.onload = async () => {
        try {
          // Create Razorpay order
          console.log('Creating order with amount:', Math.round(splitAmount * 100));
          const orderResponse = await apiRequest("POST", "/api/razorpay/create-order", {
            amount: Math.round(splitAmount * 100), // Convert to paise - user pays only their split
            currency: "INR",
            receipt: `tribe_${selectedTribeId}_${Date.now()}`,
          });

          const orderData = await orderResponse.json() as {
            id: string;
            amount: number;
            currency: string;
            receipt: string;
          };
          // console.log('Order created successfully:', orderData);

          const razorpayKey = "rzp_live_RPrSOy1pADkWRe";
       
          
          // console.log('RAZORPAY DEBUG - Order Response:', orderData);
          // console.log('RAZORPAY DEBUG - Amount being passed:', orderData.amount);
          // console.log('RAZORPAY DEBUG - Split Amount:', splitAmount);
          
          // Force the correct amount if API response is null
          const correctAmount = orderData.amount || Math.round(splitAmount * 100);
          // console.log('RAZORPAY DEBUG - Using amount:', correctAmount);
          
          const options = {
            key: razorpayKey,
            amount: correctAmount,
            currency: orderData.currency || 'INR',
            name: "Sttribe - Ebirtts Technologies Pvt Ltd",
            description: `Your share: ₹${splitAmount.toFixed(2)} (includes ₹${memberPlatformFee.toFixed(2)} platform fee) for OTT subscriptions in ${selectedTribeName}`,
            order_id: orderData.id,
            handler: async (response: any) => {
              // console.log('Payment successful:', response);
              try {
                setProcessing(true);
                // Process successful payment
                await purchaseMutation.mutateAsync({
                  tribeId: selectedTribeId,
                  selectedPlans: selectedPlans.map(sp => ({
                    platformId: sp.platformId,
                    platformName: sp.platformName,
                    planName: sp.plan.planName,
                    duration: sp.plan.duration,
                    price: sp.plan.price,
                    credentials: sp.credentials,
                  })),
                  paymentDetails: {
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_signature: response.razorpay_signature,
                  },
                  totalAmount,
                  splitAmount,
                  memberCount,
                });
                setProcessing(false);
              } catch (error) {
                // console.error('Payment processing error:', error);
                setProcessing(false);
                toast({
                  title: "Payment Processing Failed",
                  description: "Your payment was successful but there was an error processing the subscription. Please contact support.",
                  variant: "destructive",
                });
              }
            },
            modal: {
              ondismiss: () => {
                // console.log('Payment modal dismissed');
                setProcessing(false);
              }
            },
            prefill: {
              name: selectedTribeName,
              email: "",
            },
            theme: {
              color: "#6366f1",
            },
          };

          // console.log('Opening Razorpay with options:', { ...options, key: 'hidden' });
          
          // Check if Razorpay is loaded
          if (!(window as any).Razorpay) {
            // console.error('Razorpay script not loaded');
            toast({
              title: "Payment Error",
              description: "Payment system not initialized. Please refresh and try again.",
              variant: "destructive",
            });
            setProcessing(false);
            return;
          }
          
          const razorpay = new (window as any).Razorpay(options);
          razorpay.open();
          setOpen(false);
          setProcessing(false);
        } catch (error) {
          // console.error('Order creation failed:', error);
          setProcessing(false);
          toast({
            title: "Order Creation Failed",
            description: "Failed to create payment order. Please try again.",
            variant: "destructive",
          });
        }
      };

      script.onerror = () => {
        toast({
          title: "Payment Error",
          description: "Failed to load payment gateway. Please try again.",
          variant: "destructive",
        });
        setProcessing(false);
      };
    } catch (error) {
      toast({
        title: "Payment Error",
        description: "Failed to initialize payment. Please try again.",
        variant: "destructive",
      });
      setProcessing(false);
    }
  };

  // Modified payment click handler
  const handlePaymentClick = () => {
    if (!userProfile?.phoneNumber) {
      setShowMobileDialog(true);
      return;
    }
    handlePayment();
  };

  const handleSaveMobile = async () => {
    if (!mobileInput.trim()) return;
    await updateProfile({ phoneNumber: mobileInput });
    await fetchProfile();
    setShowMobileDialog(false);
    handlePayment();
  };

  return (
    <Dialog open={open} onOpenChange={handleDialogOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] bg-white">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            {step === 'tribe-selection' && "Select Tribe"}
            {step === 'ott-selection' && "Choose OTT Platforms"}
            {step === 'credentials' && "Enter Credentials"}
            {step === 'payment' && "Complete Payment"}
            {selectedTribeName && step !== 'tribe-selection' && (
              <Badge variant="secondary">{selectedTribeName}</Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="h-[80vh] w-full overflow-x-auto overflow-y-auto" tabIndex={0} style={{ outline: "none" }}>
          {/* Tribe Selection Step */}
          {step === 'tribe-selection' && (
            <div className="space-y-4">
              <Alert>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  Select a tribe to share OTT subscriptions with. Costs will be split among all members.
                </AlertDescription>
              </Alert>

              {tribesLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="grid gap-3">
                  {!Array.isArray(tribes) || tribes.length === 0 ? (
                    <Card>
                      <CardContent className="p-6 text-center">
                        <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                        <h3 className="font-semibold mb-2">No Tribes Found</h3>
                        <p className="text-muted-foreground">Create a tribe first to share subscriptions.</p>
                      </CardContent>
                    </Card>
                  ) : (
                    (tribes as Tribe[]).map((tribe: Tribe) => (
                      <Card 
                        key={tribe.id} 
                        className="cursor-pointer hover:bg-accent transition-colors"
                        onClick={() => handleTribeSelection(tribe.id, tribe.name)}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-center">
                            <div>
                              <h3 className="font-semibold">{tribe.name}</h3>
                              <p className="text-sm text-muted-foreground">{tribe.description}</p>
                            </div>
                            <div className="text-right">
                              <Badge variant="outline">
                                {tribe.members.length} member{tribe.members.length !== 1 ? 's' : ''}
                              </Badge>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* OTT Selection Step */}
          {step === 'ott-selection' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <Input
                  placeholder="Search platforms..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="max-w-sm"
                />
                {selectedPlans.length > 0 && (
                  <Badge variant="secondary">
                    {selectedPlans.length} platform{selectedPlans.length !== 1 ? 's' : ''} selected
                  </Badge>
                )}
              </div>

              {platformsLoading ? (
                <div className="flex justify-center p-8">
                  <Loader2 className="h-8 w-8 animate-spin" />
                </div>
              ) : (
                <div className="grid gap-4">
                  {filteredPlatforms.map((platform: OttPlatform) => (
                    <Card key={platform.id} className="overflow-hidden">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <CardTitle className="flex items-center gap-3">
                            <div 
                              className={`w-12 h-12 rounded-lg flex items-center justify-center text-white font-bold ${platform.iconClass}`}
                              style={{ backgroundColor: platform.color }}
                            >
                              {platform.name.charAt(0)}
                            </div>
                            <div>
                              <h3 className="text-lg font-bold">{platform.name}</h3>
                              <p className="text-sm text-muted-foreground">{platform.description}</p>
                            </div>
                          </CardTitle>
                          {selectedPlans.find(sp => sp.platformId === platform.id) && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => removePlatform(platform.id)}
                            >
                              Remove
                            </Button>
                          )}
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
                          {platform.plans?.map((plan, index) => (
                            <Card 
                              key={index} 
                              className={`cursor-pointer transition-all duration-200 hover:shadow-md relative ${
                                plan.isPopular ? 'ring-2 ring-primary' : ''
                              } ${
                                selectedPlans.find(sp => sp.platformId === platform.id && sp.plan.planName === plan.planName && sp.plan.duration === plan.duration)
                                  ? 'bg-primary/5 border-primary' 
                                  : 'hover:border-primary/50'
                              }`}
                              onClick={() => handlePlanSelect(platform, plan)}
                            >
                              {plan.isPopular && (
                                <div className="absolute -top-2 left-4">
                                  <Badge className="bg-primary text-primary-foreground">
                                    <Crown className="w-3 h-3 mr-1" />
                                    Popular
                                  </Badge>
                                </div>
                              )}
                              
                              {selectedPlans.find(sp => sp.platformId === platform.id && sp.plan.planName === plan.planName && sp.plan.duration === plan.duration) && (
                                <div className="absolute top-2 right-2">
                                  <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                                    <Check className="w-4 h-4 text-primary-foreground" />
                                  </div>
                                </div>
                              )}

                              <CardContent className="p-4">
                                <div className="text-center mb-3">
                                  <h4 className="font-semibold text-sm">{plan.planName}</h4>
                                  <div className="flex items-center justify-center gap-1 mt-1">
                                    <IndianRupee className="w-4 h-4" />
                                    <span className="text-xl font-bold">{plan.price}</span>
                                    <span className="text-sm text-muted-foreground">/{plan.duration}</span>
                                  </div>
                                </div>

                                <div className="space-y-2 text-xs">
                                  <div className="flex justify-between">
                                    <span>Screens:</span>
                                    <span className="font-medium">{plan.maxScreens}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Quality:</span>
                                    <span className="font-medium">{plan.videoQuality}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>Downloads:</span>
                                    <span className="font-medium">{plan.downloadAllowed ? 'Yes' : 'No'}</span>
                                  </div>
                                  {!plan.adsSupported && (
                                    <div className="flex items-center gap-1 text-green-600">
                                      <Shield className="w-3 h-3" />
                                      <span>Ad-free</span>
                                    </div>
                                  )}
                                </div>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}

              {canProceedToCredentials && (
                <div className="flex justify-end pt-4">
                  <Button onClick={() => setStep('credentials')}>
                    Continue to Credentials
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Credentials Step */}
          {step === 'credentials' && (
            <div className="space-y-6">
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Enter login credentials for each platform. These will be securely shared with tribe members.
                </AlertDescription>
              </Alert>

              {selectedPlans.map((selectedPlan) => (
                <Card key={selectedPlan.platformId}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center text-white text-sm font-bold"
                        style={{ backgroundColor: platforms.find((p: any) => p.id === selectedPlan.platformId)?.color }}
                      >
                        {selectedPlan.platformName.charAt(0)}
                      </div>
                      {selectedPlan.platformName} - {selectedPlan.plan.planName}
                      <Badge variant="outline">₹{selectedPlan.plan.price}/{selectedPlan.plan.duration}</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor={`email-${selectedPlan.platformId}`}>Email/Username *</Label>
                      <Input
                        id={`email-${selectedPlan.platformId}`}
                        type="email"
                        placeholder="Enter login email or username"
                        value={selectedPlan.credentials.email}
                        onChange={(e) => updateCredentials(selectedPlan.platformId, 'email', e.target.value)}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor={`password-${selectedPlan.platformId}`}>Password *</Label>
                      <div className="relative">
                        <Input
                          id={`password-${selectedPlan.platformId}`}
                          type={showPasswords[selectedPlan.platformId] ? "text" : "password"}
                          placeholder="Enter password"
                          value={selectedPlan.credentials.password}
                          onChange={(e) => updateCredentials(selectedPlan.platformId, 'password', e.target.value)}
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 p-0"
                          onClick={() => togglePasswordVisibility(selectedPlan.platformId)}
                        >
                          {showPasswords[selectedPlan.platformId] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor={`profile-${selectedPlan.platformId}`}>Profile Name</Label>
                      <Input
                        id={`profile-${selectedPlan.platformId}`}
                        placeholder="Profile name for tribe members"
                        value={selectedPlan.credentials.profileName}
                        onChange={(e) => updateCredentials(selectedPlan.platformId, 'profileName', e.target.value)}
                      />
                    </div>
                    
                    <div className="grid gap-2">
                      <Label htmlFor={`notes-${selectedPlan.platformId}`}>Additional Notes</Label>
                      <Input
                        id={`notes-${selectedPlan.platformId}`}
                        placeholder="Any special instructions for tribe members"
                        value={selectedPlan.credentials.notes}
                        onChange={(e) => updateCredentials(selectedPlan.platformId, 'notes', e.target.value)}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}

              <div className="flex justify-between pt-4">
                <Button variant="outline" onClick={() => setStep('ott-selection')}>
                  Back to Platforms
                </Button>
                <Button onClick={handleCredentialsNext} disabled={!canProceedToPayment}>
                  Continue to Payment
                </Button>
              </div>
            </div>
          )}

          {/* Payment Step */}
          {step === 'payment' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <CreditCard className="h-5 w-5" />
                    Payment Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Selected Platforms */}
                    <div>
                      <h4 className="font-semibold mb-2">Selected Platforms:</h4>
                      {selectedPlans.map((sp) => (
                        <div key={sp.platformId} className="flex justify-between items-center py-2">
                          <div className="flex items-center gap-2">
                            <div 
                              className="w-6 h-6 rounded text-white text-xs font-bold flex items-center justify-center"
                              style={{ backgroundColor: platforms.find((p: any) => p.id === sp.platformId)?.color }}
                            >
                              {sp.platformName.charAt(0)}
                            </div>
                            <span>{sp.platformName} - {sp.plan.planName}</span>
                          </div>
                          <span className="font-medium">₹{sp.plan.price}</span>
                        </div>
                      ))}
                      <Separator className="my-2" />
                      <div className="flex justify-between">
                        <span>Subscription Total:</span>
                        <span>₹{totalAmount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Platform Fee:</span>
                        <span>₹{totalPlatformFee}</span>
                      </div>
                      <Separator className="my-2" />
                      <div className="flex justify-between font-semibold">
                        <span>Total Amount:</span>
                        <span>₹{totalWithFee}</span>
                      </div>
                    </div>

                    {/* Cost Split */}
                    <div className="bg-muted/50 p-4 rounded-lg">
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Cost Split Details
                      </h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Total Members:</span>
                          <span>{memberCount}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Total Cost (with fee):</span>
                          <span>₹{totalWithFee}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Cost per Member:</span>
                          <span>₹{splitAmount.toFixed(2)}</span>
                        </div>
                        <Separator className="my-2" />
                        <div className="flex justify-between font-semibold text-base">
                          <span>Your Share:</span>
                          <span className="text-primary">₹{splitAmount.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>

                    <Alert>
                      <AlertCircle className="h-4 w-4" />
                      <AlertDescription>
                        You're paying only your share (₹{splitAmount.toFixed(2)}). Other tribe members will be notified to pay their share.
                      </AlertDescription>
                    </Alert>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep('credentials')}>
                  Back to Credentials
                </Button>
                <Button 
                  onClick={handlePaymentClick} 
                  disabled={processing}
                  className="min-w-[120px]"
                >
                  {processing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      Pay ₹{splitAmount.toFixed(2)}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
        {/* Mobile Number Dialog */}
        {showMobileDialog && (
          <Dialog open={showMobileDialog} onOpenChange={setShowMobileDialog}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Enter Mobile Number</DialogTitle>
              </DialogHeader>
              <Input
                value={mobileInput}
                onChange={e => setMobileInput(e.target.value)}
                placeholder="Enter your mobile number"
                type="tel"
                maxLength={15}
              />
              <Button onClick={saveNumber} className="mt-4 w-full">Save & Continue</Button>
            </DialogContent>
          </Dialog>
        )}
      </DialogContent>
    </Dialog>
  );
}
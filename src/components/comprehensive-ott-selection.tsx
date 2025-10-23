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
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { Loader2, Star, Crown, CreditCard, Users, IndianRupee, Eye, EyeOff, Shield, AlertCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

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

interface ComprehensiveOttSelectionProps {
  tribeId: string;
  tribeName: string;
  children: React.ReactNode;
}

export function ComprehensiveOttSelection({ tribeId, tribeName, children }: ComprehensiveOttSelectionProps) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<'selection' | 'credentials' | 'payment'>('selection');
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [processing, setProcessing] = useState(false);
  const [showPasswords, setShowPasswords] = useState<{[key: string]: boolean}>({});

  const { toast } = useToast();

  // Fetch OTT platforms with comprehensive plan data
  const { data: platforms = [], isLoading } = useQuery({
    queryKey: ["/api/ott-services"],
    enabled: open,
  });

  // Fetch tribe data for member count
  const { data: tribe } = useQuery({
    queryKey: ["/api/tribes", tribeId],
    enabled: open,
  });

  const purchaseMutation = useMutation({
    mutationFn: async (purchaseData: any) => {
      return apiRequest("POST", "/api/purchase-with-credentials", purchaseData);
    },
    onSuccess: () => {
      toast({
        title: "Purchase Successful!",
        description: "Subscriptions created and credentials shared with tribe members.",
      });
      setOpen(false);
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
    setStep('selection');
    setSearchTerm("");
    setShowPasswords({});
    setProcessing(false);
  };

  const handlePlanSelect = (platform: OttPlatform, plan: OttPlan) => {
    const existingIndex = selectedPlans.findIndex(sp => sp.platformId === platform.id);
    
    if (existingIndex >= 0) {
      // Update existing selection
      setSelectedPlans(prev => prev.map((sp, index) => 
        index === existingIndex 
          ? { ...sp, plan, credentials: { email: '', password: '', profileName: '', notes: '' } }
          : sp
      ));
    } else {
      // Add new selection
      setSelectedPlans(prev => [...prev, {
        platformId: platform.id,
        platformName: platform.name,
        plan,
        credentials: { email: '', password: '', profileName: '', notes: '' }
      }]);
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

  const filteredPlatforms = (platforms as OttPlatform[]).filter((platform: OttPlatform) =>
    platform.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalAmount = selectedPlans.reduce((sum, sp) => sum + parseFloat(sp.plan.price), 0);
  const memberCount = (tribe as any)?.members?.length || 1;
  const splitAmount = Math.round(totalAmount / memberCount);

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
      // Load Razorpay script
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.async = true;
      document.body.appendChild(script);

      script.onload = async () => {
        // Create Razorpay order
        const orderResponse = await apiRequest("POST", "/api/razorpay/create-order", {
          amount: totalAmount * 100, // Convert to paise
          currency: "INR",
          receipt: `tribe_${tribeId}_${Date.now()}`,
        }) as any;

        const options = {
          key: "rzp_live_RPrSOy1pADkWRe",
          amount: orderResponse.amount,
          currency: orderResponse.currency,
          name: "STTribe",
          description: `OTT Subscriptions for ${tribeName}`,
          order_id: orderResponse.id,
          handler: async (response: any) => {
            // Process successful payment
            await purchaseMutation.mutateAsync({
              tribeId,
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
            });
          },
          prefill: {
            name: tribeName,
            email: "",
          },
          theme: {
            color: "#6366f1",
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
        setProcessing(false);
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

  const renderPlatformCard = (platform: OttPlatform) => {
    const selectedPlan = selectedPlans.find(sp => sp.platformId === platform.id);
    const plans = platform.plans || [
      {
        planName: "Standard Plan",
        duration: "monthly",
        price: platform.monthlyPrice,
        features: ["All devices", "HD quality", "Multiple screens"],
        maxScreens: 2,
        videoQuality: "HD",
        downloadAllowed: true,
        adsSupported: false,
        isPopular: true,
      }
    ];

    return (
      <Card key={platform.id} className="border-2 hover:border-blue-300 transition-colors">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded" 
                style={{ backgroundColor: platform.color }}
              />
              {platform.name}
            </CardTitle>
            {selectedPlan && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => removePlatform(platform.id)}
                className="text-red-600 hover:text-red-700"
              >
                Remove
              </Button>
            )}
          </div>
          {platform.description && (
            <p className="text-sm text-gray-600">{platform.description}</p>
          )}
        </CardHeader>
        <CardContent className="space-y-3">
          {plans.map((plan, index) => (
            <div 
              key={index}
              className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                selectedPlan?.plan === plan
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handlePlanSelect(platform, plan)}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium">{plan.planName}</h4>
                  {plan.isPopular && <Badge variant="secondary" className="text-xs">Popular</Badge>}
                </div>
                <div className="text-right">
                  <div className="font-bold text-lg">₹{plan.price}</div>
                  <div className="text-xs text-gray-500">{plan.duration}</div>
                </div>
              </div>
              <div className="space-y-1">
                {plan.features.slice(0, 3).map((feature, fIndex) => (
                  <div key={fIndex} className="text-xs text-gray-600 flex items-center">
                    <div className="w-1 h-1 bg-gray-400 rounded-full mr-2" />
                    {feature}
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                <span>{plan.maxScreens} screens</span>
                <span>{plan.videoQuality}</span>
                {!plan.adsSupported && <span>Ad-free</span>}
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    );
  };

  const renderCredentialsStep = () => (
    <div className="space-y-6">
      <Alert>
        <Shield className="h-4 w-4" />
        <AlertDescription>
          These credentials will be securely shared with your tribe members. Use dedicated sharing accounts for better security.
        </AlertDescription>
      </Alert>

      {selectedPlans.map((selectedPlan) => (
        <Card key={selectedPlan.platformId} className="border-2">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center gap-2">
              <div 
                className="w-4 h-4 rounded" 
                style={{ backgroundColor: (platforms as OttPlatform[]).find((p: OttPlatform) => p.id === selectedPlan.platformId)?.color || '#6366f1' }}
              />
              {selectedPlan.platformName} - {selectedPlan.plan.planName}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Email/Username *</Label>
                <Input
                  type="email"
                  placeholder="Enter login email"
                  value={selectedPlan.credentials.email}
                  onChange={(e) => updateCredentials(selectedPlan.platformId, 'email', e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Password *</Label>
                <div className="relative">
                  <Input
                    type={showPasswords[selectedPlan.platformId] ? "text" : "password"}
                    placeholder="Enter password"
                    value={selectedPlan.credentials.password}
                    onChange={(e) => updateCredentials(selectedPlan.platformId, 'password', e.target.value)}
                    className="pr-10"
                    required
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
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

              <div className="space-y-2">
                <Label>Profile Name (Optional)</Label>
                <Input
                  placeholder="e.g., Family Profile"
                  value={selectedPlan.credentials.profileName || ''}
                  onChange={(e) => updateCredentials(selectedPlan.platformId, 'profileName', e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label>Notes (Optional)</Label>
                <Input
                  placeholder="Any special instructions"
                  value={selectedPlan.credentials.notes || ''}
                  onChange={(e) => updateCredentials(selectedPlan.platformId, 'notes', e.target.value)}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );

  const renderPaymentStep = () => (
    <div className="space-y-6">
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-semibold mb-2">Payment Summary</h3>
        <div className="space-y-2">
          {selectedPlans.map((sp) => (
            <div key={sp.platformId} className="flex justify-between text-sm">
              <span>{sp.platformName} - {sp.plan.planName}</span>
              <span>₹{sp.plan.price}</span>
            </div>
          ))}
          <Separator />
          <div className="flex justify-between font-semibold">
            <span>Total Amount</span>
            <span>₹{totalAmount}</span>
          </div>
          <div className="flex justify-between text-sm text-gray-600">
            <span>Split among {memberCount} members</span>
            <span>₹{splitAmount} per person</span>
          </div>
        </div>
      </div>

      <Alert>
        <CreditCard className="h-4 w-4" />
        <AlertDescription>
          Payment will be processed securely through Razorpay. After successful payment, 
          subscriptions will be created and credentials shared with all tribe members.
        </AlertDescription>
      </Alert>
    </div>
  );

  return (
    <>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger asChild>
          {children}
        </DialogTrigger>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-blue-600" />
              {step === 'selection' && 'Select OTT Platforms & Plans'}
              {step === 'credentials' && 'Provide Account Credentials'}
              {step === 'payment' && 'Complete Payment'}
            </DialogTitle>
          </DialogHeader>

          {step === 'selection' && (
            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="flex-1">
                  <Input
                    placeholder="Search platforms..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full"
                  />
                </div>
              </div>

              {selectedPlans.length > 0 && (
                <div className="bg-green-50 p-4 rounded-lg">
                  <h3 className="font-semibold mb-2">Selected Plans ({selectedPlans.length})</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedPlans.map((sp) => (
                      <Badge key={sp.platformId} variant="secondary" className="text-sm">
                        {sp.platformName} - {sp.plan.planName} (₹{sp.plan.price})
                      </Badge>
                    ))}
                  </div>
                  <div className="mt-2 text-sm text-gray-600">
                    Total: ₹{totalAmount} | Split: ₹{splitAmount} per person
                  </div>
                </div>
              )}

              <ScrollArea className="h-[60vh]">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {isLoading ? (
                    <div className="col-span-full flex justify-center py-8">
                      <Loader2 className="h-8 w-8 animate-spin" />
                    </div>
                  ) : (
                    filteredPlatforms.map(renderPlatformCard)
                  )}
                </div>
              </ScrollArea>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => setStep('credentials')}
                  disabled={!canProceedToCredentials}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Next: Add Credentials
                </Button>
              </div>
            </div>
          )}

          {step === 'credentials' && (
            <div className="space-y-6">
              <ScrollArea className="h-[60vh]">
                {renderCredentialsStep()}
              </ScrollArea>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep('selection')}>
                  Back to Selection
                </Button>
                <Button 
                  onClick={handleCredentialsNext}
                  disabled={!canProceedToPayment}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Next: Payment
                </Button>
              </div>
            </div>
          )}

          {step === 'payment' && (
            <div className="space-y-6">
              {renderPaymentStep()}

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep('credentials')}>
                  Back to Credentials
                </Button>
                <Button 
                  onClick={handlePayment}
                  disabled={processing}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {processing ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="h-4 w-4 mr-2" />
                      Pay ₹{totalAmount}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
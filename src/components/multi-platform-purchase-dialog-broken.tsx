import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Checkbox } from "./ui/checkbox";
import { Separator } from "./ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { Check, Star, Users, Download, Tv, Smartphone, Monitor, ShoppingCart, Plus, Minus, X, CreditCard } from "lucide-react";
import { RazorpayPaymentForm } from './razorpay-payment-form';

// Payment Form Component for Buy Mode using Razorpay
const PaymentForm = ({ selectedPlans, selectedTribe, notes, userShareAmount, onSuccess }: {
  selectedPlans: any[];
  selectedTribe: any;
  notes: string;
  userShareAmount: number;
  onSuccess: () => void;
}) => {
  const { toast } = useToast();
  const [isProcessing, setIsProcessing] = useState(false);
  const [razorpayOrder, setRazorpayOrder] = useState<any>(null);

  const createPaymentMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/purchase-multiple-subscriptions", data);
      return response.json();
    }
  });

  const handleCreateOrder = async () => {
    setIsProcessing(true);

    try {
      const subscriptions = selectedPlans.map(plan => ({
        platformId: plan.platformName,
        plan: typeof plan.plan === 'string' ? plan.plan : plan.plan.name,
        planPrice: typeof plan.plan === 'string' ? parseFloat(plan.price || '0') : parseFloat(plan.plan.price || '0'),
        email: plan.email || '',
        password: plan.password || ''
      }));

      if (!selectedTribe) {
        toast({
          title: "Error",
          description: "Please select a tribe first",
          variant: "destructive",
        });
        return;
      }

      const paymentData = await createPaymentMutation.mutateAsync({
        subscriptions,
        tribeId: selectedTribe,
        notes
      });

      setRazorpayOrder(paymentData);

      // Initialize Razorpay checkout
      const options = {
        key: paymentData.keyId,
        amount: paymentData.amount,
        currency: paymentData.currency,
        order_id: paymentData.razorpayOrderId,
        name: "Sttribe - Ebirtts Technologies Pvt Ltd",
        description: "Subscription Purchase",
        handler: async function (response: any) {
          try {
            const verifyResponse = await apiRequest("POST", "/api/razorpay/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature
            });
            
            const verifyData = await verifyResponse.json();
            
            if (verifyData.success) {
              toast({
                title: "Payment Successful!",
                description: `Successfully purchased ${subscriptions.length} subscription(s)`,
              });
              onSuccess();
            } else {
              throw new Error("Payment verification failed");
            }
          } catch (error: any) {
            toast({
              title: "Payment Verification Failed",
              description: error.message || "Failed to verify payment",
              variant: "destructive",
            });
          }
        },
        prefill: {
          email: "user@example.com"
        },
        theme: {
          color: "#3B82F6"
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();

    } catch (error: any) {
      toast({
        title: "Payment Error",
        description: error.message || "Failed to create payment order",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const totalAmount = selectedPlans.reduce((sum, plan) => {
    const price = typeof plan.plan === 'string' ? parseFloat(plan.price || '0') : parseFloat(plan.plan.price || '0');
    return sum + price;
  }, 0);

  return (
    <div className="space-y-6">
      <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
        <h4 className="font-semibold text-blue-900 mb-2">Payment Summary</h4>
        <div className="space-y-2 text-sm">
          {selectedPlans.map((plan, index) => {
            const planName = typeof plan.plan === 'string' ? plan.plan : plan.plan.name;
            const planPrice = typeof plan.plan === 'string' ? plan.price : plan.plan.price;
            return (
              <div key={index} className="flex justify-between">
                <span>{plan.platformName} - {planName}</span>
                <span>₹{planPrice}</span>
              </div>
            );
          })}
          <Separator />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>₹{totalAmount.toFixed(2)}</span>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <h4 className="font-semibold flex items-center gap-2">
          <CreditCard className="w-5 h-5" />
          Razorpay Payment
        </h4>
        <div className="p-4 border rounded-lg">
          <p className="text-sm text-gray-600 mb-4">
            Click the button below to proceed with secure Razorpay payment in INR.
          </p>
          <Button 
            onClick={handleCreateOrder}
            disabled={isProcessing}
            className="w-full"
          >
            {isProcessing ? "Creating Order..." : `Pay ₹${totalAmount.toFixed(2)}`}
          </Button>
        </div>
      </div>
    </div>
  );
};



// Same comprehensive OTT platforms data
const ottPlatformsWithPlans = [
  {
    id: "netflix-india",
    name: "Netflix India",
    iconClass: "fab fa-netflix",
    color: "#E50914",
    description: "Global entertainment with Indian and international content",
    category: "entertainment",
    plans: [
      {
        id: "netflix-mobile",
        name: "Mobile",
        duration: "monthly",
        price: 149,
        originalPrice: 149,
        features: ["Mobile & tablet only", "480p video quality", "1 screen", "Downloads on 1 device"],
        maxScreens: 1,
        videoQuality: "SD",
        isPopular: false
      },
      {
        id: "netflix-standard",
        name: "Standard",
        duration: "monthly",
        price: 499,
        originalPrice: 499,
        features: ["TV, computer, mobile & tablet", "1080p video quality", "2 screens", "Downloads on 2 devices"],
        maxScreens: 2,
        videoQuality: "FHD",
        isPopular: true
      },
      {
        id: "netflix-premium",
        name: "Premium",
        duration: "monthly",
        price: 649,
        originalPrice: 649,
        features: ["TV, computer, mobile & tablet", "4K+HDR video quality", "4 screens", "Downloads on 6 devices"],
        maxScreens: 4,
        videoQuality: "4K",
        isPopular: false
      }
    ]
  },
  {
    id: "hotstar",
    name: "Disney+ Hotstar",
    iconClass: "fas fa-play-circle",
    color: "#1f80e0",
    description: "Disney, Marvel, Star Wars, and live sports content",
    category: "entertainment",
    plans: [
      {
        id: "hotstar-mobile-yearly",
        name: "Mobile",
        duration: "yearly",
        price: 499,
        originalPrice: 1788,
        features: ["Mobile only", "HD video quality", "1 screen", "Downloads allowed", "Ad-supported"],
        maxScreens: 1,
        videoQuality: "HD",
        isPopular: false
      },
      {
        id: "hotstar-super-monthly",
        name: "Super",
        duration: "monthly",
        price: 299,
        originalPrice: 299,
        features: ["All devices", "4K video quality", "2 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 2,
        videoQuality: "4K",
        isPopular: true
      }
    ]
  },
  {
    id: "prime-video",
    name: "Amazon Prime Video",
    iconClass: "fab fa-amazon",
    color: "#00A8E1",
    description: "Prime Video with Amazon Prime benefits",
    category: "entertainment",
    plans: [
      {
        id: "prime-yearly",
        name: "Prime",
        duration: "yearly",
        price: 1499,
        originalPrice: 3588,
        features: ["All devices", "4K video quality", "3 screens", "Downloads allowed", "Prime benefits"],
        maxScreens: 3,
        videoQuality: "4K",
        isPopular: true
      }
    ]
  },
  {
    id: "jiocinema",
    name: "JioCinema",
    iconClass: "fas fa-film",
    color: "#8e44ad",
    description: "Jio's entertainment platform with live sports",
    category: "entertainment",
    plans: [
      {
        id: "jio-monthly",
        name: "Premium",
        duration: "monthly",
        price: 29,
        originalPrice: 29,
        features: ["All devices", "4K video quality", "4 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 4,
        videoQuality: "4K",
        isPopular: true
      }
    ]
  },
  {
    id: "spotify-premium",
    name: "Spotify Premium",
    iconClass: "fab fa-spotify",
    color: "#1DB954",
    description: "Premium music streaming service",
    category: "music",
    plans: [
      {
        id: "spotify-individual",
        name: "Individual",
        duration: "monthly",
        price: 119,
        originalPrice: 119,
        features: ["Ad-free music", "High quality audio", "Downloads allowed", "Unlimited skips"],
        maxScreens: 1,
        videoQuality: "Audio",
        isPopular: true
      }
    ]
  },
  {
    id: "jiosaavn-pro",
    name: "JioSaavn Pro",
    iconClass: "fas fa-music",
    color: "#00d4aa",
    description: "Indian music streaming with lyrics",
    category: "music",
    plans: [
      {
        id: "jiosaavn-pro-yearly",
        name: "Pro",
        duration: "yearly",
        price: 399,
        originalPrice: 1188,
        features: ["Ad-free music", "High quality audio", "Downloads allowed", "Lyrics", "Regional music"],
        maxScreens: 1,
        videoQuality: "Audio",
        isPopular: true
      }
    ]
  },
  {
    id: "zee5",
    name: "Zee5",
    iconClass: "fas fa-play",
    color: "#6c2c91",
    description: "Zee entertainment with regional content",
    category: "regional",
    plans: [
      {
        id: "zee5-club-yearly",
        name: "Club",
        duration: "yearly",
        price: 699,
        originalPrice: 1188,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Regional content"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      }
    ]
  },
  {
    id: "aha-telugu",
    name: "Aha (Telugu)",
    iconClass: "fas fa-film",
    color: "#ff6b35",
    description: "Premium Telugu entertainment platform",
    category: "regional",
    plans: [
      {
        id: "aha-gold-yearly",
        name: "Gold",
        duration: "yearly",
        price: 699,
        originalPrice: 1788,
        features: ["All devices", "HD video quality", "2 screens", "Telugu originals", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      }
    ]
  },
  {
    id: "sun-nxt-tamil",
    name: "Sun NXT (Tamil)",
    iconClass: "fas fa-sun",
    color: "#ff9500",
    description: "Tamil entertainment and regional content",
    category: "regional",
    plans: [
      {
        id: "sun-nxt-yearly",
        name: "Premium",
        duration: "yearly",
        price: 399,
        originalPrice: 600,
        features: ["All devices", "HD video quality", "Live TV", "Tamil content", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      }
    ]
  }
];

interface SelectedPlan {
  platformId: string;
  platformName: string;
  plan: typeof ottPlatformsWithPlans[0]['plans'][0];
  platformColor: string;
  platformIcon: string;
  email?: string;
  password?: string;
}

const multiPurchaseSchema = z.object({
  email: z.string().email("Please enter a valid email address").optional(),
  password: z.string().min(6, "Password must be at least 6 characters").optional(),
  notes: z.string().optional(),
  tribeId: z.string().optional(),
});

type MultiPurchaseForm = z.infer<typeof multiPurchaseSchema>;

interface MultiPlatformPurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode?: "buy" | "share";
}

// Platform fee percentage
const PLATFORM_FEE_PERCENTAGE = 9;

export function MultiPlatformPurchaseDialog({ open, onOpenChange, mode = "buy" }: MultiPlatformPurchaseDialogProps) {
  const [step, setStep] = useState(1);
  const [selectedPlans, setSelectedPlans] = useState<SelectedPlan[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedTribe, setSelectedTribe] = useState<string>("");
  const [splitMethod, setSplitMethod] = useState<"equal" | "custom" | "percentage">("equal");
  const [customAmounts, setCustomAmounts] = useState<Record<string, number>>({});
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tribes = [] } = useQuery({
    queryKey: ["/api/tribes"],
    enabled: mode === "share",
  });

  const form = useForm<MultiPurchaseForm>({
    resolver: zodResolver(multiPurchaseSchema),
    defaultValues: {
      email: "",
      password: "",
      notes: "",
      tribeId: "",
    },
  });

  const multiPurchaseMutation = useMutation({
    mutationFn: async (data: MultiPurchaseForm) => {
      if (selectedPlans.length === 0) {
        throw new Error("Please select at least one platform");
      }
      
      const endpoint = mode === "share" ? "/api/share-multiple-subscriptions" : "/api/purchase-multiple-subscriptions";
      
      // For share mode, include individual platform credentials and selected tribe
      const requestData = {
        ...data,
        tribeId: mode === "share" ? selectedTribe : undefined,
        subscriptions: selectedPlans.map(selected => ({
          platformName: selected.platformName,
          planName: selected.plan.name,
          planPrice: selected.plan.price,
          planDuration: selected.plan.duration,
          planFeatures: selected.plan.features,
          ...(mode === "share" && {
            email: selected.email,
            password: selected.password,
          }),
        })),
        sendPaymentNotifications: mode === "share", // Send notifications to tribe members for sharing
      };
      
      return await apiRequest("POST", endpoint, requestData);
    },
    onSuccess: () => {
      const actionText = mode === "share" ? "Shared" : "Purchased";
      toast({
        title: `Subscriptions ${actionText}!`,
        description: `Successfully ${mode === "share" ? "shared" : "purchased"} ${selectedPlans.length} subscription${selectedPlans.length > 1 ? 's' : ''}.`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      onOpenChange(false);
      resetDialog();
    },
    onError: (error) => {
      const actionText = mode === "share" ? "Share" : "Purchase";
      toast({
        title: `${actionText} Failed`,
        description: error instanceof Error ? error.message : `Failed to ${mode} subscriptions`,
        variant: "destructive",
      });
    },
  });

  const resetDialog = () => {
    setStep(1);
    setSelectedPlans([]);
    setSelectedCategory(null);
    setSelectedTribe("");
    form.reset();
  };

  const categories = Array.from(new Set(ottPlatformsWithPlans.map(p => p.category)));
  
  const filteredPlatforms = selectedCategory 
    ? ottPlatformsWithPlans.filter(p => p.category === selectedCategory)
    : ottPlatformsWithPlans;

  // Calculate platform fee and total amounts
  const subtotal = selectedPlans.reduce((sum, selected) => sum + selected.plan.price, 0);
  const platformFee = (subtotal * PLATFORM_FEE_PERCENTAGE) / 100;
  const totalPrice = subtotal + platformFee;
  
  const totalSavings = selectedPlans.reduce((sum, selected) => {
    return sum + (selected.plan.originalPrice - selected.plan.price);
  }, 0);

  // Calculate split amounts based on method
  const getSelectedTribeData = () => tribes.find(t => t.id === selectedTribe);
  const tribeData = getSelectedTribeData();
  const memberCount = tribeData?.members?.length || 1;
  
  const calculateSplitAmount = () => {
    if (splitMethod === "equal") {
      return totalPrice / memberCount;
    } else if (splitMethod === "custom") {
      // Find current user's custom amount
      const currentUserId = tribeData?.members?.[0]?.id; // Assuming first member is current user
      return customAmounts[currentUserId] || 0;
    } else if (splitMethod === "percentage") {
      // Find current user's percentage
      const currentUserId = tribeData?.members?.[0]?.id; // Assuming first member is current user
      const userPercentage = percentages[currentUserId] || 0;
      return (totalPrice * userPercentage) / 100;
    }
    return totalPrice / memberCount; // Default to equal split
  };

  // Calculate if custom amounts or percentages total correctly
  const customTotal = Object.values(customAmounts).reduce((sum, val) => sum + (val || 0), 0);
  const percentageTotal = Object.values(percentages).reduce((sum, val) => sum + (val || 0), 0);
  
  const isValidCustomSplit = splitMethod === "custom" ? Math.abs(customTotal - totalPrice) < 1 : true;
  const isValidPercentageSplit = splitMethod === "percentage" ? Math.abs(percentageTotal - 100) < 1 : true;

  const addPlatform = (platform: typeof ottPlatformsWithPlans[0], plan: typeof ottPlatformsWithPlans[0]['plans'][0]) => {
    const isAlreadySelected = selectedPlans.some(s => s.platformId === platform.id);
    if (isAlreadySelected) {
      toast({
        title: "Platform Already Selected",
        description: `${platform.name} is already in your selection.`,
        variant: "destructive",
      });
      return;
    }

    const newSelection: SelectedPlan = {
      platformId: platform.id,
      platformName: platform.name,
      plan,
      platformColor: platform.color,
      platformIcon: platform.iconClass,
    };
    
    setSelectedPlans(prev => [...prev, newSelection]);
    toast({
      title: "Platform Added",
      description: `${platform.name} (${plan.name}) added to your bundle.`,
    });
  };

  const removePlatform = (platformId: string) => {
    setSelectedPlans(prev => prev.filter(s => s.platformId !== platformId));
  };

  const getDurationLabel = (duration: string) => {
    switch (duration) {
      case "monthly": return "Monthly";
      case "quarterly": return "Quarterly";
      case "yearly": return "Yearly";
      case "6months": return "6 Months";
      default: return duration;
    }
  };

  const onSubmit = (data: MultiPurchaseForm) => {
    multiPurchaseMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 && "Select OTT Platforms"}
            {step === 2 && "Choose Tribe"}
            {step === 3 && "Choose Split Method"}
            {step === 4 && (mode === "share" ? "Complete Subscription Sharing" : "Complete Purchase")}
          </DialogTitle>
        </DialogHeader>

        {/* Step 1: Platform Selection */}
        {step === 1 && (
          <div className="space-y-6">
            {/* Category Filter */}
            <div className="flex flex-wrap gap-2">
              <Button
                variant={selectedCategory === null ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedCategory(null)}
              >
                All Categories
              </Button>
              {categories.map(category => (
                <Button
                  key={category}
                  variant={selectedCategory === category ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedCategory(category)}
                  className="capitalize"
                >
                  {category}
                </Button>
              ))}
            </div>

            {/* Selected Plans Summary */}
            {selectedPlans.length > 0 && (
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ShoppingCart className="w-5 h-5" />
                    Selected Subscriptions ({selectedPlans.length} platform{selectedPlans.length > 1 ? 's' : ''})
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 mb-4">
                    {selectedPlans.map((selected) => (
                      <div key={selected.platformId} className="flex items-center justify-between p-2 bg-white rounded-lg">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-8 h-8 rounded flex items-center justify-center"
                            style={{ backgroundColor: selected.platformColor }}
                          >
                            <i className={`${selected.platformIcon} text-white text-sm`} />
                          </div>
                          <div>
                            <span className="font-medium">{selected.platformName}</span>
                            <span className="text-sm text-muted-foreground ml-2">
                              {typeof selected.plan === 'string' ? selected.plan : selected.plan.name} - {getDurationLabel(typeof selected.plan === 'string' ? '1 Month' : selected.plan.duration)}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold">₹{typeof selected.plan === 'string' ? selected.price : selected.plan.price}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => removePlatform(selected.platformId)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <Separator className="my-3" />
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-lg font-bold">Total: ₹{totalPrice}</div>
                      {totalSavings > 0 && (
                        <div className="text-sm text-green-600">
                          You save ₹{totalSavings} with these plans!
                        </div>
                      )}
                    </div>
                    <Button 
                      onClick={() => setStep(mode === "share" ? 2 : 2)} 
                      disabled={selectedPlans.length === 0}
                      className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
                    >
                      {mode === "share" ? "Select Tribe" : "Proceed to Purchase"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Available Platforms */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPlatforms.map((platform) => (
                <Card key={platform.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-10 h-10 rounded-lg flex items-center justify-center"
                        style={{ backgroundColor: platform.color }}
                      >
                        <i className={`${platform.iconClass} text-white text-lg`} />
                      </div>
                      <div>
                        <CardTitle className="text-base">{platform.name}</CardTitle>
                        <CardDescription className="text-xs">{platform.description}</CardDescription>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {platform.plans.map((plan) => (
                      <div 
                        key={plan.id}
                        className={`p-3 rounded border cursor-pointer transition-colors ${
                          selectedPlans.some(s => s.platformId === platform.id)
                            ? 'bg-gray-100 border-gray-300'
                            : 'hover:bg-blue-50 border-gray-200'
                        }`}
                        onClick={() => !selectedPlans.some(s => s.platformId === platform.id) && addPlatform(platform, plan)}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <div className="font-medium text-sm">{plan.name}</div>
                            <div className="text-xs text-muted-foreground">{getDurationLabel(plan.duration)}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold">₹{plan.price}</div>
                            {plan.originalPrice > plan.price && (
                              <div className="text-xs text-gray-500 line-through">₹{plan.originalPrice}</div>
                            )}
                            {plan.isPopular && (
                              <Badge className="text-xs">Popular</Badge>
                            )}
                          </div>
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {plan.features.slice(0, 2).join(" • ")}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Step 2: Choose Tribe (Both Buy and Share Mode) */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-lg font-semibold mb-2">
                {mode === "share" ? "Choose Tribe to Share With" : "Choose Tribe for Cost Splitting"}
              </h3>
              <p className="text-gray-600">
                {mode === "share" 
                  ? "Select which tribe you want to share these subscriptions with" 
                  : "Select which tribe will split the cost of these subscriptions"}
              </p>
            </div>

            {/* Selected Subscriptions Summary */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
              <CardHeader>
                <CardTitle>Selected Subscriptions ({selectedPlans.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3 mb-4">
                  {selectedPlans.map((selected) => (
                    <div key={selected.platformId} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center"
                        style={{ backgroundColor: selected.platformColor }}
                      >
                        <i className={`${selected.platformIcon} text-white text-sm`} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{selected.platformName}</div>
                        <div className="text-sm text-muted-foreground">
                          {selected.plan.name} - {getDurationLabel(selected.plan.duration)}
                        </div>
                      </div>
                      <div className="font-semibold">₹{selected.plan.price}</div>
                    </div>
                  ))}
                </div>
                <div className="text-right space-y-1">
                  <div className="text-sm text-gray-600">Subtotal: ₹{subtotal}</div>
                  <div className="text-sm text-gray-600">Platform Fee ({PLATFORM_FEE_PERCENTAGE}%): ₹{Math.round(platformFee)}</div>
                  <div className="text-xl font-bold">Total: ₹{Math.round(totalPrice)}</div>
                  <div className="text-lg text-green-600 font-semibold">Your Share: ₹{Math.round(totalPrice / memberCount)}</div>
                </div>
              </CardContent>
            </Card>

            {/* Tribe Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select Tribe</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 gap-3">
                  {Array.isArray(tribes) && tribes.map((tribe: any) => (
                    <div 
                      key={tribe.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedTribe === tribe.id ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300'
                      }`}
                      onClick={() => setSelectedTribe(tribe.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{tribe.name}</div>
                          <div className="text-sm text-gray-600">{tribe._count?.members || 0} members</div>
                        </div>
                        <div className="text-sm text-gray-500">
                          Split: ₹{Math.round(totalPrice / (tribe._count?.members || 1))} per person
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep(1)}>
                Back to Selection
              </Button>
              <Button 
                onClick={() => setStep(3)}
                disabled={!selectedTribe}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                Choose Split Method
              </Button>
            </div>
          </div>
        )}

        {/* Step 3: Choose Split Method */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <h3 className="text-lg font-semibold mb-2">Choose Split Method</h3>
              <p className="text-gray-600">How would you like to split the subscription costs?</p>
            </div>

            {/* Split Method Options */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Card 
                className={`cursor-pointer transition-all ${
                  splitMethod === "equal" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-purple-300"
                }`}
                onClick={() => setSplitMethod("equal")}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-2xl mb-2">⚖️</div>
                  <div className="font-semibold">Equal Split</div>
                  <div className="text-sm text-gray-600">₹{Math.round(calculateSplitAmount())} each</div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-all ${
                  splitMethod === "custom" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-purple-300"
                }`}
                onClick={() => setSplitMethod("custom")}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-2xl mb-2">₹</div>
                  <div className="font-semibold">Custom Amounts</div>
                  <div className="text-sm text-gray-600">Set specific amounts</div>
                </CardContent>
              </Card>

              <Card 
                className={`cursor-pointer transition-all ${
                  splitMethod === "percentage" ? "border-purple-500 bg-purple-50" : "border-gray-200 hover:border-purple-300"
                }`}
                onClick={() => setSplitMethod("percentage")}
              >
                <CardContent className="p-6 text-center">
                  <div className="text-2xl mb-2">%</div>
                  <div className="font-semibold">Percentage</div>
                  <div className="text-sm text-gray-600">Split by percentage</div>
                </CardContent>
              </Card>
            </div>

            {/* Member Payments Section */}
            <Card>
              <CardHeader>
                <CardTitle>Member Payments</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tribeData?.members?.map((member: any, index: number) => (
                    <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                          <span className="text-sm font-medium text-purple-600">
                            {member.firstName?.charAt(0) || 'U'}
                          </span>
                        </div>
                        <span className="font-medium">
                          {index === 0 ? "You" : member.firstName || "Member"}
                        </span>
                      </div>
                      <div className="flex items-center gap-4">
                        {splitMethod === "equal" && (
                          <span className="font-semibold">₹{Math.round(calculateSplitAmount())}</span>
                        )}
                        {splitMethod === "custom" && (
                          <Input
                            type="number"
                            placeholder="0"
                            className="w-24 text-right"
                            value={customAmounts[member.id] || ""}
                            onChange={(e) => setCustomAmounts(prev => ({
                              ...prev,
                              [member.id]: parseFloat(e.target.value) || 0
                            }))}
                          />
                        )}
                        {splitMethod === "percentage" && (
                          <div className="flex items-center gap-2">
                            <Input
                              type="number"
                              placeholder="0"
                              className="w-20 text-right"
                              value={percentages[member.id] || ""}
                              onChange={(e) => setPercentages(prev => ({
                                ...prev,
                                [member.id]: parseFloat(e.target.value) || 0
                              }))}
                            />
                            <span>%</span>
                            <span className="text-sm text-gray-600 w-16">
                              ₹{Math.round((totalPrice * (percentages[member.id] || 0)) / 100)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )) || []}
                </div>

                {splitMethod === "percentage" && (
                  <div className="mt-4 text-right">
                    <div className="text-sm text-gray-600">
                      Total Percentage: {Object.values(percentages).reduce((sum, val) => sum + (val || 0), 0)}%
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Cost Summary */}
            <Card className="bg-gradient-to-r from-green-50 to-blue-50">
              <CardContent className="p-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Subscription Total:</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Fee:</span>
                    <span>₹{Math.round(platformFee)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-lg">
                    <span>Total Amount:</span>
                    <span>₹{Math.round(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-green-600 font-semibold">
                    <span>Your Share:</span>
                    <span>₹{Math.round(calculateSplitAmount())}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={() => setStep(2)}>
                Back to Tribe Selection
              </Button>
              <Button 
                onClick={() => setStep(4)}
                disabled={!isValidCustomSplit || !isValidPercentageSplit}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                Proceed to Payment
              </Button>
            </div>
          </div>
        )}

        {/* Step 4: Final Payment and Credentials */}
        {step === 4 && (
          <div className="space-y-6">
            {/* Payment Summary */}
            <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
              <CardHeader>
                <CardTitle>Payment Summary</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  {selectedPlans.map((selected) => (
                    <div key={selected.platformId} className="flex items-center gap-3 p-3 bg-white rounded-lg">
                      <div 
                        className="w-8 h-8 rounded flex items-center justify-center"
                        style={{ backgroundColor: selected.platformColor }}
                      >
                        <i className={`${selected.platformIcon} text-white text-sm`} />
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">{selected.platformName}</div>
                        <div className="text-sm text-muted-foreground">
                          {selected.plan.name} - {getDurationLabel(selected.plan.duration)}
                        </div>
                      </div>
                      <div className="font-semibold">₹{selected.plan.price}</div>
                    </div>
                  ))}
                </div>
                <Separator className="my-3" />
                <div className="flex justify-between items-center">
                  <div>
                    <div className="space-y-1">
                      <div className="text-sm text-gray-600">Subscription Total: ₹{subtotal}</div>
                      <div className="text-sm text-gray-600">Platform Fee: ₹{Math.round(platformFee)}</div>
                      <div className="text-xl font-bold">Your Share: ₹{Math.round(calculateSplitAmount())}</div>
                      {totalSavings > 0 && (
                        <div className="text-sm text-green-600">Total Savings: ₹{totalSavings}</div>
                      )}
                    </div>
                  </div>
                  <Button variant="outline" onClick={() => setStep(1)}>
                    Modify Selection
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Purchase Form */}
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                
                {mode === "share" ? (
                  <>
                    {/* Individual Platform Credentials for Share Mode */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold">Platform Credentials</h3>
                      <p className="text-sm text-gray-600">Please provide the login credentials for each platform to share with tribe members.</p>
                      
                      {selectedPlans.map((selected, index) => (
                        <Card key={selected.platformId} className="p-4">
                          <div className="flex items-center gap-3 mb-4">
                            <div
                              className="w-8 h-8 rounded flex items-center justify-center"
                              style={{ backgroundColor: selected.platformColor }}
                            >
                              <i className={`${selected.platformIcon} text-white text-sm`} />
                            </div>
                            <div>
                              <div className="font-medium">{selected.platformName}</div>
                              <div className="text-sm text-gray-500">{selected.plan.name} Plan</div>
                            </div>
                          </div>
                          
                          <div className="space-y-3">
                            <div>
                              <label className="text-sm font-medium text-gray-700">Email/Username</label>
                              <Input 
                                placeholder={`Email for ${selected.platformName}`}
                                value={selected.email || ''}
                                onChange={(e) => {
                                  setSelectedPlans(prev => prev.map(plan => 
                                    plan.platformId === selected.platformId 
                                      ? { ...plan, email: e.target.value }
                                      : plan
                                  ));
                                }}
                              />
                            </div>
                            <div>
                              <label className="text-sm font-medium text-gray-700">Password</label>
                              <Input 
                                type="password"
                                placeholder={`Password for ${selected.platformName}`}
                                value={selected.password || ''}
                                onChange={(e) => {
                                  setSelectedPlans(prev => prev.map(plan => 
                                    plan.platformId === selected.platformId 
                                      ? { ...plan, password: e.target.value }
                                      : plan
                                  ));
                                }}
                              />
                            </div>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Purchase Mode - Razorpay Payment Form */}
                    <RazorpayPaymentForm 
                      selectedPlans={selectedPlans}
                      selectedTribe={selectedTribe}
                      notes={form.getValues().notes || ''}
                      userShareAmount={Math.round(calculateSplitAmount())}
                      onSuccess={() => {
                        queryClient.invalidateQueries({ queryKey: ['/api/subscriptions'] });
                        queryClient.invalidateQueries({ queryKey: ['/api/tribes'] });
                        onOpenChange(false);
                        // Reset form
                        setStep(1);
                        setSelectedPlans([]);
                        setSelectedTribe(undefined);
                        form.reset();
                      }}
                    />
                  </>
                )}

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any additional information about your subscriptions..." 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {mode === "share" && (
                  <div className="flex justify-between pt-4">
                    <Button variant="outline" onClick={() => setStep(2)}>
                      Back to Tribe Selection
                    </Button>
                    <Button type="submit" disabled={multiPurchaseMutation.isPending}>
                      {multiPurchaseMutation.isPending ? "Processing..." : `Share for ₹${Math.round(calculateSplitAmount())}`}
                    </Button>
                  </div>
                )}
              </form>
            </Form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
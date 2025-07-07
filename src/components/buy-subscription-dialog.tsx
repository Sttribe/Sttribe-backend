import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { 
  ShoppingCart, 
 
  Users, 
  Percent, 
  CreditCard,
  Check,
  Star,
  ArrowRight,
  ArrowLeft,
  Settings,
  Zap
} from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { formatCurrency, calculateSavings } from "../lib/utils";
import { OTT_SERVICES } from "../lib/constants";

interface BuySubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function BuySubscriptionDialog({ open, onOpenChange }: BuySubscriptionDialogProps) {
  const [step, setStep] = useState<"platform" | "tribe" | "split" | "purchase" | "success">("platform");
  const [selectedPlatforms, setSelectedPlatforms] = useState<any[]>([]);
  const [selectedTribe, setSelectedTribe] = useState<any>(null);
  const [splitMethod, setSplitMethod] = useState<"equal" | "custom" | "percentage">("equal");
  const [customAmounts, setCustomAmounts] = useState<Record<string, number>>({});
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);
  const [purchasedCredentials, setPurchasedCredentials] = useState<any[]>([]);
  const { toast } = useToast();

  // Calculate totals and derived values
  const totalPlatformsPrice = selectedPlatforms.reduce((sum, platform) => sum + platform.monthlyPrice, 0);
  const tribeMembers = selectedTribe?.members || [];
  const equalSplit = tribeMembers.length > 0 ? totalPlatformsPrice / tribeMembers.length : 0;

  const { data: tribes = [] } = useQuery({
    queryKey: ["/api/tribes"],
  });

  // Payment processing function
  const handlePurchase = async () => {
    setIsProcessing(true);
    try {
      // Prepare split configuration
      const splitConfiguration: any = {
        method: splitMethod,
        amounts: {}
      };

      // Calculate amounts based on split method
      tribeMembers.forEach((member: any) => {
        if (splitMethod === "equal") {
          splitConfiguration.amounts[member.user.id] = equalSplit;
        } else if (splitMethod === "custom") {
          splitConfiguration.amounts[member.user.id] = customAmounts[member.user.id] || 0;
        } else if (splitMethod === "percentage") {
          const percentage = percentages[member.user.id] || 0;
          splitConfiguration.amounts[member.user.id] = (totalPlatformsPrice * percentage) / 100;
        }
      });

      // Create payment intent
      const response = await apiRequest("POST", "/api/subscriptions/create-payment-intent", {
        platformIds: selectedPlatforms.map(p => p.name),
        tribeId: selectedTribe.id,
        splitConfiguration,
        totalAmount: totalPlatformsPrice
      });

      const data = await response.json();
      
      if (response.ok) {
        setPaymentIntentId(data.paymentIntentId);
        setStep("purchase");
      } else {
        throw new Error(data.message || "Failed to create payment intent");
      }
    } catch (error: any) {
      toast({
        title: "Payment Error",
        description: error.message || "Failed to process payment",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const completePurchase = async () => {
    if (!paymentIntentId) return;
    
    setIsProcessing(true);
    try {
      const response = await apiRequest("POST", "/api/subscriptions/complete-purchase", {
        paymentIntentId
      });

      const data = await response.json();
      
      if (response.ok) {
        setPurchasedCredentials(data.subscriptions);
        setStep("success");
        queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        toast({
          title: "Purchase Successful!",
          description: data.message,
        });
      } else {
        throw new Error(data.message || "Failed to complete purchase");
      }
    } catch (error: any) {
      toast({
        title: "Purchase Error",
        description: error.message || "Failed to complete purchase",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const { data: ottServices = [] } = useQuery({
    queryKey: ["/api/ott-services"],
  });

  // Helper functions
  const togglePlatformSelection = (service: any) => {
    const isSelected = selectedPlatforms.find(p => p.name === service.name);
    if (isSelected) {
      setSelectedPlatforms(selectedPlatforms.filter(p => p.name !== service.name));
    } else {
      setSelectedPlatforms([...selectedPlatforms, service]);
    }
  };

  const calculateCustomTotal = () => {
    return Object.values(customAmounts).reduce((sum, amount) => sum + (amount || 0), 0);
  };

  const calculatePercentageTotal = () => {
    return Object.values(percentages).reduce((sum, percent) => sum + (percent || 0), 0);
  };

  const purchaseSubscriptionMutation = useMutation({
    mutationFn: async (purchaseData: any) => {
      return apiRequest("POST", `/api/subscriptions/purchase`, purchaseData);
    },
    onSuccess: (response) => {
      // Show success step with credentials
      setStep("success");
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
    },
    onError: () => {
      toast({
        title: "Purchase Failed",
        description: "Please try again or contact support.",
        variant: "destructive",
      });
    },
  });

  const resetDialog = () => {
    setStep("platform");
    setSelectedPlatforms([]);
    setSelectedTribe(null);
    setSplitMethod("equal");
    setCustomAmounts({});
    setPercentages({});
  };

  const handlePlatformPurchase = () => {
    if (selectedPlatforms.length === 0) {
      toast({
        title: "No Platform Selected",
        description: "Please select at least one platform to purchase.",
        variant: "destructive",
      });
      return;
    }

    // Legacy function - now using handlePurchase for real payment processing
    const platform = selectedPlatforms[0];
    let splitData;
    
    if (splitMethod === "equal") {
      splitData = {
        method: "equal",
        amounts: tribeMembers.reduce((acc: any, member: any) => {
          acc[member.userId] = equalSplit;
          return acc;
        }, {})
      };
    } else if (splitMethod === "custom") {
      if (Math.abs(calculateCustomTotal() - totalPlatformsPrice) > 0.01) {
        toast({
          title: "Invalid Split",
          description: "Custom amounts must equal the total subscription cost.",
          variant: "destructive",
        });
        return;
      }
      splitData = {
        method: "custom",
        amounts: customAmounts
      };
    } else {
      if (Math.abs(calculatePercentageTotal() - 100) > 0.01) {
        toast({
          title: "Invalid Split",
          description: "Percentages must add up to 100%.",
          variant: "destructive",
        });
        return;
      }
      splitData = {
        method: "percentage",
        percentages: percentages,
        amounts: Object.entries(percentages).reduce((acc: any, [userId, percent]: any) => {
          acc[userId] = (totalPlatformsPrice * percent) / 100;
          return acc;
        }, {})
      };
    }

    const purchaseData = {
      platformId: platform.name, // Use platform name to match OTT_SERVICES
      tribeId: selectedTribe.id,
      splitConfiguration: splitData,
      totalAmount: totalPlatformsPrice
    };

    purchaseSubscriptionMutation.mutate(purchaseData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl">
            <ShoppingCart className="w-6 h-6 text-blue-600" />
            Buy New Subscription
            <Badge variant="outline" className="ml-2">
              {step === "success" ? "Complete!" : `Step ${step === "platform" ? "1" : step === "tribe" ? "2" : step === "split" ? "3" : "4"} of 4`}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Step 1: Select Platforms */}
          {step === "platform" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Choose Streaming Platforms</h3>
                <div className="text-sm text-gray-600">
                  Selected: {selectedPlatforms.length} • Total: {formatCurrency(totalPlatformsPrice)}/month
                </div>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {ottServices.map((service: any) => {
                  const isSelected = selectedPlatforms.find(p => p.name === service.name);
                  return (
                    <Card 
                      key={service.name}
                      className={`cursor-pointer transition-all hover:shadow-lg ${
                        isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                      }`}
                      onClick={() => togglePlatformSelection(service)}
                    >
                      <CardContent className="p-4 text-center">
                        <div 
                          className="w-12 h-12 rounded-lg mx-auto mb-3 flex items-center justify-center"
                          style={{ backgroundColor: service.color }}
                        >
                          <i className={`${service.iconClass} text-white text-xl`}></i>
                        </div>
                        <h4 className="font-semibold">{service.name}</h4>
                        <div className="flex items-center justify-center gap-2 mb-2">
                          <span className="font-bold text-lg">₹{service.monthlyPrice}</span>
                          <span className="text-sm text-gray-500">/month</span>
                        </div>
                        <Badge variant={isSelected ? "default" : "outline"} className="text-xs">
                          {isSelected ? "Selected" : "Select"}
                        </Badge>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              <div className="flex justify-end">
                <Button 
                  onClick={() => setStep("tribe")}
                  disabled={selectedPlatforms.length === 0}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Select Tribe */}
          {step === "tribe" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Choose Your Tribe</h3>
                <div className="text-sm text-gray-600">
                  Share with family & friends
                </div>
              </div>
              <div className="grid gap-4">
                {Array.isArray(tribes) && tribes
                  .filter((tribe, index, self) => 
                    index === self.findIndex((t) => t.id === tribe.id)
                  )
                  .map((tribe: any) => (
                  <Card 
                    key={tribe.id}
                    className={`cursor-pointer transition-all hover:shadow-lg ${
                      selectedTribe?.id === tribe.id ? 'ring-2 ring-blue-500 bg-blue-50' : ''
                    }`}
                    onClick={() => setSelectedTribe(tribe)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                            <Users className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <h4 className="font-semibold">{tribe.name}</h4>
                            <p className="text-sm text-gray-600">
                              {tribe.members?.length || 0} members
                            </p>
                          </div>
                        </div>
                        <Badge variant={selectedTribe?.id === tribe.id ? "default" : "outline"}>
                          {selectedTribe?.id === tribe.id ? "Selected" : "Select"}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("platform")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button 
                  onClick={() => setStep("split")}
                  disabled={!selectedTribe}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Split Configuration */}
          {step === "split" && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Split the Cost</h3>
                <div className="text-sm text-gray-600">
                  Total: {formatCurrency(totalPlatformsPrice)}/month
                </div>
              </div>

              {/* Split Method Selection */}
              <div className="grid grid-cols-3 gap-4">
                <Button
                  variant={splitMethod === "equal" ? "default" : "outline"}
                  onClick={() => setSplitMethod("equal")}
                  className="h-16 flex-col"
                >
                  <Users className="w-5 h-5 mb-1" />
                  Equal Split
                </Button>
                <Button
                  variant={splitMethod === "custom" ? "default" : "outline"}
                  onClick={() => setSplitMethod("custom")}
                  className="h-16 flex-col"
                >
                  <Settings className="w-5 h-5 mb-1" />
                  Custom Amount
                </Button>
                <Button
                  variant={splitMethod === "percentage" ? "default" : "outline"}
                  onClick={() => setSplitMethod("percentage")}
                  className="h-16 flex-col"
                >
                  <Percent className="w-5 h-5 mb-1" />
                  Percentage
                </Button>
              </div>

              {/* Split Details */}
              <div className="space-y-3">
                {tribeMembers.map((member: any) => (
                  <div key={member.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={member.user?.profileImageUrl} />
                        <AvatarFallback>
                          {member.user?.firstName?.[0] || 'U'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">
                        {member.user?.firstName || 'Member'} {member.user?.lastName || ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {splitMethod === "equal" && (
                        <span className="font-semibold">{formatCurrency(equalSplit)}</span>
                      )}
                      {splitMethod === "custom" && (
                        <Input
                          type="number"
                          placeholder="0.00"
                          className="w-20 text-right"
                          value={customAmounts[member.userId] || ''}
                          onChange={(e) => setCustomAmounts({
                            ...customAmounts,
                            [member.userId]: parseFloat(e.target.value) || 0
                          })}
                        />
                      )}
                      {splitMethod === "percentage" && (
                        <div className="flex items-center gap-1">
                          <Input
                            type="number"
                            placeholder="0"
                            className="w-16 text-right"
                            value={percentages[member.userId] || ''}
                            onChange={(e) => setPercentages({
                              ...percentages,
                              [member.userId]: parseFloat(e.target.value) || 0
                            })}
                          />
                          <span>%</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Split Summary */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Total Amount:</span>
                  <span className="font-bold text-lg">{formatCurrency(totalPlatformsPrice)}/month</span>
                </div>
                {splitMethod === "custom" && (
                  <div className="flex justify-between items-center mt-2">
                    <span>Custom Total:</span>
                    <span className={calculateCustomTotal() === totalPlatformsPrice ? "text-green-600" : "text-red-600"}>
                      {formatCurrency(calculateCustomTotal())}
                    </span>
                  </div>
                )}
                {splitMethod === "percentage" && (
                  <div className="flex justify-between items-center mt-2">
                    <span>Percentage Total:</span>
                    <span className={calculatePercentageTotal() === 100 ? "text-green-600" : "text-red-600"}>
                      {calculatePercentageTotal().toFixed(1)}%
                    </span>
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("tribe")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button 
                  onClick={() => setStep("purchase")}
                  className="bg-blue-600 hover:bg-blue-700"
                >
                  Continue <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Purchase Confirmation */}
          {step === "purchase" && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-lg font-semibold mb-2">Purchase Summary</h3>
                <p className="text-gray-600">Review your subscription details</p>
              </div>

              {/* Purchase Summary */}
              <div className="bg-gradient-to-br from-blue-50 to-purple-50 p-6 rounded-lg">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Selected Platforms:</span>
                    <div className="flex gap-2">
                      {selectedPlatforms.map((platform) => (
                        <Badge key={platform.name} variant="secondary">
                          {platform.name}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Tribe:</span>
                    <span>{selectedTribe?.name}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Split Method:</span>
                    <span className="capitalize">{splitMethod} Split</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center text-lg">
                    <span className="font-bold">Total Cost:</span>
                    <span className="font-bold text-blue-600">{formatCurrency(totalPlatformsPrice)}/month</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="font-semibold">Your Share:</span>
                    <span className="font-semibold text-green-600">{formatCurrency(equalSplit)}/month</span>
                  </div>
                  <div className="bg-green-50 p-3 rounded-lg">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm font-medium text-green-700">
                        You save {formatCurrency(totalPlatformsPrice - equalSplit)}/month ({Math.round(((totalPlatformsPrice - equalSplit) / totalPlatformsPrice) * 100)}%)
                      </span>
                    </div>
                    <div className="text-xs text-green-600 mt-1">
                      Annual savings: {formatCurrency((totalPlatformsPrice - equalSplit) * 12)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Purchase Actions */}
              <div className="space-y-3">
                <Button 
                  onClick={handlePurchase}
                  disabled={purchaseSubscriptionMutation.isPending}
                  className="w-full bg-green-600 hover:bg-green-700 text-white h-12 text-lg"
                >
                  <CreditCard className="w-5 h-5 mr-2" />
                  {purchaseSubscriptionMutation.isPending ? "Processing..." : `Purchase Subscription - ${formatCurrency(totalPlatformsPrice)}/month`}
                </Button>
                
                <p className="text-xs text-gray-500 text-center">
                  By purchasing, you agree to the platform's terms and conditions. 
                  Your subscription will be activated immediately and shared with your tribe members.
                </p>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setStep("split")}>
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back
                </Button>
                <Button 
                  className="bg-green-600 hover:bg-green-700"
                  onClick={handlePurchase}
                  disabled={isProcessing}
                >
                  {isProcessing ? (
                    <>
                      <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                      Processing...
                    </>
                  ) : (
                    <>Complete Purchase {formatCurrency(equalSplit)}</>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* Step 5: Success with Credentials */}
          {step === "success" && (
            <div className="space-y-6 text-center">
              <div className="space-y-4">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <Check className="w-10 h-10 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-green-600">Subscription Activated!</h3>
                <p className="text-gray-600">
                  Your {selectedPlatforms.map(p => p.name).join(" & ")} subscription has been purchased and shared with {selectedTribe?.name}
                </p>
              </div>

              {/* Credentials Display */}
              <div className="bg-gradient-to-br from-green-50 to-blue-50 p-6 rounded-lg text-left">
                <h4 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Zap className="w-5 h-5 text-green-600" />
                  Login Credentials
                </h4>
                {(purchasedCredentials.length > 0 ? purchasedCredentials : selectedPlatforms).map((item, index) => {
                  const platform = purchasedCredentials.length > 0 ? item.ottService : item;
                  const credentials = purchasedCredentials.length > 0 ? item : null;
                  
                  return (
                    <div key={platform.name || platform.id} className="space-y-3 mb-4 last:mb-0">
                      <div className="flex items-center gap-3 mb-3">
                        <div 
                          className="w-10 h-10 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: platform.color }}
                        >
                          <i className="fas fa-play text-white"></i>
                        </div>
                        <span className="font-semibold text-lg">{platform.name}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pl-13">
                        <div>
                          <Label className="text-sm font-medium text-gray-600">Email</Label>
                          <div className="mt-1 p-3 bg-white border rounded-lg font-mono text-sm">
                            {credentials?.email || `${platform.name.toLowerCase()}_${Date.now()}@sttribe.com`}
                          </div>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-gray-600">Password</Label>
                          <div className="mt-1 p-3 bg-white border rounded-lg font-mono text-sm">
                            {credentials?.password || `secure_${Math.random().toString(36).slice(2)}`}
                          </div>
                        </div>
                      </div>
                      <div className="pl-13">
                        <Label className="text-sm font-medium text-gray-600">Login URL</Label>
                        <div className="mt-1 p-3 bg-white border rounded-lg text-sm text-blue-600">
                          {credentials?.loginUrl || `https://${platform.name.toLowerCase().replace(/\s+/g, '')}.com/login`}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Payment Summary */}
              <div className="bg-blue-50 p-4 rounded-lg">
                <h4 className="font-semibold mb-3">Payment Summary</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Split Method:</span>
                    <span className="capitalize">{splitMethod}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Monthly Cost:</span>
                    <span className="font-semibold">${totalPlatformsPrice.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Your Share:</span>
                    <span className="font-semibold text-green-600">${equalSplit.toFixed(2)}/month</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <Button 
                  onClick={() => {
                    onOpenChange(false);
                    resetDialog();
                  }}
                  className="bg-green-600 hover:bg-green-700"
                >
                  Done
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
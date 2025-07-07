import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { toast } from "../hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest } from "../lib/queryClient";
import { Check, Star, Users, Download, Tv, Smartphone, Monitor, ShoppingCart, Plus, Minus, X, CreditCard } from "lucide-react";

interface MultiPlatformPurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: "buy" | "share";
  children?: React.ReactNode;
  onProceedToPayment?: (platforms: any[]) => void;
}

export function MultiPlatformPurchaseDialog({ 
  open, 
  onOpenChange, 
  mode = "buy", 
  children, 
  onProceedToPayment 
}: MultiPlatformPurchaseDialogProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPlans, setSelectedPlans] = useState<any[]>([]);
  const [selectedTribe, setSelectedTribe] = useState("");
  const [notes, setNotes] = useState("");
  const [splitMethod, setSplitMethod] = useState("equal");
  const [currentUserPercentage, setCurrentUserPercentage] = useState(25);

  const { data: tribes = [] } = useQuery({
    queryKey: ["/api/tribes"],
  });

  const { data: ottServices = [] } = useQuery({
    queryKey: ["/api/ott-services"],
  });

  const ottServicesArray = Array.isArray(ottServices) ? ottServices : [];

  const resetState = () => {
    setCurrentStep(1);
    setSelectedPlans([]);
    setSelectedTribe("");
    setNotes("");
    setSplitMethod("equal");
    setCurrentUserPercentage(25);
  };

  const addPlatform = (platform: any, plan: any) => {
    const isAlreadySelected = selectedPlans.some(p => p.platformName === platform.name);
    
    if (isAlreadySelected) {
      setSelectedPlans(prev => prev.filter(p => p.platformName !== platform.name));
      toast({
        title: "Platform Removed",
        description: `${platform.name} removed from selection.`,
      });
    } else {
      setSelectedPlans(prev => [...prev, {
        platformName: platform.name,
        plan: plan,
        email: "",
        password: "",
        platformColor: platform.color,
        platformIcon: platform.iconClass
      }]);
      
      toast({
        title: "Platform Added",
        description: `${platform.name} (${plan.name}) added to selection.`,
      });
    }
  };

  const removePlatform = (platformName: string) => {
    setSelectedPlans(prev => prev.filter(p => p.platformName !== platformName));
  };

  const calculateTotalAmount = () => {
    return selectedPlans.reduce((total, plan) => {
      const price = parseFloat(plan.plan.price || '0');
      return total + (isNaN(price) ? 0 : price);
    }, 0);
  };

  const calculateTotalWithPlatformFee = () => {
    const baseAmount = calculateTotalAmount();
    const platformFee = baseAmount * 0.09; // 9% platform fee
    return baseAmount + platformFee;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && selectedPlans.length === 0) {
      toast({
        title: "Select Platforms",
        description: "Please select at least one platform to continue.",
        variant: "destructive",
      });
      return;
    }
    
    if (currentStep === 2 && !selectedTribe) {
      toast({
        title: "Select Tribe",
        description: "Please select a tribe to continue.",
        variant: "destructive",
      });
      return;
    }
    
    setCurrentStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => prev - 1);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild onClick={resetState}>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShoppingCart className="w-6 h-6" />
            {mode === "buy" ? "Purchase Multiple Subscriptions" : "Share Multiple Subscriptions"}
          </DialogTitle>
          <DialogDescription>
            {mode === "buy" 
              ? "Purchase multiple OTT subscriptions and split costs with your tribe"
              : "Add multiple subscriptions to share with your tribe members"
            }
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Step Progress */}
          <div className="flex items-center space-x-4">
            {[1, 2, 3].map((step, index, array) => (
              <div key={step} className="flex items-center">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  currentStep >= step
                    ? "bg-blue-600 text-white"
                    : "bg-gray-200 text-gray-600"
                }`}>
                  {step}
                </div>
                {index < array.length - 1 && (
                  <div className={`w-12 h-1 ${
                    currentStep > step ? "bg-blue-600" : "bg-gray-200"
                  }`} />
                )}
              </div>
            ))}
          </div>
          
          {/* Step Labels */}
          <div className="text-sm text-gray-600 text-center">
            {currentStep === 1 && "Select OTT Platforms"}
            {currentStep === 2 && "Choose Tribe & Split Method"}
            {currentStep === 3 && "Review & Complete"}
          </div>

          {/* Step Content */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Select OTT Platforms</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-[60vh] overflow-y-auto">
                {ottServicesArray.map((platform: any) => {
                  const isSelected = selectedPlans.some(p => p.platformName === platform.name);
                  return (
                    <Card key={platform.id} className={`cursor-pointer transition-all ${
                      isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                    }`}>
                      <CardHeader className="pb-2">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center text-white text-lg"
                            style={{ backgroundColor: platform.color }}
                          >
                            <i className={platform.iconClass}></i>
                          </div>
                          <div className="flex-1">
                            <CardTitle className="text-base">{platform.name}</CardTitle>
                            <div className="text-lg font-bold text-blue-600">₹{platform.monthlyPrice}</div>
                          </div>
                          {isSelected && (
                            <Check className="w-5 h-5 text-green-600" />
                          )}
                        </div>
                      </CardHeader>
                      <CardContent className="pt-0">
                        <Button 
                          size="sm" 
                          className="w-full"
                          variant={isSelected ? "secondary" : "default"}
                          onClick={() => addPlatform(platform, { 
                            name: "Standard", 
                            price: platform.monthlyPrice 
                          })}
                        >
                          {isSelected ? (
                            <>
                              <X className="w-4 h-4 mr-2" />
                              Remove
                            </>
                          ) : (
                            <>
                              <Plus className="w-4 h-4 mr-2" />
                              Add to Selection
                            </>
                          )}
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>

              {selectedPlans.length > 0 && (
                <Card>
                  <CardHeader>
                    <CardTitle>Selected Platforms ({selectedPlans.length})</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {selectedPlans.map((plan, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div 
                              className="w-8 h-8 rounded flex items-center justify-center text-white text-sm"
                              style={{ backgroundColor: plan.platformColor }}
                            >
                              <i className={plan.platformIcon}></i>
                            </div>
                            <span className="font-medium">{plan.platformName}</span>
                            <span className="text-blue-600 font-bold">₹{plan.plan.price}</span>
                          </div>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => removePlatform(plan.platformName)}
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <div className="flex justify-between items-center">
                        <span className="font-medium">Total Amount:</span>
                        <span className="text-lg font-bold">₹{calculateTotalWithPlatformFee().toFixed(2)}</span>
                      </div>
                      <div className="text-sm text-gray-600">
                        (Includes 9% platform fee)
                      </div>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Choose Tribe & Split Method</h3>
              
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
                          selectedTribe === tribe.id ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                        }`}
                        onClick={() => setSelectedTribe(tribe.id)}
                      >
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="font-medium">{tribe.name}</div>
                            <div className="text-sm text-gray-600">{tribe.members?.length || 0} members</div>
                          </div>
                          <div className="text-sm text-gray-500">
                            Split: ₹{Math.round(calculateTotalWithPlatformFee() / (tribe.members?.length || 1))} per person
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">Review & Complete</h3>
              
              <Card>
                <CardHeader>
                  <CardTitle>Order Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {selectedPlans.map((plan, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span>{plan.platformName}</span>
                        <span>₹{plan.plan.price}</span>
                      </div>
                    ))}
                    <Separator />
                    <div className="flex justify-between items-center font-medium">
                      <span>Total (with 9% fee):</span>
                      <span>₹{calculateTotalWithPlatformFee().toFixed(2)}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Navigation Buttons */}
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={handlePrevStep}
              disabled={currentStep === 1}
            >
              Previous
            </Button>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              
              {currentStep < 3 ? (
                <Button onClick={handleNextStep}>
                  Next
                </Button>
              ) : (
                <Button 
                  onClick={() => {
                    if (onProceedToPayment) {
                      onProceedToPayment(selectedPlans);
                    }
                    onOpenChange(false);
                  }}
                >
                  Proceed to Payment
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
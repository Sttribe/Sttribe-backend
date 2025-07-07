import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Badge } from "./ui/badge";
import { Checkbox } from "./ui/checkbox";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { ScrollArea } from "./ui/scroll-area";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { Loader2, Play, Plus, CreditCard, Users, Check, Star, Crown, Zap } from "lucide-react";
import { CredentialCollectionDialog } from "./credential-collection-dialog";

interface PlatformPlan {
  id: string;
  name: string;
  duration: string;
  price: number;
  originalPrice?: number;
  features: string[];
  isPopular?: boolean;
  discount?: number;
  provider: 'razorpay' | 'stripe' | 'paysprint';
}

interface Platform {
  id: string;
  name: string;
  color: string;
  iconClass: string;
  monthlyPrice: string;
  plans: PlatformPlan[];
  description?: string;
  category?: string;
}

interface EnhancedMultiPlatformDialogProps {
  tribeId: string;
  tribeName: string;
  children: React.ReactNode;
}

export function EnhancedMultiPlatformDialog({ tribeId, tribeName, children }: EnhancedMultiPlatformDialogProps) {
  const [open, setOpen] = useState(false);
  const [selectedPlans, setSelectedPlans] = useState<{[platformId: string]: PlatformPlan}>({});
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'stripe'>('razorpay');
  const [processing, setProcessing] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const { toast } = useToast();

  const { data: platforms, isLoading } = useQuery({
    queryKey: ["/api/ott-services"],
    enabled: open,
  });

  const { data: tribe } = useQuery({
    queryKey: ["/api/tribes", tribeId],
    enabled: open,
  });

  // Enhanced platform data with multiple plans
  const enhancedPlatforms: Platform[] = (platforms || []).map((platform: any) => ({
    id: platform.id,
    name: platform.name,
    color: platform.color || '#6366f1',
    iconClass: platform.iconClass || 'play',
    monthlyPrice: platform.monthlyPrice,
    description: platform.description || `Stream unlimited content on ${platform.name}`,
    category: platform.category || 'Entertainment',
    plans: [
      {
        id: `${platform.id}-basic`,
        name: 'Basic Plan',
        duration: '1 Month',
        price: parseFloat(platform.monthlyPrice) || 299,
        features: ['HD Quality', 'Mobile & Desktop', '1 Screen'],
        provider: 'razorpay'
      },
      {
        id: `${platform.id}-standard`,
        name: 'Standard Plan',
        duration: '3 Months',
        price: Math.round((parseFloat(platform.monthlyPrice) || 299) * 2.5),
        originalPrice: Math.round((parseFloat(platform.monthlyPrice) || 299) * 3),
        features: ['Full HD', 'All Devices', '2 Screens', 'Download'],
        isPopular: true,
        discount: 17,
        provider: 'razorpay'
      },
      {
        id: `${platform.id}-premium`,
        name: 'Premium Plan',
        duration: '6 Months',
        price: Math.round((parseFloat(platform.monthlyPrice) || 299) * 4.5),
        originalPrice: Math.round((parseFloat(platform.monthlyPrice) || 299) * 6),
        features: ['4K Ultra HD', 'All Devices', '4 Screens', 'Download', 'Dolby Atmos'],
        discount: 25,
        provider: 'razorpay'
      },
      {
        id: `${platform.id}-yearly`,
        name: 'Annual Plan',
        duration: '12 Months',
        price: Math.round((parseFloat(platform.monthlyPrice) || 299) * 8),
        originalPrice: Math.round((parseFloat(platform.monthlyPrice) || 299) * 12),
        features: ['4K Ultra HD', 'All Devices', '6 Screens', 'Download', 'Dolby Atmos', 'Early Access'],
        discount: 33,
        provider: 'razorpay'
      }
    ]
  })) || [];

  const categories = [...new Set(enhancedPlatforms.map(p => p.category).filter(Boolean))];

  const filteredPlatforms = enhancedPlatforms.filter(platform => {
    const matchesSearch = platform.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !categoryFilter || platform.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const totalAmount = Object.values(selectedPlans).reduce((sum, plan) => sum + plan.price, 0);
  const memberCount = (tribe as any)?.members?.length || 1;
  const splitAmount = Math.round(totalAmount / memberCount);

  const handlePlanSelect = (platformId: string, plan: PlatformPlan) => {
    setSelectedPlans(prev => {
      const newSelection = { ...prev };
      if (newSelection[platformId]?.id === plan.id) {
        delete newSelection[platformId];
      } else {
        newSelection[platformId] = plan;
      }
      return newSelection;
    });
  };

  const purchaseMutation = useMutation({
    mutationFn: async (purchaseData: any) => {
      setProcessing(true);
      return apiRequest("POST", "/api/purchase-enhanced", purchaseData);
    },
    onSuccess: () => {
      setProcessing(false);
      setOpen(false);
      setSelectedPlans({});
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      toast({
        title: "Subscriptions activated!",
        description: `Successfully activated ${Object.keys(selectedPlans).length} subscription(s) for ${tribeName}`,
      });
    },
    onError: (error: any) => {
      setProcessing(false);
      toast({
        title: "Purchase failed",
        description: error.message || "Please try again",
        variant: "destructive",
      });
    },
  });

  const handlePurchase = () => {
    if (Object.keys(selectedPlans).length === 0) {
      toast({
        title: "No plans selected",
        description: "Please select at least one plan to continue",
        variant: "destructive",
      });
      return;
    }

    const selectedPlatforms = Object.entries(selectedPlans).map(([platformId, plan]) => {
      const platform = enhancedPlatforms.find(p => p.id === platformId);
      return {
        platformId,
        platformName: platform?.name,
        planId: plan.id,
        planName: plan.name,
        duration: plan.duration,
        price: plan.price,
        provider: plan.provider
      };
    });

    purchaseMutation.mutate({
      tribeId,
      selectedPlatforms,
      paymentMethod,
      totalAmount,
      splitAmount
    });
  };

  const PlanCard = ({ platform, plan }: { platform: Platform, plan: PlatformPlan }) => {
    const isSelected = selectedPlans[platform.id]?.id === plan.id;
    
    return (
      <Card 
        className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
          isSelected ? 'ring-2 ring-blue-500 bg-blue-50' : ''
        } ${plan.isPopular ? 'ring-1 ring-orange-300' : ''}`}
        onClick={() => handlePlanSelect(platform.id, plan)}
      >
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Checkbox 
                checked={isSelected}
                onChange={() => {}}
                className="pointer-events-none"
              />
              <CardTitle className="text-sm">{plan.name}</CardTitle>
            </div>
            {plan.isPopular && (
              <Badge variant="secondary" className="bg-orange-100 text-orange-700">
                <Star size={10} className="mr-1" />
                Popular
              </Badge>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-bold text-green-600">₹{plan.price}</span>
            {plan.originalPrice && (
              <>
                <span className="text-sm text-gray-500 line-through">₹{plan.originalPrice}</span>
                <Badge variant="destructive" className="text-xs">
                  {plan.discount}% OFF
                </Badge>
              </>
            )}
          </div>
          <p className="text-xs text-gray-600">{plan.duration}</p>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="space-y-1">
            {plan.features.map((feature, idx) => (
              <div key={idx} className="flex items-center gap-2 text-xs">
                <Check size={12} className="text-green-500" />
                <span>{feature}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Play className="text-blue-600" size={20} />
            Select OTT Subscriptions for {tribeName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Search and Filter */}
          <div className="flex gap-4 items-center">
            <Input
              placeholder="Search platforms..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1"
            />
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Platform Selection */}
          <ScrollArea className="h-96">
            {isLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="animate-spin mr-2" />
                Loading platforms...
              </div>
            ) : (
              <div className="space-y-6">
                {filteredPlatforms.map(platform => (
                  <div key={platform.id} className="space-y-3">
                    <div className="flex items-center gap-3">
                      <div 
                        className="w-8 h-8 rounded-full flex items-center justify-center text-white"
                        style={{ backgroundColor: platform.color }}
                      >
                        <Play size={16} />
                      </div>
                      <div>
                        <h3 className="font-semibold">{platform.name}</h3>
                        <p className="text-sm text-gray-600">{platform.description}</p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3 ml-11">
                      {platform.plans.map(plan => (
                        <PlanCard key={plan.id} platform={platform} plan={plan} />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>

          {/* Payment Summary */}
          {Object.keys(selectedPlans).length > 0 && (
            <div className="border-t pt-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-semibold">Selected Plans ({Object.keys(selectedPlans).length})</h4>
                  <div className="space-y-1">
                    {Object.entries(selectedPlans).map(([platformId, plan]) => {
                      const platform = enhancedPlatforms.find(p => p.id === platformId);
                      return (
                        <div key={platformId} className="text-sm text-gray-600">
                          {platform?.name} - {plan.name}: ₹{plan.price}
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Total Amount</div>
                  <div className="text-xl font-bold">₹{totalAmount}</div>
                  <div className="text-sm text-green-600">₹{splitAmount} per member</div>
                </div>
              </div>

              <div className="flex gap-4 items-center">
                <Label>Payment Method:</Label>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant={paymentMethod === 'razorpay' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPaymentMethod('razorpay')}
                  >
                    Razorpay (UPI/Card)
                  </Button>
                  <Button
                    type="button"
                    variant={paymentMethod === 'stripe' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPaymentMethod('stripe')}
                  >
                    Stripe (International)
                  </Button>
                </div>
              </div>

              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handlePurchase}
                  disabled={processing}
                  className="bg-green-600 hover:bg-green-700"
                >
                  {processing ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={16} />
                      Processing...
                    </>
                  ) : (
                    <>
                      <CreditCard className="mr-2" size={16} />
                      Pay ₹{totalAmount}
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
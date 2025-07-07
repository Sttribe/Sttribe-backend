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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Separator } from "./ui/separator";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { Check, Star, Users, Download, Tv, Smartphone, Monitor, UserPlus, Calculator } from "lucide-react";

// Same comprehensive OTT data as the buy dialog
const ottPlatformsWithPlans = [
  {
    id: "netflix-india",
    name: "Netflix India",
    iconClass: "fab fa-netflix",
    color: "#E50914",
    description: "Global entertainment with Indian and international content",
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
        id: "netflix-basic",
        name: "Basic",
        duration: "monthly", 
        price: 199,
        originalPrice: 199,
        features: ["TV, computer, mobile & tablet", "720p video quality", "1 screen", "Downloads on 1 device"],
        maxScreens: 1,
        videoQuality: "HD",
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
    plans: [
      {
        id: "hotstar-mobile-monthly",
        name: "Mobile",
        duration: "monthly",
        price: 149,
        originalPrice: 149,
        features: ["Mobile only", "HD video quality", "1 screen", "Downloads allowed", "Ad-supported"],
        maxScreens: 1,
        videoQuality: "HD",
        isPopular: false
      },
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
      },
      {
        id: "hotstar-super-yearly",
        name: "Super",
        duration: "yearly",
        price: 1499,
        originalPrice: 3588,
        features: ["All devices", "4K video quality", "2 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 2,
        videoQuality: "4K",
        isPopular: false
      }
    ]
  },
  {
    id: "prime-video",
    name: "Amazon Prime Video",
    iconClass: "fab fa-amazon",
    color: "#00A8E1",
    description: "Prime Video with Amazon Prime benefits",
    plans: [
      {
        id: "prime-lite",
        name: "Prime Lite",
        duration: "monthly",
        price: 179,
        originalPrice: 179,
        features: ["Mobile & tablet only", "HD video quality", "1 screen", "Limited downloads", "Ad-supported"],
        maxScreens: 1,
        videoQuality: "HD",
        isPopular: false
      },
      {
        id: "prime-monthly",
        name: "Prime",
        duration: "monthly",
        price: 299,
        originalPrice: 299,
        features: ["All devices", "4K video quality", "3 screens", "Downloads allowed", "Prime benefits"],
        maxScreens: 3,
        videoQuality: "4K",
        isPopular: true
      },
      {
        id: "prime-yearly",
        name: "Prime",
        duration: "yearly",
        price: 1499,
        originalPrice: 3588,
        features: ["All devices", "4K video quality", "3 screens", "Downloads allowed", "Prime benefits"],
        maxScreens: 3,
        videoQuality: "4K",
        isPopular: false
      }
    ]
  },
  {
    id: "jiocinema",
    name: "JioCinema",
    iconClass: "fas fa-film",
    color: "#8e44ad",
    description: "Jio's entertainment platform with live sports",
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
      },
      {
        id: "jio-quarterly",
        name: "Premium",
        duration: "quarterly",
        price: 89,
        originalPrice: 87,
        features: ["All devices", "4K video quality", "4 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 4,
        videoQuality: "4K",
        isPopular: false
      },
      {
        id: "jio-yearly",
        name: "Premium",
        duration: "yearly",
        price: 299,
        originalPrice: 348,
        features: ["All devices", "4K video quality", "4 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 4,
        videoQuality: "4K",
        isPopular: false
      }
    ]
  }
];

const addSubscriptionSchema = z.object({
  tribeId: z.string().min(1, "Please select a tribe"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  notes: z.string().optional(),
  maxMembers: z.number().min(1).max(10).default(2),
});

type AddSubscriptionForm = z.infer<typeof addSubscriptionSchema>;

interface EnhancedAddSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EnhancedAddSubscriptionDialog({ open, onOpenChange }: EnhancedAddSubscriptionDialogProps) {
  const [step, setStep] = useState(1);
  const [selectedPlatform, setSelectedPlatform] = useState<typeof ottPlatformsWithPlans[0] | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<typeof ottPlatformsWithPlans[0]['plans'][0] | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: tribes } = useQuery({
    queryKey: ["/api/tribes"],
  });

  const form = useForm<AddSubscriptionForm>({
    resolver: zodResolver(addSubscriptionSchema),
    defaultValues: {
      email: "",
      password: "",
      notes: "",
      maxMembers: 2,
    },
  });

  const addSubscriptionMutation = useMutation({
    mutationFn: async (data: AddSubscriptionForm) => {
      if (!selectedPlatform || !selectedPlan) {
        throw new Error("Please select a platform and plan");
      }
      
      return await apiRequest("POST", "/api/add-subscription", {
        ...data,
        platformName: selectedPlatform.name,
        planName: selectedPlan.name,
        planPrice: selectedPlan.price,
        planDuration: selectedPlan.duration,
        planFeatures: selectedPlan.features,
        maxScreens: selectedPlan.maxScreens,
      });
    },
    onSuccess: () => {
      toast({
        title: "Subscription Added!",
        description: "Your tribe subscription has been successfully created.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      onOpenChange(false);
      setStep(1);
      setSelectedPlatform(null);
      setSelectedPlan(null);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Failed to Add Subscription",
        description: error instanceof Error ? error.message : "Failed to add subscription",
        variant: "destructive",
      });
    },
  });

  const getDurationLabel = (duration: string) => {
    switch (duration) {
      case "monthly": return "Monthly";
      case "quarterly": return "Quarterly";
      case "yearly": return "Yearly";
      case "6months": return "6 Months";
      default: return duration;
    }
  };

  const getSavingsPercentage = (price: number, originalPrice: number) => {
    if (price >= originalPrice) return null;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  const calculateCostPerMember = (totalCost: number, members: number) => {
    return Math.round(totalCost / members);
  };

  const maxMembers = form.watch("maxMembers");
  const costPerMember = selectedPlan ? calculateCostPerMember(selectedPlan.price, maxMembers) : 0;

  const onSubmit = (data: AddSubscriptionForm) => {
    addSubscriptionMutation.mutate(data);
  };

  const handlePlatformSelect = (platform: typeof ottPlatformsWithPlans[0]) => {
    setSelectedPlatform(platform);
    setSelectedPlan(null);
    setStep(2);
  };

  const handlePlanSelect = (plan: typeof ottPlatformsWithPlans[0]['plans'][0]) => {
    setSelectedPlan(plan);
    // Set max members based on plan's max screens
    form.setValue("maxMembers", Math.min(plan.maxScreens, 2));
    setStep(3);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 && "Share Existing Subscription"}
            {step === 2 && `Select ${selectedPlatform?.name} Plan`}
            {step === 3 && "Complete Subscription Sharing"}
          </DialogTitle>
        </DialogHeader>

        {step === 1 && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ottPlatformsWithPlans.map((platform) => (
              <Card 
                key={platform.id} 
                className="cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-primary"
                onClick={() => handlePlatformSelect(platform)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg flex items-center justify-center" style={{ backgroundColor: platform.color }}>
                      <i className={`${platform.iconClass} text-white text-xl`} />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{platform.name}</CardTitle>
                      <CardDescription className="text-sm">{platform.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardFooter className="pt-0">
                  <div className="flex items-center justify-between w-full">
                    <div className="text-sm text-muted-foreground">
                      {platform.plans.length} plan{platform.plans.length > 1 ? 's' : ''} available
                    </div>
                    <div className="text-sm font-medium">
                      From ₹{Math.min(...platform.plans.map(p => p.price))}/month
                    </div>
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        )}

        {step === 2 && selectedPlatform && (
          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: selectedPlatform.color }}>
                <i className={`${selectedPlatform.iconClass} text-white text-lg`} />
              </div>
              <div>
                <h3 className="font-semibold">{selectedPlatform.name}</h3>
                <p className="text-sm text-muted-foreground">{selectedPlatform.description}</p>
              </div>
              <Button variant="outline" size="sm" onClick={() => setStep(1)} className="ml-auto">
                Change Platform
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedPlatform.plans.map((plan) => {
                const savings = getSavingsPercentage(plan.price, plan.originalPrice);
                const costPerPersonEstimate = calculateCostPerMember(plan.price, plan.maxScreens);
                
                return (
                  <Card 
                    key={plan.id}
                    className={`cursor-pointer transition-all ${plan.isPopular ? 'border-primary ring-2 ring-primary/20' : 'hover:shadow-md'}`}
                    onClick={() => handlePlanSelect(plan)}
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="text-lg">{plan.name}</CardTitle>
                          <CardDescription>{getDurationLabel(plan.duration)}</CardDescription>
                        </div>
                        {plan.isPopular && (
                          <Badge className="bg-primary">
                            <Star className="w-3 h-3 mr-1" />
                            Popular
                          </Badge>
                        )}
                      </div>
                      <div className="space-y-1">
                        <div className="text-2xl font-bold">₹{plan.price}</div>
                        {savings && (
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground line-through">₹{plan.originalPrice}</span>
                            <Badge variant="secondary">{savings}% off</Badge>
                          </div>
                        )}
                        <div className="text-sm text-green-600 font-medium">
                          ~₹{costPerPersonEstimate}/person ({plan.maxScreens} members max)
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center gap-2 text-sm">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span>{plan.maxScreens} screen{plan.maxScreens > 1 ? 's' : ''}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                          <Monitor className="w-4 h-4 text-muted-foreground" />
                          <span>{plan.videoQuality} quality</span>
                        </div>
                        <Separator />
                        <div className="space-y-2">
                          {plan.features.slice(0, 3).map((feature, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              <Check className="w-4 h-4 text-green-500" />
                              <span>{feature}</span>
                            </div>
                          ))}
                          {plan.features.length > 3 && (
                            <div className="text-xs text-muted-foreground">
                              +{plan.features.length - 3} more features
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        )}

        {step === 3 && selectedPlatform && selectedPlan && (
          <div className="space-y-6">
            <div className="p-4 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: selectedPlatform.color }}>
                    <i className={`${selectedPlatform.iconClass} text-white text-lg`} />
                  </div>
                  <div>
                    <h3 className="font-semibold">{selectedPlatform.name} - {selectedPlan.name}</h3>
                    <p className="text-sm text-muted-foreground">{getDurationLabel(selectedPlan.duration)} Plan</p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold">₹{selectedPlan.price}</div>
                  <div className="text-sm text-green-600">₹{costPerMember}/person</div>
                  <Button variant="outline" size="sm" onClick={() => setStep(2)}>
                    Change Plan
                  </Button>
                </div>
              </div>
            </div>

            <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg border border-green-200 dark:border-green-800">
              <div className="flex items-center gap-2 mb-2">
                <Calculator className="w-4 h-4 text-green-600" />
                <span className="font-medium text-green-800 dark:text-green-200">Cost Breakdown</span>
              </div>
              <div className="text-sm text-green-700 dark:text-green-300">
                Total: ₹{selectedPlan.price} ÷ {maxMembers} members = ₹{costPerMember} per person
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="tribeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Tribe</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose a tribe to add this subscription to" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {tribes && Array.isArray(tribes) && tribes.map((tribe: any) => (
                            <SelectItem key={tribe.id} value={tribe.id}>
                              {tribe.name} ({tribe._count?.members || 0} members)
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="maxMembers"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Maximum Members (up to {selectedPlan.maxScreens} screens)</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          min={1} 
                          max={selectedPlan.maxScreens}
                          {...field}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 1)}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Email</FormLabel>
                      <FormControl>
                        <Input placeholder="subscription.email@example.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Password</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="Password for the subscription" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any sharing rules or additional information..." 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setStep(2)}>
                    Back to Plans
                  </Button>
                  <Button type="submit" disabled={addSubscriptionMutation.isPending}>
                    {addSubscriptionMutation.isPending ? "Sharing..." : `Share Subscription (₹${costPerMember}/person)`}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
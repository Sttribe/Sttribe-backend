import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";

// OTT platforms data (same as multi-platform purchase dialog)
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
        features: ["480p", "Mobile & Tablet", "1 Screen"],
        devices: ["smartphone", "tablet"]
      },
      {
        id: "netflix-basic",
        name: "Basic",
        duration: "monthly", 
        price: 199,
        features: ["720p", "Phone, Tablet, Computer, TV", "1 Screen"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "netflix-standard",
        name: "Standard",
        duration: "monthly",
        price: 499,
        features: ["1080p", "Phone, Tablet, Computer, TV", "2 Screens"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      },
      {
        id: "netflix-premium",
        name: "Premium", 
        duration: "monthly",
        price: 649,
        features: ["4K+HDR", "Phone, Tablet, Computer, TV", "4 Screens"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      }
    ]
  },
  {
    id: "disney-hotstar",
    name: "Disney+ Hotstar",
    iconClass: "fas fa-star",
    color: "#1f39b7",
    description: "Disney, Marvel, Star Wars, Cricket & more",
    category: "entertainment",
    plans: [
      {
        id: "hotstar-mobile",
        name: "Mobile",
        duration: "yearly",
        price: 499,
        features: ["720p", "Mobile & Tablet", "1 Screen", "Live Sports", "Disney+ Content"],
        devices: ["smartphone", "tablet"]
      },
      {
        id: "hotstar-super",
        name: "Super",
        duration: "yearly",
        price: 899,
        features: ["1080p", "All Devices", "2 Screens", "Live Sports", "Disney+ Content", "Ad-free Movies"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      },
      {
        id: "hotstar-premium",
        name: "Premium",
        duration: "yearly",
        price: 1499,
        features: ["4K", "All Devices", "4 Screens", "Live Sports", "Disney+ Content", "Latest Movies"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      }
    ]
  },
  {
    id: "amazon-prime",
    name: "Amazon Prime Video",
    iconClass: "fab fa-amazon",
    color: "#00A8E1",
    description: "Prime Video with exclusive originals and movies",
    category: "entertainment",
    plans: [
      {
        id: "prime-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 179,
        features: ["1080p", "All Devices", "Multiple Screens", "Prime Delivery", "Prime Music"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "prime-yearly",
        name: "Annual",
        duration: "yearly",
        price: 1499,
        features: ["4K", "All Devices", "Multiple Screens", "Prime Delivery", "Prime Music"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "sony-liv",
    name: "SonyLIV",
    iconClass: "fas fa-tv",
    color: "#4338CA",
    description: "Sony content, sports, and live TV",
    category: "entertainment",
    plans: [
      {
        id: "sonyliv-mobile",
        name: "Mobile",
        duration: "monthly",
        price: 99,
        features: ["720p", "Mobile Only", "1 Screen", "Live TV", "Sports"],
        devices: ["smartphone"]
      },
      {
        id: "sonyliv-premium-yearly",
        name: "Premium Annual",
        duration: "yearly",
        price: 999,
        features: ["1080p", "All Devices", "2 Screens", "Live TV", "Sports", "Premium Content"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "zee5",
    name: "ZEE5",
    iconClass: "fas fa-film",
    color: "#663399",
    description: "Zee content in multiple Indian languages",
    category: "regional",
    plans: [
      {
        id: "zee5-mobile",
        name: "Mobile",
        duration: "monthly",
        price: 99,
        features: ["720p", "Mobile & Tablet", "1 Screen", "Regional Content"],
        devices: ["smartphone", "tablet"]
      },
      {
        id: "zee5-premium-yearly",
        name: "Premium Annual",
        duration: "yearly",
        price: 999,
        features: ["1080p", "All Devices", "5 Screens", "Regional Content", "Live TV"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "voot",
    name: "Voot Select",
    iconClass: "fas fa-video",
    color: "#FF6B00",
    description: "Colors TV content and Viacom shows",
    category: "entertainment",
    plans: [
      {
        id: "voot-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 99,
        features: ["1080p", "All Devices", "2 Screens", "Ad-free", "Colors Content"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "voot-yearly",
        name: "Annual",
        duration: "yearly",
        price: 499,
        features: ["1080p", "All Devices", "2 Screens", "Ad-free", "Colors Content"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "jiocinema",
    name: "JioCinema",
    iconClass: "fas fa-film",
    color: "#8E44AD",
    description: "Movies, TV shows and live sports",
    category: "entertainment",
    plans: [
      {
        id: "jiocinema-free",
        name: "Free",
        duration: "monthly",
        price: 0,
        features: ["720p", "All Devices", "Multiple Screens", "With Ads", "Movies & TV"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      },
      {
        id: "jiocinema-premium",
        name: "Premium",
        duration: "monthly",
        price: 99,
        features: ["1080p", "All Devices", "Multiple Screens", "Ad-free", "Sports"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      }
    ]
  },
  {
    id: "aha",
    name: "Aha",
    iconClass: "fas fa-heart",
    color: "#FFD700",
    description: "100% Telugu entertainment platform",
    category: "regional",
    plans: [
      {
        id: "aha-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 149,
        features: ["1080p", "All Devices", "2 Screens", "Telugu Content", "Originals"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "aha-yearly",
        name: "Annual",
        duration: "yearly",
        price: 699,
        features: ["1080p", "All Devices", "2 Screens", "Telugu Content", "Originals"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "hoichoi",
    name: "Hoichoi",
    iconClass: "fas fa-masks-theater",
    color: "#E91E63",
    description: "Bengali entertainment and originals",
    category: "regional",
    plans: [
      {
        id: "hoichoi-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 99,
        features: ["1080p", "All Devices", "2 Screens", "Bengali Content", "Originals"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "hoichoi-yearly",
        name: "Annual",
        duration: "yearly",
        price: 699,
        features: ["1080p", "All Devices", "2 Screens", "Bengali Content", "Originals"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "sun-nxt",
    name: "SUN NXT",
    iconClass: "fas fa-sun",
    color: "#FF8C00",
    description: "South Indian movies and TV shows",
    category: "regional",
    plans: [
      {
        id: "sunnxt-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 50,
        features: ["720p", "All Devices", "2 Screens", "South Indian Content", "Live TV"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "sunnxt-yearly",
        name: "Annual",
        duration: "yearly",
        price: 399,
        features: ["1080p", "All Devices", "2 Screens", "South Indian Content", "Live TV"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "discovery-plus",
    name: "Discovery+",
    iconClass: "fas fa-globe",
    color: "#0066CC",
    description: "Documentaries, reality shows and lifestyle",
    category: "documentary",
    plans: [
      {
        id: "discovery-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 99,
        features: ["1080p", "All Devices", "2 Screens", "Documentaries", "Reality Shows"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "discovery-yearly",
        name: "Annual",
        duration: "yearly",
        price: 399,
        features: ["1080p", "All Devices", "2 Screens", "Documentaries", "Reality Shows"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  },
  {
    id: "lionsgate-play",
    name: "Lionsgate Play",
    iconClass: "fas fa-lion",
    color: "#B8860B",
    description: "Hollywood movies and premium content",
    category: "international",
    plans: [
      {
        id: "lionsgate-monthly",
        name: "Monthly",
        duration: "monthly",
        price: 99,
        features: ["1080p", "All Devices", "3 Screens", "Hollywood Content", "Originals"],
        devices: ["smartphone", "tablet", "tv", "computer"]
      },
      {
        id: "lionsgate-yearly",
        name: "Annual",
        duration: "yearly",
        price: 699,
        features: ["1080p", "All Devices", "3 Screens", "Hollywood Content", "Originals"],
        devices: ["smartphone", "tablet", "tv", "computer"],
        popular: true
      }
    ]
  }
];

const addSubscriptionSchema = z.object({
  tribeId: z.string().min(1, "Please select a tribe"),
  platformName: z.string().min(1, "Please select a service"),
  planId: z.string().min(1, "Please select a plan"),
  email: z.string().email("Valid email required"),
  password: z.string().min(1, "Password is required"),
  splitMethod: z.enum(["equal", "custom", "percentage"]).default("equal"),
});

type AddSubscriptionForm = z.infer<typeof addSubscriptionSchema>;

interface AddSubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AddSubscriptionDialog({ open, onOpenChange }: AddSubscriptionDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedPlatform, setSelectedPlatform] = useState<typeof ottPlatformsWithPlans[0] | null>(null);
  const [selectedTribe, setSelectedTribe] = useState<any>(null);
  const [splitConfiguration, setSplitConfiguration] = useState<Record<string, number>>({});

  const { data: tribes = [] } = useQuery({
    queryKey: ["/api/tribes"],
  });

  const form = useForm<AddSubscriptionForm>({
    resolver: zodResolver(addSubscriptionSchema),
    defaultValues: {
      tribeId: "",
      platformName: "",
      planId: "",
      email: "",
      password: "",
      splitMethod: "equal",
    },
  });

  const addSubscriptionMutation = useMutation({
    mutationFn: async (data: AddSubscriptionForm) => {
      // Find the selected platform and plan
      const platform = ottPlatformsWithPlans.find(p => p.name === data.platformName);
      const plan = platform?.plans.find(p => p.id === data.planId);
      
      if (!platform || !plan) {
        throw new Error("Invalid platform or plan selection");
      }

      // Use the share subscriptions endpoint instead
      const subscriptions = [{
        platformName: platform.name,
        planName: plan.name,
        planPrice: plan.price,
        planDuration: plan.duration,
        email: data.email,
        password: data.password
      }];

      const response = await apiRequest("POST", "/api/share-multiple-subscriptions", {
        subscriptions,
        tribeId: data.tribeId,
        notes: `Shared ${platform.name} ${plan.name} subscription`,
        splitMethod: data.splitMethod,
        splitConfiguration: data.splitMethod !== "equal" ? splitConfiguration : null
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/payments/upcoming"] });
      toast({
        title: "Success",
        description: "Subscription added successfully!",
      });
      form.reset();
      setSelectedPlatform(null);
      onOpenChange(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add subscription",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AddSubscriptionForm) => {
    addSubscriptionMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto bg-white">
        <DialogHeader>
          <DialogTitle>Add Subscription</DialogTitle>
          <DialogDescription>
            Add a new subscription to share with your tribe members and split the costs.
          </DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="tribeId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Tribe</FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    const tribe = tribes.find((t: any) => t.id === value);
                    setSelectedTribe(tribe);
                    // Reset split configuration when tribe changes
                    setSplitConfiguration({});
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a tribe" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {tribes
                        .filter((tribe, index, self) => 
                          index === self.findIndex((t) => t.id === tribe.id)
                        )
                        .map((tribe: any) => (
                        <SelectItem key={tribe.id} value={tribe.id}>
                          {tribe.name}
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
              name="platformName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Select Platform</FormLabel>
                  <Select onValueChange={(value) => {
                    field.onChange(value);
                    const platform = ottPlatformsWithPlans.find(p => p.name === value);
                    setSelectedPlatform(platform || null);
                    form.setValue("planId", ""); // Reset plan when platform changes
                  }} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a streaming platform" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {ottPlatformsWithPlans.map((platform) => (
                        <SelectItem key={platform.id} value={platform.name}>
                          <div className="flex items-center space-x-2">
                            <div 
                              className="w-6 h-6 rounded flex items-center justify-center"
                              style={{ backgroundColor: platform.color }}
                            >
                              <i className={`${platform.iconClass} text-white text-xs`}></i>
                            </div>
                            <span>{platform.name}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {selectedPlatform && (
              <FormField
                control={form.control}
                name="planId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Select Plan</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Choose a plan" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {selectedPlatform.plans.map((plan) => (
                          <SelectItem key={plan.id} value={plan.id}>
                            <div className="flex items-center justify-between w-full">
                              <div className="flex flex-col">
                                <span className="font-medium">{plan.name}</span>
                                <span className="text-xs text-gray-500">
                                  {plan.features.slice(0, 2).join(", ")}
                                </span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <span className="font-semibold">₹{plan.price}</span>
                                <span className="text-xs text-gray-500">/{plan.duration}</span>
                                {plan.popular && (
                                  <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded">
                                    Popular
                                  </span>
                                )}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}

            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Account Email</FormLabel>
                  <FormControl>
                    <Input 
                      type="email"
                      placeholder="account@example.com" 
                      {...field} 
                    />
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
                    <Input 
                      type="password"
                      placeholder="Enter password" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Cost Split Configuration */}
            {selectedTribe && selectedPlatform && form.watch("planId") && (
              <div className="space-y-4 border-t pt-4">
                <FormField
                  control={form.control}
                  name="splitMethod"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Cost Splitting Method</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Choose splitting method" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="equal">Equal Split</SelectItem>
                          <SelectItem value="custom">Custom Amounts</SelectItem>
                          <SelectItem value="percentage">Percentage Based</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {form.watch("splitMethod") !== "equal" && selectedTribe.members && (
                  <div className="space-y-3">
                    <FormLabel>Member Cost Configuration</FormLabel>
                    {(() => {
                      const selectedPlan = selectedPlatform.plans.find(p => p.id === form.watch("planId"));
                      const totalCost = selectedPlan?.price || 0;
                      const splitMethod = form.watch("splitMethod");
                      
                      return selectedTribe.members.map((member: any) => (
                        <div key={member.userId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-3">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <span className="text-sm font-medium text-blue-600">
                                {member.user?.firstName?.charAt(0) || member.user?.email?.charAt(0) || 'U'}
                              </span>
                            </div>
                            <div>
                              <p className="text-sm font-medium">{member.user?.firstName || member.user?.email || 'Unknown'}</p>
                              <p className="text-xs text-gray-500">{member.role}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            {splitMethod === "custom" ? (
                              <>
                                <span className="text-sm">₹</span>
                                <Input
                                  type="number"
                                  min="0"
                                  max={totalCost}
                                  step="0.01"
                                  className="w-20 text-sm"
                                  placeholder="0"
                                  value={splitConfiguration[member.userId] || ""}
                                  onChange={(e) => {
                                    const value = parseFloat(e.target.value) || 0;
                                    setSplitConfiguration(prev => ({
                                      ...prev,
                                      [member.userId]: value
                                    }));
                                  }}
                                />
                              </>
                            ) : (
                              <>
                                <Input
                                  type="number"
                                  min="0"
                                  max="100"
                                  step="1"
                                  className="w-16 text-sm"
                                  placeholder="0"
                                  value={splitConfiguration[member.userId] || ""}
                                  onChange={(e) => {
                                    const value = parseFloat(e.target.value) || 0;
                                    setSplitConfiguration(prev => ({
                                      ...prev,
                                      [member.userId]: value
                                    }));
                                  }}
                                />
                                <span className="text-sm">%</span>
                                <span className="text-xs text-gray-500 w-12">
                                  ₹{Math.round((totalCost * (splitConfiguration[member.userId] || 0)) / 100)}
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      ));
                    })()}

                    {(() => {
                      const selectedPlan = selectedPlatform.plans.find(p => p.id === form.watch("planId"));
                      const totalCost = selectedPlan?.price || 0;
                      const splitMethod = form.watch("splitMethod");
                      const configuredTotal = Object.values(splitConfiguration).reduce((sum, val) => sum + (val || 0), 0);
                      
                      if (splitMethod === "custom") {
                        const remaining = totalCost - configuredTotal;
                        return (
                          <div className="text-sm p-2 bg-blue-50 rounded border">
                            <span className="text-gray-600">Total: ₹{totalCost} | Configured: ₹{Math.round(configuredTotal)} | Remaining: ₹{Math.round(remaining)}</span>
                          </div>
                        );
                      } else {
                        return (
                          <div className="text-sm p-2 bg-blue-50 rounded border">
                            <span className="text-gray-600">Total: {Math.round(configuredTotal)}% configured</span>
                            {Math.round(configuredTotal) !== 100 && (
                              <span className="text-orange-600 ml-2">({100 - Math.round(configuredTotal)}% remaining)</span>
                            )}
                          </div>
                        );
                      }
                    })()}
                  </div>
                )}
              </div>
            )}

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <i className="fas fa-shield-alt mr-2"></i>
                Your credentials are securely encrypted and only shared with tribe members who have paid their share.
              </p>
            </div>

            <div className="flex items-center space-x-4 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
                disabled={addSubscriptionMutation.isPending}
              >
                {addSubscriptionMutation.isPending ? "Adding..." : "Add Subscription"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

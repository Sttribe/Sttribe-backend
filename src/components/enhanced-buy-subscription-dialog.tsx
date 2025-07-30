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
import { Check, Star, Users, Download, Tv, Smartphone, Monitor } from "lucide-react";

// Comprehensive Indian OTT platforms including regional platforms with authentic pricing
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
  },
  {
    id: "sonyliv",
    name: "SonyLIV",
    iconClass: "fas fa-tv",
    color: "#3d52a0",
    description: "Sony entertainment, sports, and live TV",
    plans: [
      {
        id: "sony-premium-monthly",
        name: "LIV Premium",
        duration: "monthly",
        price: 299,
        originalPrice: 299,
        features: ["All devices", "HD video quality", "2 screens", "Live TV", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "sony-premium-6months",
        name: "LIV Premium",
        duration: "6months",
        price: 699,
        originalPrice: 1794,
        features: ["All devices", "HD video quality", "2 screens", "Live TV", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      },
      {
        id: "sony-premium-yearly",
        name: "LIV Premium",
        duration: "yearly",
        price: 999,
        originalPrice: 3588,
        features: ["All devices", "HD video quality", "2 screens", "Live TV", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "zee5",
    name: "Zee5",
    iconClass: "fas fa-play",
    color: "#6c2c91",
    description: "Zee entertainment with regional content",
    plans: [
      {
        id: "zee5-club-monthly",
        name: "Club",
        duration: "monthly",
        price: 99,
        originalPrice: 99,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Regional content"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "zee5-club-6months",
        name: "Club",
        duration: "6months",
        price: 399,
        originalPrice: 594,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Regional content"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      },
      {
        id: "zee5-club-yearly",
        name: "Club",
        duration: "yearly",
        price: 699,
        originalPrice: 1188,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Regional content"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "voot-select",
    name: "Voot Select",
    iconClass: "fas fa-video",
    color: "#ff6600",
    description: "Colors TV and Viacom18 content",
    plans: [
      {
        id: "voot-premium-monthly",
        name: "Premium",
        duration: "monthly",
        price: 99,
        originalPrice: 99,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "voot-premium-yearly",
        name: "Premium",
        duration: "yearly",
        price: 499,
        originalPrice: 1188,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "mx-player-pro",
    name: "MX Player Pro",
    iconClass: "fas fa-play-circle",
    color: "#0080ff",
    description: "Premium entertainment without ads",
    plans: [
      {
        id: "mx-pro-monthly",
        name: "Pro",
        duration: "monthly",
        price: 49,
        originalPrice: 49,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "mx-pro-yearly",
        name: "Pro",
        duration: "yearly",
        price: 199,
        originalPrice: 588,
        features: ["All devices", "HD video quality", "2 screens", "Downloads allowed", "Ad-free"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "youtube-premium",
    name: "YouTube Premium",
    iconClass: "fab fa-youtube",
    color: "#FF0000",
    description: "Ad-free YouTube with YouTube Music",
    plans: [
      {
        id: "youtube-individual",
        name: "Individual",
        duration: "monthly",
        price: 129,
        originalPrice: 129,
        features: ["Ad-free YouTube", "YouTube Music Premium", "Background play", "Downloads allowed"],
        maxScreens: 1,
        videoQuality: "4K",
        isPopular: true
      },
      {
        id: "youtube-family",
        name: "Family",
        duration: "monthly",
        price: 189,
        originalPrice: 189,
        features: ["Ad-free YouTube", "YouTube Music Premium", "6 accounts", "Background play", "Downloads"],
        maxScreens: 6,
        videoQuality: "4K",
        isPopular: false
      }
    ]
  },
  {
    id: "spotify-premium",
    name: "Spotify Premium",
    iconClass: "fab fa-spotify",
    color: "#1DB954",
    description: "Premium music streaming service",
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
      },
      {
        id: "spotify-student",
        name: "Student",
        duration: "monthly",
        price: 59,
        originalPrice: 119,
        features: ["Ad-free music", "High quality audio", "Downloads allowed", "50% student discount"],
        maxScreens: 1,
        videoQuality: "Audio",
        isPopular: false
      },
      {
        id: "spotify-family",
        name: "Family",
        duration: "monthly",
        price: 179,
        originalPrice: 179,
        features: ["Ad-free music", "6 accounts", "High quality audio", "Downloads allowed"],
        maxScreens: 6,
        videoQuality: "Audio",
        isPopular: false
      }
    ]
  },
  {
    id: "jiosaavn-pro",
    name: "JioSaavn Pro",
    iconClass: "fas fa-music",
    color: "#00d4aa",
    description: "Indian music streaming with lyrics",
    plans: [
      {
        id: "jiosaavn-pro-monthly",
        name: "Pro",
        duration: "monthly",
        price: 99,
        originalPrice: 99,
        features: ["Ad-free music", "High quality audio", "Downloads allowed", "Lyrics", "Regional music"],
        maxScreens: 1,
        videoQuality: "Audio",
        isPopular: true
      },
      {
        id: "jiosaavn-pro-yearly",
        name: "Pro",
        duration: "yearly",
        price: 399,
        originalPrice: 1188,
        features: ["Ad-free music", "High quality audio", "Downloads allowed", "Lyrics", "Regional music"],
        maxScreens: 1,
        videoQuality: "Audio",
        isPopular: false
      }
    ]
  },
  {
    id: "aha-telugu",
    name: "Aha (Telugu)",
    iconClass: "fas fa-film",
    color: "#ff6b35",
    description: "Premium Telugu entertainment platform",
    plans: [
      {
        id: "aha-gold-monthly",
        name: "Gold",
        duration: "monthly",
        price: 149,
        originalPrice: 149,
        features: ["All devices", "HD video quality", "2 screens", "Telugu originals", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "aha-gold-yearly",
        name: "Gold",
        duration: "yearly",
        price: 699,
        originalPrice: 1788,
        features: ["All devices", "HD video quality", "2 screens", "Telugu originals", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "sun-nxt-tamil",
    name: "Sun NXT (Tamil)",
    iconClass: "fas fa-sun",
    color: "#ff9500",
    description: "Tamil entertainment and regional content",
    plans: [
      {
        id: "sun-nxt-monthly",
        name: "Premium",
        duration: "monthly",
        price: 50,
        originalPrice: 50,
        features: ["All devices", "HD video quality", "Live TV", "Tamil content", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "sun-nxt-yearly",
        name: "Premium",
        duration: "yearly",
        price: 399,
        originalPrice: 600,
        features: ["All devices", "HD video quality", "Live TV", "Tamil content", "Downloads allowed"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "discovery-plus",
    name: "Discovery+",
    iconClass: "fas fa-globe",
    color: "#2175d9",
    description: "Documentaries and lifestyle content",
    plans: [
      {
        id: "discovery-monthly",
        name: "Premium",
        duration: "monthly",
        price: 99,
        originalPrice: 99,
        features: ["All devices", "HD video quality", "2 screens", "Documentaries", "Ad-free"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "discovery-yearly",
        name: "Premium",
        duration: "yearly",
        price: 399,
        originalPrice: 1188,
        features: ["All devices", "HD video quality", "2 screens", "Documentaries", "Ad-free"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  },
  {
    id: "eros-now",
    name: "Eros Now",
    iconClass: "fas fa-heart",
    color: "#e91e63",
    description: "Bollywood and regional entertainment",
    plans: [
      {
        id: "eros-monthly",
        name: "Premium",
        duration: "monthly",
        price: 49,
        originalPrice: 49,
        features: ["All devices", "HD video quality", "2 screens", "Bollywood movies", "Regional content"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: true
      },
      {
        id: "eros-yearly",
        name: "Premium",
        duration: "yearly",
        price: 399,
        originalPrice: 588,
        features: ["All devices", "HD video quality", "2 screens", "Bollywood movies", "Regional content"],
        maxScreens: 2,
        videoQuality: "HD",
        isPopular: false
      }
    ]
  }
];

const purchaseSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
  notes: z.string().optional(),
});

type PurchaseForm = z.infer<typeof purchaseSchema>;

interface EnhancedBuySubscriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EnhancedBuySubscriptionDialog({ open, onOpenChange }: EnhancedBuySubscriptionDialogProps) {
  const [step, setStep] = useState(1);
  const [selectedPlatform, setSelectedPlatform] = useState<typeof ottPlatformsWithPlans[0] | null>(null);
  const [selectedPlan, setSelectedPlan] = useState<typeof ottPlatformsWithPlans[0]['plans'][0] | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<PurchaseForm>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      email: "",
      password: "",
      notes: "",
    },
  });

  const purchaseMutation = useMutation({
    mutationFn: async (data: PurchaseForm) => {
      if (!selectedPlatform || !selectedPlan) {
        throw new Error("Please select a platform and plan");
      }
        console.log(data,"before purchains")
      return await apiRequest("POST", "/api/purchase-subscription", {
        ...data,
        platformName: selectedPlatform.name,
        planName: selectedPlan.name,
        planPrice: selectedPlan.price,
        planDuration: selectedPlan.duration,
        planFeatures: selectedPlan.features,
      });
    },
    onSuccess: () => {
      toast({
        title: "Subscription Purchased!",
        description: "Your subscription has been successfully purchased.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      onOpenChange(false);
      setStep(1);
      setSelectedPlatform(null);
      setSelectedPlan(null);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Purchase Failed",
        description: error instanceof Error ? error.message : "Failed to purchase subscription",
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

  const onSubmit = (data: PurchaseForm) => {
    purchaseMutation.mutate(data);
  };

  const handlePlatformSelect = (platform: typeof ottPlatformsWithPlans[0]) => {
    setSelectedPlatform(platform);
    setSelectedPlan(null);
    setStep(2);
  };

  const handlePlanSelect = (plan: typeof ottPlatformsWithPlans[0]['plans'][0]) => {
    setSelectedPlan(plan);
    setStep(3);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === 1 && "Choose Your Platform"}
            {step === 2 && `Select ${selectedPlatform?.name} Plan`}
            {step === 3 && "Complete Purchase"}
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
                          {plan.features.map((feature, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              <Check className="w-4 h-4 text-green-500" />
                              <span>{feature}</span>
                            </div>
                          ))}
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
                  <Button variant="outline" size="sm" onClick={() => setStep(2)}>
                    Change Plan
                  </Button>
                </div>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Account Email</FormLabel>
                      <FormControl>
                        <Input placeholder="your.email@example.com" {...field} />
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
                          placeholder="Any additional information or preferences..." 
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
                  <Button type="submit" disabled={purchaseMutation.isPending}>
                    {purchaseMutation.isPending ? "Processing..." : `Purchase for ₹${selectedPlan.price}`}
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
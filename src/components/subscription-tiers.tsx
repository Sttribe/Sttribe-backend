import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Check, Crown, Star, Users, Shield, Zap } from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { formatCurrency } from "../lib/utils";
import { useAuth } from "../hooks/useAuth";

export function SubscriptionTiers() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: plans, isLoading } = useQuery({
    queryKey: ["/api/subscription-plans"],
  });

  const { data: userSubscription } = useQuery({
    queryKey: ["/api/user-subscription", user?.id],
  });

  const subscribeToPlanMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await apiRequest("POST", "/api/subscribe-to-plan", { planId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/user-subscription"] });
      toast({
        title: "Subscription Updated",
        description: "Your plan has been updated successfully!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const getPlanIcon = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free':
        return <Users className="w-6 h-6" />;
      case 'pro':
        return <Star className="w-6 h-6" />;
      case 'enterprise':
        return <Crown className="w-6 h-6" />;
      default:
        return <Shield className="w-6 h-6" />;
    }
  };

  const getPlanColor = (planName: string) => {
    switch (planName.toLowerCase()) {
      case 'free':
        return 'text-gray-600';
      case 'pro':
        return 'text-blue-600';
      case 'enterprise':
        return 'text-purple-600';
      default:
        return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Choose Your Plan</h2>
        <p className="text-muted-foreground">
          Select the perfect plan for your streaming needs
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {plans?.map((plan: any) => {
          const isCurrentPlan = userSubscription?.planId === plan.id;
          const isFree = plan.monthlyPrice === "0" || plan.monthlyPrice === 0;
          
          return (
            <Card 
              key={plan.id} 
              className={`relative ${plan.isPopular ? 'border-primary shadow-lg' : ''} ${isCurrentPlan ? 'ring-2 ring-primary' : ''}`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                  <Badge className="bg-primary text-primary-foreground px-3 py-1">
                    Most Popular
                  </Badge>
                </div>
              )}

              {isCurrentPlan && (
                <div className="absolute top-4 right-4">
                  <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
                    Current Plan
                  </Badge>
                </div>
              )}

              <CardHeader className="text-center pb-4">
                <div className={`w-12 h-12 mx-auto rounded-full bg-secondary flex items-center justify-center mb-4 ${getPlanColor(plan.name)}`}>
                  {getPlanIcon(plan.name)}
                </div>
                <CardTitle className="text-2xl">{plan.name}</CardTitle>
                <CardDescription>{plan.description}</CardDescription>
                <div className="mt-4">
                  <div className="text-4xl font-bold">
                    {isFree ? 'Free' : formatCurrency(plan.monthlyPrice)}
                  </div>
                  {!isFree && (
                    <div className="text-muted-foreground">/month</div>
                  )}
                </div>
              </CardHeader>

              <CardContent className="space-y-6">
                {/* Plan Limits */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span>Max Tribes</span>
                    <span className="font-semibold">
                      {plan.maxTribes === -1 ? 'Unlimited' : plan.maxTribes}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span>Members per Tribe</span>
                    <span className="font-semibold">
                      {plan.maxMembersPerTribe === -1 ? 'Unlimited' : plan.maxMembersPerTribe}
                    </span>
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-3">
                  <div className="font-medium text-sm">Features Included:</div>
                  {plan.features?.map((feature: string, index: number) => (
                    <div key={index} className="flex items-center gap-2 text-sm">
                      <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                {/* Action Button */}
                <div className="pt-4">
                  {isCurrentPlan ? (
                    <Button className="w-full" disabled>
                      Current Plan
                    </Button>
                  ) : (
                    <Button 
                      className="w-full"
                      variant={plan.isPopular ? "default" : "outline"}
                      onClick={() => subscribeToPlanMutation.mutate(plan.id)}
                      disabled={subscribeToPlanMutation.isPending}
                    >
                      {isFree ? 'Get Started' : `Upgrade to ${plan.name}`}
                      {!isFree && <Zap className="w-4 h-4 ml-2" />}
                    </Button>
                  )}
                </div>

                {/* Billing Notice */}
                {!isFree && (
                  <div className="text-xs text-muted-foreground text-center">
                    Billed monthly. Cancel anytime.
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Plan Comparison */}
      <div className="mt-12">
        <h3 className="text-xl font-semibold mb-4 text-center">Feature Comparison</h3>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr className="border-b">
                <th className="text-left p-4">Feature</th>
                {plans?.map((plan: any) => (
                  <th key={plan.id} className="text-center p-4">{plan.name}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b">
                <td className="p-4">Basic tribe management</td>
                {plans?.map((plan: any) => (
                  <td key={plan.id} className="text-center p-4">
                    <Check className="w-4 h-4 text-green-600 mx-auto" />
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-4">Advanced analytics</td>
                {plans?.map((plan: any) => (
                  <td key={plan.id} className="text-center p-4">
                    {plan.name !== 'Free' ? (
                      <Check className="w-4 h-4 text-green-600 mx-auto" />
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-4">Priority support</td>
                {plans?.map((plan: any) => (
                  <td key={plan.id} className="text-center p-4">
                    {plan.name === 'Enterprise' || plan.name === 'Pro' ? (
                      <Check className="w-4 h-4 text-green-600 mx-auto" />
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                ))}
              </tr>
              <tr className="border-b">
                <td className="p-4">API access</td>
                {plans?.map((plan: any) => (
                  <td key={plan.id} className="text-center p-4">
                    {plan.name === 'Enterprise' ? (
                      <Check className="w-4 h-4 text-green-600 mx-auto" />
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
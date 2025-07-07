import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../components/ui/tabs";
import { 
  Users, 
  TrendingUp, 
  UserPlus, 
 
  Target,
  Settings,
  Shield,
  Crown,
  Gift
} from "lucide-react";
import { formatCurrency } from "../lib/utils";

export default function Admin() {
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/admin/analytics"],
  });

  const { data: plans, isLoading: plansLoading } = useQuery({
    queryKey: ["/api/admin/subscription-plans"],
  });

  const { data: referrals, isLoading: referralsLoading } = useQuery({
    queryKey: ["/api/admin/referrals"],
  });

  const { data: expiringSubscriptions, isLoading: expiringsLoading } = useQuery({
    queryKey: ["/api/admin/expiring-subscriptions"],
  });

  if (analyticsLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const currentAnalytics = analytics?.[0] || {
    totalUsers: 0,
    activeUsers: 0,
    totalTribes: 0,
    totalSubscriptions: 0,
    monthlyRevenue: 0,
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Admin Dashboard</h1>
          <p className="text-muted-foreground">
            Platform overview and management tools
          </p>
        </div>
        <Badge variant="outline" className="flex items-center gap-2">
          <Shield className="w-4 h-4" />
          Admin Access
        </Badge>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentAnalytics.totalUsers}</div>
            <p className="text-xs text-muted-foreground">
              +{currentAnalytics.activeUsers} active this month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <span className="text-muted-foreground font-medium">₹</span>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(currentAnalytics.monthlyRevenue)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {currentAnalytics.totalSubscriptions} subscriptions
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tribes</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{currentAnalytics.totalTribes}</div>
            <p className="text-xs text-muted-foreground">
              Active sharing groups
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Growth Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">+12.5%</div>
            <p className="text-xs text-muted-foreground">
              User growth this month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="plans" className="space-y-4">
        <TabsList>
          <TabsTrigger value="plans">Subscription Plans</TabsTrigger>
          <TabsTrigger value="referrals">Referral Program</TabsTrigger>
          <TabsTrigger value="renewals">Renewal Management</TabsTrigger>
          <TabsTrigger value="analytics">Advanced Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="plans" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Subscription Plans</h2>
            <Button>
              <Crown className="w-4 h-4 mr-2" />
              Create New Plan
            </Button>
          </div>
          
          <div className="grid gap-4 md:grid-cols-3">
            {plans?.map((plan: any) => (
              <Card key={plan.id} className={plan.isPopular ? "border-primary" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{plan.name}</CardTitle>
                    {plan.isPopular && (
                      <Badge variant="default">Most Popular</Badge>
                    )}
                  </div>
                  <CardDescription>{plan.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-4">
                    {formatCurrency(plan.monthlyPrice)}/month
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>Max Tribes: {plan.maxTribes}</div>
                    <div>Max Members: {plan.maxMembersPerTribe}</div>
                    <div className="space-y-1">
                      {plan.features?.map((feature: string, index: number) => (
                        <div key={index} className="flex items-center gap-2">
                          <div className="w-1 h-1 bg-primary rounded-full" />
                          {feature}
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="sm">Edit</Button>
                    <Button variant="outline" size="sm">
                      {plan.isActive ? "Disable" : "Enable"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Referral Program</h2>
            <Button>
              <Gift className="w-4 h-4 mr-2" />
              Manage Rewards
            </Button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Active Referrals</CardTitle>
                <CardDescription>Users with pending referral rewards</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {referrals?.slice(0, 5).map((referral: any) => (
                    <div key={referral.id} className="flex items-center justify-between">
                      <div>
                        <div className="font-medium">Code: {referral.referralCode}</div>
                        <div className="text-sm text-muted-foreground">
                          Reward: {formatCurrency(referral.rewardAmount)}
                        </div>
                      </div>
                      <Badge variant={referral.status === 'completed' ? 'default' : 'secondary'}>
                        {referral.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Referral Statistics</CardTitle>
                <CardDescription>Program performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Total Referrals</span>
                    <span className="font-bold">{referrals?.length || 0}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Completed</span>
                    <span className="font-bold">
                      {referrals?.filter((r: any) => r.status === 'completed').length || 0}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Total Rewards Paid</span>
                    <span className="font-bold">
                      {formatCurrency(
                        referrals?.filter((r: any) => r.status === 'completed')
                          .reduce((sum: number, r: any) => sum + parseFloat(r.rewardAmount), 0) || 0
                      )}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="renewals" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">Subscription Renewals</h2>
            <Button>
              <Settings className="w-4 h-4 mr-2" />
              Renewal Settings
            </Button>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Expiring Subscriptions</CardTitle>
              <CardDescription>Subscriptions requiring attention in the next 7 days</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {expiringSubscriptions?.slice(0, 10).map((subscription: any) => (
                  <div key={subscription.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{subscription.ottService?.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Tribe: {subscription.tribe?.name} • Renews: {new Date(subscription.renewalDate).toLocaleDateString()}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={subscription.autoRenew ? "default" : "secondary"}>
                        {subscription.autoRenew ? "Auto-renew" : "Manual"}
                      </Badge>
                      <Button variant="outline" size="sm">
                        Manage
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <h2 className="text-xl font-semibold">Advanced Analytics</h2>
          
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>User Engagement</CardTitle>
                <CardDescription>Activity metrics over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Analytics charts will be displayed here
                  <br />
                  <small>Integration with analytics service required</small>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Revenue Trends</CardTitle>
                <CardDescription>Monthly revenue analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  Revenue analytics will be displayed here
                  <br />
                  <small>Integration with analytics service required</small>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
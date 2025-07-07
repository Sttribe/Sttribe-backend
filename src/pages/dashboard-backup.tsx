import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Progress } from '../components/ui/progress';
import { useToast } from '../hooks/use-toast';
import { UserProfileDropdown } from '../components/user-profile-dropdown';
import { Navigation } from '../components/navigation';
import { SocialSharing } from '../components/social-sharing';
import { AddSubscriptionDialog } from '../components/add-subscription-dialog';
import { CreateTribeDialog } from '../components/create-tribe-dialog';
import { MultiPlatformPurchaseDialog } from '../components/multi-platform-purchase-dialog';
import { ChevronDown, ChevronUp } from 'lucide-react';

const formatCurrency = (amount: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string) => {
  return new Date(dateString).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const getDaysUntilExpiry = (expiryDate: string) => {
  const today = new Date();
  const expiry = new Date(expiryDate);
  const timeDiff = expiry.getTime() - today.getTime();
  return Math.ceil(timeDiff / (1000 * 3600 * 24));
};

export default function Dashboard() {
  const { toast } = useToast();
  const [showAddSubscription, setShowAddSubscription] = useState(false);
  const [showCreateTribe, setShowCreateTribe] = useState(false);
  const [showSocialSharing, setShowSocialSharing] = useState(false);
  const [showMultiPlatformPurchase, setShowMultiPlatformPurchase] = useState(false);
  
  // Collapsible states
  const [isSubscriptionsCollapsed, setIsSubscriptionsCollapsed] = useState(false);
  const [isActivitiesCollapsed, setIsActivitiesCollapsed] = useState(false);

  // Get user profile
  const { data: profile } = useQuery({
    queryKey: ['/api/profile'],
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const user = profile?.user || {};

  // Get user subscriptions
  const { data: subscriptions = [] } = useQuery({
    queryKey: ['/api/subscriptions', user.id],
    enabled: !!user.id,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Get user tribes
  const { data: tribes = [] } = useQuery({
    queryKey: ['/api/tribes', user.id],
    enabled: !!user.id,
    staleTime: 30 * 1000, // 30 seconds
  });

  // Get upcoming payments
  const { data: upcomingPayments = [] } = useQuery({
    queryKey: ['/api/payments/upcoming', user.id],
    enabled: !!user.id,
    staleTime: 60 * 1000, // 1 minute
  });

  // Get user statistics
  const { data: stats = {} } = useQuery({
    queryKey: ['/api/users/stats', user.id],
    enabled: !!user.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Get recent activities
  const { data: activities = [] } = useQuery({
    queryKey: ['/api/activities', user.id],
    enabled: !!user.id,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });

  // Get referral stats
  const { data: referralStats = {} } = useQuery({
    queryKey: ['/api/referrals/stats', user.id],
    enabled: !!user.id,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const handleInviteToTribe = (tribeId: string) => {
    toast({
      title: "Invite Feature",
      description: "Tribe invitation feature coming soon!",
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50">
      <Navigation />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-4xl font-bold text-neutral-dark mb-2">
              Welcome back, {user.firstName || 'User'}! 👋
            </h1>
            <p className="text-lg text-gray-600">Manage your subscriptions and save money with your tribe</p>
          </div>
          <UserProfileDropdown />
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-orange-50 to-yellow-50 border border-orange-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-piggy-bank text-orange-600"></i>
                    <span className="text-sm font-medium text-gray-600">Monthly Savings</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">₹0</p>
                  <p className="text-xs text-gray-500 mt-1">Fee Details</p>
                </div>
                <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-chart-line text-orange-600"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-50 to-indigo-50 border border-purple-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-users text-purple-600"></i>
                    <span className="text-sm font-medium text-gray-600">Active Tribes</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-users text-purple-600"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-tv text-blue-600"></i>
                    <span className="text-sm font-medium text-gray-600">Subscriptions</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">0</p>
                </div>
                <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-calendar text-blue-600"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-200">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-rupee-sign text-green-600"></i>
                    <span className="text-sm font-medium text-gray-600">Monthly Spend</span>
                  </div>
                  <p className="text-2xl font-bold text-gray-900">₹0</p>
                </div>
                <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                  <i className="fas fa-wallet text-green-600"></i>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - My Tribes */}
          <div className="lg:col-span-2">
            <Card className="bg-white border border-gray-200 shadow-sm">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-neutral-dark">My Tribes</h2>
                  <Button
                    onClick={() => setShowCreateTribe(true)}
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    size="sm"
                  >
                    <i className="fas fa-plus mr-2"></i>Create Tribe
                  </Button>
                </div>
              </div>
              <CardContent className="p-6">
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">You haven't joined any tribes yet.</p>
                  <Button
                    onClick={() => setShowCreateTribe(true)}
                    variant="outline"
                    className="text-purple-600 border-purple-600 hover:bg-purple-50"
                  >
                    Create Your First Tribe
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Payment Summary */}
          <div>
            <Card className="bg-white border border-gray-200 shadow-sm">
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-neutral-dark">Payment Summary</h2>
              </div>
              <CardContent className="p-6 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total Monthly Cost</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Without Sharing</span>
                  <span className="font-semibold">₹0</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between items-center">
                  <span className="text-yellow-600 font-medium">You Save</span>
                  <span className="text-yellow-600 font-bold">₹0</span>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-center">
                    <p className="text-green-800 font-semibold mb-1">Annual Savings with Sttribe</p>
                    <p className="text-2xl font-bold text-green-900">₹0</p>
                    <p className="text-sm text-green-700">Save up to 60% by sharing subscriptions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Active Subscriptions Section */}
        <div className="mt-8">
          <Card className="bg-white border border-gray-200 shadow-sm">
            <div className="p-6 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-semibold text-neutral-dark">Active Subscriptions</h2>
                <Button
                  onClick={() => setShowMultiPlatformPurchase(true)}
                  className="bg-blue-500 hover:bg-blue-600 text-white"
                  size="sm"
                >
                  <i className="fas fa-plus mr-2"></i>Add Subscription
                </Button>
              </div>
            </div>
            <CardContent className="p-6">
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-tv text-blue-600 text-xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-neutral-dark mb-2">Start Sharing Subscriptions</h3>
                <p className="text-gray-600 mb-6">Save money by sharing streaming costs with your family and friends.</p>
                <Button 
                  onClick={() => setShowMultiPlatformPurchase(true)}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <i className="fas fa-shopping-cart mr-2"></i>
                  Buy New Subscription
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Dialogs */}
        {showCreateTribe && <CreateTribeDialog open={showCreateTribe} onOpenChange={setShowCreateTribe} />}
        {showMultiPlatformPurchase && <MultiPlatformPurchaseDialog open={showMultiPlatformPurchase} onOpenChange={setShowMultiPlatformPurchase} />}
        {showSocialSharing && <SocialSharingDialog open={showSocialSharing} onOpenChange={setShowSocialSharing} />}
        {showAddSubscription && <AddSubscriptionDialog open={showAddSubscription} onOpenChange={setShowAddSubscription} />}
      </div>
    </div>
  );
}
                    <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-tv text-blue-600 text-xl"></i>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-dark mb-2">Start Sharing Subscriptions</h3>
                    <p className="text-gray-600 mb-6">Save money by sharing streaming costs with your family and friends.</p>
                    <div className="flex gap-3 justify-center">
                      <Button 
                        onClick={() => setShowMultiPlatformPurchase(true)}
                        className="bg-green-600 hover:bg-green-700 text-white"
                      >
                        <i className="fas fa-shopping-cart mr-2"></i>
                        Buy New Subscription
                      </Button>
                      <Button 
                        onClick={() => setShowAddSubscription(true)} 
                        variant="outline"
                      >
                        <i className="fas fa-plus mr-2"></i>Add Existing
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {(() => {
                      const mockSubscriptions = [
                        {
                          id: '1',
                          platform: 'Netflix',
                          plan: 'Premium',
                          cost: 649,
                          sharedCost: 162,
                          expiryDate: '2024-07-15',
                          members: 4,
                          status: 'active',
                          icon: 'fas fa-play',
                          color: 'bg-red-500'
                        },
                        {
                          id: '2',
                          platform: 'Amazon Prime',
                          plan: 'Annual',
                          cost: 1499,
                          sharedCost: 375,
                          expiryDate: '2024-12-01',
                          members: 4,
                          status: 'active',
                          icon: 'fas fa-video',
                          color: 'bg-blue-500'
                        },
                        {
                          id: '3',
                          platform: 'Disney+ Hotstar',
                          plan: 'Super',
                          cost: 899,
                          sharedCost: 225,
                          expiryDate: '2024-08-20',
                          members: 4,
                          status: 'active',
                          icon: 'fas fa-star',
                          color: 'bg-purple-500'
                        }
                      ];

                      return mockSubscriptions.map((subscription) => {
                        const daysLeft = getDaysUntilExpiry(subscription.expiryDate);
                        const isExpiringSoon = daysLeft <= 7;
                        
                        return (
                          <div key={subscription.id} className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center space-x-3">
                                <div className={`w-12 h-12 ${subscription.color} rounded-lg flex items-center justify-center`}>
                                  <i className={`${subscription.icon} text-white text-lg`}></i>
                                </div>
                                <div>
                                  <h3 className="font-semibold text-neutral-dark">{subscription.platform}</h3>
                                  <p className="text-sm text-gray-600">{subscription.plan} Plan</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="font-semibold text-green-600">{formatCurrency(subscription.sharedCost)}/month</p>
                                <p className="text-xs text-gray-500 line-through">{formatCurrency(subscription.cost)}</p>
                              </div>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <div className="flex items-center space-x-4">
                                <span className="text-gray-600">
                                  <i className="fas fa-users mr-1"></i>
                                  {subscription.members} members
                                </span>
                                <span className={`${isExpiringSoon ? 'text-red-600' : 'text-gray-600'}`}>
                                  <i className="fas fa-calendar mr-1"></i>
                                  {isExpiringSoon ? `Expires in ${daysLeft} days` : `Expires ${formatDate(subscription.expiryDate)}`}
                                </span>
                              </div>
                              <Button
                                size="sm"
                                variant="outline"
                                className="text-xs"
                              >
                                <i className="fas fa-cog mr-2"></i>Set Preference
                              </Button>
                            </div>
                          </div>
                        );
                      });
                    })()}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column */}
          <div className="space-y-8">
            {/* Payment Summary */}
            <Card>
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-neutral-dark">Payment Summary</h2>
              </div>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Monthly Cost</span>
                    <span className="font-semibold text-neutral-dark">{formatCurrency(stats?.monthlySpend || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Without Sharing</span>
                    <span className="text-gray-500">{formatCurrency(((stats?.monthlySpend || 0) + (stats?.monthlySavings || 0)))}</span>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-green-600 font-medium">Monthly Savings</span>
                      <span className="text-green-600 font-semibold">{formatCurrency(stats?.monthlySavings || 0)}</span>
                    </div>
                  </div>
                  <div className="bg-green-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-green-700">Savings Progress</span>
                      <span className="text-sm text-green-700">{Math.round(((stats?.monthlySavings || 0) / ((stats?.monthlySavings || 0) + (stats?.monthlySpend || 0))) * 100)}%</span>
                    </div>
                    <Progress value={Math.round(((stats?.monthlySavings || 0) / ((stats?.monthlySavings || 0) + (stats?.monthlySpend || 0))) * 100)} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Payments */}
            <Card>
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-neutral-dark">Upcoming Payments</h2>
                  <Badge variant="secondary">{upcomingPayments.length}</Badge>
                </div>
              </div>
              <CardContent className="p-6">
                {upcomingPayments.length === 0 ? (
                  <div className="text-center py-6">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <i className="fas fa-calendar text-gray-400"></i>
                    </div>
                    <p className="text-gray-500">No upcoming payments</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {upcomingPayments.slice(0, 3).map((payment: any, index: number) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-neutral-dark">Netflix Premium</p>
                          <p className="text-sm text-gray-600">Due in 3 days</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-neutral-dark">₹162</p>
                          <Badge variant="outline" className="text-xs">Auto-pay</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Referral Earnings */}
            <Card>
              <div className="p-6 border-b border-gray-100">
                <h2 className="text-xl font-semibold text-neutral-dark">Referral Earnings</h2>
              </div>
              <CardContent className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Total Earnings</span>
                    <span className="font-semibold text-green-600">{formatCurrency(referralStats?.totalEarnings || 0)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Successful Referrals</span>
                    <span className="font-semibold text-neutral-dark">{referralStats.length || 0}</span>
                  </div>
                  
                  {/* Referral Levels */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Level 1 (Direct)</span>
                      <span className="font-medium">{referralStats.find?.(referralStats[0])?.level1Count || 0}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Level 2</span>
                      <span className="font-medium">{referralStats.find?.(referralStats[0])?.level2Count || 0}</span>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Total Referrals</span>
                      <span className="font-semibold text-neutral-dark">{referralStats?.totalReferrals || 0}</span>
                    </div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-gray-600">Pending Earnings</span>
                      <span className="font-semibold text-orange-600">{formatCurrency(referralStats?.pendingEarnings || 0)}</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => setShowSocialSharing(true)}
                    className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white"
                  >
                    <i className="fas fa-share-alt mr-2"></i>Share & Earn More
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Activities */}
        <Card className="mt-8 bg-white border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-dark">Recent Activities</h2>
              <div className="flex items-center space-x-2">
                <Badge variant="secondary">{activities.length}</Badge>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setIsActivitiesCollapsed(!isActivitiesCollapsed)}
                >
                  {isActivitiesCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                </Button>
              </div>
            </div>
          </div>
          <CardContent className={`p-6 ${isActivitiesCollapsed ? 'hidden' : ''}`}>
            {activities.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-clock text-gray-400 text-xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-neutral-dark mb-2">No Recent Activities</h3>
                <p className="text-gray-600">Your recent activities will appear here</p>
              </div>
            ) : (
              <div className="space-y-4 max-h-64 overflow-y-auto">
                {(() => {
                  const mockActivities = [
                    {
                      id: '1',
                      type: 'subscription_added',
                      title: 'Netflix subscription added',
                      description: 'Added Netflix Premium to Family Tribe',
                      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                      icon: 'fas fa-plus',
                      color: 'text-green-600'
                    },
                    {
                      id: '2',
                      type: 'payment_success',
                      title: 'Payment successful',
                      description: 'Disney+ Hotstar renewal completed',
                      timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
                      icon: 'fas fa-check-circle',
                      color: 'text-green-600'
                    },
                    {
                      id: '3',
                      type: 'member_joined',
                      title: 'New member joined',
                      description: 'John joined your Entertainment Tribe',
                      timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
                      icon: 'fas fa-user-plus',
                      color: 'text-blue-600'
                    },
                    {
                      id: '4',
                      type: 'referral_earned',
                      title: 'Referral earnings',
                      description: 'Earned ₹50 from level 1 referral',
                      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
                      icon: 'fas fa-coins',
                      color: 'text-orange-600'
                    }
                  ];

                  return mockActivities.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
                      <div className={`w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center mt-1`}>
                        <i className={`${activity.icon} ${activity.color} text-sm`}></i>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-neutral-dark">{activity.title}</h4>
                        <p className="text-sm text-gray-600">{activity.description}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(activity.timestamp).toLocaleString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                  ));
                })()}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Dialogs */}
      <AddSubscriptionDialog 
        open={showAddSubscription} 
        onOpenChange={setShowAddSubscription}
      />
      
      <CreateTribeDialog 
        open={showCreateTribe} 
        onOpenChange={setShowCreateTribe}
      />
      
      <MultiPlatformPurchaseDialog 
        open={showMultiPlatformPurchase} 
        onOpenChange={setShowMultiPlatformPurchase}
      />
      
      <SocialSharing />
    </div>
  );
}
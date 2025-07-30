import { useState, useEffect } from 'react';
import { Card, CardContent } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { useToast } from '../hooks/use-toast';
import { useQuery } from '@tanstack/react-query';
import { Navigation } from '../components/navigation';
import { Footer } from '../components/footer';
import { CreateTribeDialog } from '../components/create-tribe-dialog';
import { MultiPlatformPurchaseDialog } from '../components/multi-platform-purchase-dialog-fixed';
import { AddSubscriptionDialog } from '../components/add-subscription-dialog';
import { SocialSharing } from '../components/social-sharing';
import { Link } from "wouter";
import { ChevronDown, ChevronUp } from 'lucide-react';
import { useTribeStore } from "../store/tribeStore";
import { listenToDocuments, listenToTribeSubscriptions, listenToUserTribes } from '../lib/listener';

// Block console in production


export default function Dashboard() {
  const { toast } = useToast();
  const [showCreateTribe, setShowCreateTribe] = useState(false);
  const [showMultiPlatformPurchase, setShowMultiPlatformPurchase] = useState(false);
  const [showAddSubscription, setShowAddSubscription] = useState(false);
  const [isTribesCollapsed, setIsTribesCollapsed] = useState(false);
  const [isSubscriptionsCollapsed, setIsSubscriptionsCollapsed] = useState(false);
  const [isPaymentSummaryCollapsed, setIsPaymentSummaryCollapsed] = useState(false);

  // Fetch user profile
  const { data: user = {} } = useQuery({
    queryKey: ['/api/profile'],
  });

  // Use tribe store
  const { tribes, setTribes,fetchTribes } = useTribeStore();
  const { data: tribesData } = useQuery({
    queryKey: ['/api/tribes'],
    enabled: !tribes,
    refetchInterval: false,
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    staleTime: Infinity,
  });
  useEffect(() => {
    if (tribesData && !tribes) {
      setTribes(Array.isArray(tribesData) ? tribesData : []);
    }
  }, [tribesData, tribes, setTribes]);

  // Fetch user subscriptions
  const { data: subscriptions = [] } = useQuery({
    queryKey: ['/api/subscriptions'],
  });

  // Calculate stats from real data with enhanced pricing logic
  const stats = {
    activeTribes: Array.isArray(tribes) ? tribes.filter((tribe: any) => tribe.subscriptions?.length > 0).length : 0,
    totalSubscriptions: Array.isArray(subscriptions) ? subscriptions.length : 0,
    
    // What you actually pay with sharing (split among members, no platform fee for calculation)
    monthlySpend: Array.isArray(subscriptions) ? subscriptions.reduce((total: number, sub: any) => {
      const price = sub.ottService?.monthlyPrice;
      let fullAmount = 0;
      
      if (price) {
        const numericPrice = parseFloat(price.toString().replace('₹', '').replace(',', ''));
        if (!isNaN(numericPrice) && numericPrice > 0) {
          fullAmount = numericPrice;
        }
      }
      
      // Service-specific fallbacks for authentic pricing
      if (fullAmount === 0) {
        const serviceName = sub.ottService?.name?.toLowerCase() || '';
        if (serviceName.includes('netflix')) fullAmount = 649;
        else if (serviceName.includes('prime')) fullAmount = 299;
        else if (serviceName.includes('disney')) fullAmount = 499;
        else if (serviceName.includes('hotstar')) fullAmount = 499;
        else if (serviceName.includes('zee5')) fullAmount = 299;
        else if (serviceName.includes('sony')) fullAmount = 299;
        else if (serviceName.includes('voot')) fullAmount = 299;
        else if (serviceName.includes('alt')) fullAmount = 300;
        else if (serviceName.includes('eros')) fullAmount = 49;
        else if (serviceName.includes('shemaroo')) fullAmount = 50;
        else fullAmount = 199; // Default fallback
      }
      
      const members = sub.tribe?.members?.length || 1;
      const splitAmount = Math.round(fullAmount / members); // Pure split without platform fee for savings calculation
      return total + splitAmount;
    }, 0) : 0,
    
    // What you would pay if buying all subscriptions individually (without sharing)
    monthlyWithoutSharing: Array.isArray(subscriptions) ? subscriptions.reduce((total: number, sub: any) => {
      const price = sub.ottService?.monthlyPrice;
      let fullAmount = 0;
      
      if (price) {
        const numericPrice = parseFloat(price.toString().replace('₹', '').replace(',', ''));
        if (!isNaN(numericPrice) && numericPrice > 0) {
          fullAmount = numericPrice;
        }
      }
      
      // Service-specific fallbacks for authentic pricing
      if (fullAmount === 0) {
        const serviceName = sub.ottService?.name?.toLowerCase() || '';
        if (serviceName.includes('netflix')) fullAmount = 649;
        else if (serviceName.includes('prime')) fullAmount = 299;
        else if (serviceName.includes('disney')) fullAmount = 499;
        else if (serviceName.includes('hotstar')) fullAmount = 499;
        else if (serviceName.includes('zee5')) fullAmount = 299;
        else if (serviceName.includes('sony')) fullAmount = 299;
        else if (serviceName.includes('voot')) fullAmount = 299;
        else if (serviceName.includes('alt')) fullAmount = 300;
        else if (serviceName.includes('eros')) fullAmount = 49;
        else if (serviceName.includes('shemaroo')) fullAmount = 50;
        else fullAmount = 199; // Default fallback
      }
      
      // Full price without sharing
      return total + fullAmount;
    }, 0) : 0,
  };


  useEffect(() => {
    if (!tribes || tribes.length === 0) return;
  
    const unsubscribes: (() => void)[] = [];
  
    // 1. Listen to tribe documents
    const unsubscribeDocs = listenToDocuments(tribes, (tribeId, data) => {
      fetchTribes();
    });
    unsubscribes.push(unsubscribeDocs);
  
    // 2. Listen to tribe subscriptions
    const unsubscribeSubs = listenToTribeSubscriptions(tribes, (type, id, data) => {
      fetchTribes();
    });
    unsubscribes.push(unsubscribeSubs);
  
    // 3. Listen to user being added to tribes
    const userId = tribes[0]?.userId;
    if (userId) {
      const unsubscribeUserTribes = listenToUserTribes(userId, (tribe) => {
        console.log("User added to tribe:", tribe);
        fetchTribes();
      });
      unsubscribes.push(unsubscribeUserTribes);
    }
  
    return () => {
      unsubscribes.forEach((unsub) => unsub?.());
    };
  }, []);
  
  
    useEffect(()=>{
  
    },[tribes])

    useEffect(()=>{
      fetchTribes()
    },[])

  // Calculate savings (what you would pay individually minus what you actually pay with sharing)
  // Ensure savings are never negative - if shared cost is higher, show 0 savings
  const monthlySavings = Math.max(0, stats.monthlyWithoutSharing - stats.monthlySpend);

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;

  return (
    <div className="mobile-container bg-gray-50">
      <Navigation />
      
      <div className="container mx-auto mobile-safe-area py-4 sm:py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-neutral-dark mb-2">
            Welcome back, {(user as any)?.firstName || 'there'}! 👋
          </h1>
          <p className="text-lg text-gray-600">Manage your shared subscriptions and save money with your tribes.</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="bg-gradient-to-br from-orange-100 via-yellow-50 to-amber-100 border border-orange-300 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-piggy-bank text-orange-700"></i>
                    <span className="text-sm font-medium text-orange-800">Monthly Savings</span>
                  </div>
                  <p className="text-2xl font-bold text-orange-900">{formatCurrency(monthlySavings)}</p>
                  <p className="text-xs text-orange-600 mt-1">vs {formatCurrency(stats.monthlyWithoutSharing)} without sharing</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-200 to-yellow-200 rounded-lg flex items-center justify-center shadow-md">
                  <i className="fas fa-chart-line text-orange-700"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-purple-100 via-indigo-50 to-violet-100 border border-purple-300 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-users text-purple-700"></i>
                    <span className="text-sm font-medium text-purple-800">Active Tribes</span>
                  </div>
                  <p className="text-2xl font-bold text-purple-900">{stats.activeTribes}</p>
                  <p className="text-xs text-purple-600 mt-1">sharing subscriptions</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-200 to-indigo-200 rounded-lg flex items-center justify-center shadow-md">
                  <i className="fas fa-users text-purple-700"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-blue-100 via-cyan-50 to-sky-100 border border-blue-300 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-tv text-blue-700"></i>
                    <span className="text-sm font-medium text-blue-800">Subscriptions</span>
                  </div>
                  <p className="text-2xl font-bold text-blue-900">{stats.totalSubscriptions}</p>
                  <p className="text-xs text-blue-600 mt-1">active services</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-blue-200 to-cyan-200 rounded-lg flex items-center justify-center shadow-md">
                  <i className="fas fa-calendar text-blue-700"></i>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-br from-green-100 via-emerald-50 to-teal-100 border border-green-300 shadow-lg hover:shadow-xl transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <i className="fas fa-rupee-sign text-green-700"></i>
                    <span className="text-sm font-medium text-green-800">Monthly Spend</span>
                  </div>
                  <p className="text-2xl font-bold text-green-900">{formatCurrency(stats.monthlySpend)}</p>
                  <p className="text-xs text-green-600 mt-1">shared across tribes</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-green-200 to-emerald-200 rounded-lg flex items-center justify-center shadow-md">
                  <i className="fas fa-wallet text-green-700"></i>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - My Tribes */}
          <div className="lg:col-span-2">
            <Card className="bg-gradient-to-br from-white to-purple-50 border border-purple-200 shadow-lg">
              <div className="p-6 border-b border-purple-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-neutral-dark">My Tribes</h2>
                  <div className="flex items-center space-x-2">
                    <Badge variant="secondary" className="bg-purple-100 text-purple-800">{Array.isArray(tribes) ? tribes.length : 0}</Badge>
                    <Button
                      onClick={() => setShowCreateTribe(true)}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                      size="sm"
                    >
                      <i className="fas fa-plus mr-2"></i>Create Tribe
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsTribesCollapsed(!isTribesCollapsed)}
                    >
                      {isTribesCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                    </Button>
                  </div>
                </div>
              </div>
              <CardContent className={`p-6 ${isTribesCollapsed ? 'hidden' : ''}`}>
                {Array.isArray(tribes) && tribes.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {tribes.map((tribe: any) => (
                      <div key={tribe.id} className="p-4 border border-purple-200 rounded-lg hover:bg-purple-50 transition-colors bg-gradient-to-r from-white to-purple-25">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <h3 className="font-semibold text-neutral-dark">{tribe.name}</h3>
                            <p className="text-sm text-gray-600">{tribe.description || 'No description'}</p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="border-purple-300">
                              {Array.isArray(tribe.members) ? tribe.members.length : 0} members
                            </Badge>
                          

<Link href="/tribes">
  <Button 
    size="sm" 
    variant="outline" 
    className="border-purple-300 text-purple-600 hover:bg-purple-50"
  >
    <i className="fas fa-eye mr-1"></i>View Details
  </Button>
</Link>

                          </div>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-4">
                            <span className="text-gray-600">
                              <i className="fas fa-users mr-1"></i>
                              {Array.isArray(tribe.members) ? tribe.members.map((member: any, idx: number) => (
                                <span key={member.id} className="text-xs">
                                  {member.user?.firstName || member.user?.email?.split('@')[0] || 'Member'}
                                  {idx < tribe.members.length - 1 ? ', ' : ''}
                                </span>
                              )) : 'No members'}
                            </span>
                          </div>
                          <span className="text-blue-600 font-medium">
                            <i className="fas fa-tv mr-1"></i>
                            {tribe.subscriptions?.length || 0} subscriptions
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                      <i className="fas fa-users text-purple-600 text-xl"></i>
                    </div>
                    <h3 className="text-lg font-semibold text-neutral-dark mb-2">No Tribes Yet</h3>
                    <p className="text-gray-600 mb-4">You haven't joined any tribes yet.</p>
                    <Button
                      onClick={() => setShowCreateTribe(true)}
                      variant="outline"
                      className="text-purple-600 border-purple-600 hover:bg-purple-50"
                    >
                      Create Your First Tribe
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Payment Summary */}
          <div>
            <Card className="bg-gradient-to-br from-white to-green-50 border border-green-200 shadow-lg">
              <div className="p-6 border-b border-green-100">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-neutral-dark">Payment Summary</h2>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsPaymentSummaryCollapsed(!isPaymentSummaryCollapsed)}
                  >
                    {isPaymentSummaryCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                  </Button>
                </div>
              </div>
              <CardContent className={`p-6 space-y-4 ${isPaymentSummaryCollapsed ? 'hidden' : ''}`}>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">With Sharing (Split Cost)</span>
                  <span className="font-semibold">{formatCurrency(stats.monthlySpend)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Without Sharing (Full Price)</span>
                  <span className="font-semibold">{formatCurrency(stats.monthlyWithoutSharing)}</span>
                </div>
                <hr className="border-gray-200" />
                <div className="flex justify-between items-center">
                  <span className="text-yellow-600 font-medium">You Save</span>
                  <span className="text-yellow-600 font-bold">{formatCurrency(monthlySavings)}</span>
                </div>
                <div className="bg-gradient-to-br from-green-100 to-emerald-100 p-4 rounded-lg border border-green-200">
                  <div className="text-center">
                    <p className="text-green-800 font-semibold mb-1">Annual Savings with Sttribe</p>
                    <p className="text-2xl font-bold text-green-900">{formatCurrency(monthlySavings * 12)}</p>
                    <p className="text-sm text-green-700">Save up to 60% by sharing subscriptions</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Active Subscriptions Section */}
        <div className="mt-8">
          <Card className="bg-gradient-to-br from-white to-blue-50 border border-blue-200 shadow-lg">
            <div className="p-6 border-b border-blue-100">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-semibold text-neutral-dark">Active Subscriptions</h2>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-800">{Array.isArray(subscriptions) ? subscriptions.length : 0}</Badge>
                </div>
                <div className="flex items-center space-x-2">
                  <Button
                    onClick={() => setShowMultiPlatformPurchase(true)}
                    className="bg-blue-500 hover:bg-blue-600 text-white"
                    size="sm"
                  >
                    <i className="fas fa-plus mr-2"></i>Add Subscription
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsSubscriptionsCollapsed(!isSubscriptionsCollapsed)}
                  >
                    {isSubscriptionsCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                  </Button>
                </div>
              </div>
            </div>
            <CardContent className={`p-6 ${isSubscriptionsCollapsed ? 'hidden' : ''}`}>
              {Array.isArray(subscriptions) && subscriptions.length > 0 ? (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {subscriptions.map((subscription: any) => (
                    <div key={subscription.id} className="p-4 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors bg-gradient-to-r from-white to-blue-25">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <i className="fas fa-tv text-white text-lg"></i>
                          </div>
                          <div>
                            <h3 className="font-semibold text-neutral-dark">{subscription.ottService?.name || 'Unknown Service'}</h3>
                            <p className="text-sm text-gray-600">{subscription.ottService?.plan || 'Standard Plan'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-green-600">{formatCurrency(subscription.cost || 0)}/month</p>
                          <p className="text-xs text-gray-500">Shared cost</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">
                          <i className="fas fa-users mr-1"></i>
                          {subscription.tribeMembers || 1} members
                        </span>
                        <span className="text-blue-600 font-medium">
                          <i className="fas fa-calendar mr-1"></i>
                          Active
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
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
              )}
            </CardContent>
          </Card>
        </div>



        {/* Dialogs */}
        {showCreateTribe && <CreateTribeDialog open={showCreateTribe} onOpenChange={setShowCreateTribe} />}
        {showMultiPlatformPurchase && (
          <MultiPlatformPurchaseDialog 
            open={showMultiPlatformPurchase} 
            onOpenChange={setShowMultiPlatformPurchase} 
            mode="buy" 
          />
        )}
        {showAddSubscription && <AddSubscriptionDialog open={showAddSubscription} onOpenChange={setShowAddSubscription} />}
        <Footer />
      </div>
    </div>
  );
}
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
  const { tribes, setTribes, fetchTribes } = useTribeStore();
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


  useEffect(() => {

  }, [tribes])

  useEffect(() => {
    fetchTribes()
  }, [])

  // Calculate savings (what you would pay individually minus what you actually pay with sharing)
  // Ensure savings are never negative - if shared cost is higher, show 0 savings
  const monthlySavings = Math.max(0, stats.monthlyWithoutSharing - stats.monthlySpend);

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString()}`;
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
      <Navigation />

      <div className="container mx-auto px-4 py-6 sm:py-8">
        {/* Header - Professional with Gradient */}
        <div className="mb-8 text-center sm:text-left">
          <div className="inline-flex items-center gap-3 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 shadow-lg mb-6">
            <div className="w-3 h-3 bg-green-400 rounded-full"></div>
            <span className="text-sm font-semibold text-white/90">Dashboard Active</span>
            <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Welcome back, <span className="bg-gradient-to-r from-cyan-300 to-blue-300 bg-clip-text text-transparent">{(user as any)?.firstName || 'there'}!</span> 👋
          </h1>
          <p className="text-lg text-white/80 max-w-2xl bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            Revolutionize your streaming experience - share smarter, save bigger with your tribes
          </p>
        </div>

        {/* Stats Cards - Professional with Gradient Borders */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          <div className="bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl p-1 shadow-xl">
            <div className="bg-slate-900 rounded-xl p-6 h-full">
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                    <i className="fas fa-piggy-bank text-white text-xl"></i>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{formatCurrency(monthlySavings)}</p>
                  <p className="text-amber-300 font-semibold text-sm">Monthly Savings</p>
                  <p className="text-amber-400/70 text-xs mt-2">vs {formatCurrency(stats.monthlyWithoutSharing)} solo</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl p-1 shadow-xl">
            <div className="bg-slate-900 rounded-xl p-6 h-full">
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                    <i className="fas fa-users text-white text-xl"></i>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats.activeTribes}</p>
                  <p className="text-blue-300 font-semibold text-sm">Active Tribes</p>
                  <p className="text-blue-400/70 text-xs mt-2">powering your savings</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl p-1 shadow-xl">
            <div className="bg-slate-900 rounded-xl p-6 h-full">
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-14 h-14 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                    <i className="fas fa-tv text-white text-xl"></i>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{stats.totalSubscriptions}</p>
                  <p className="text-emerald-300 font-semibold text-sm">Subscriptions</p>
                  <p className="text-emerald-400/70 text-xs mt-2">active services</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-br from-violet-500 to-purple-500 rounded-2xl p-1 shadow-xl">
            <div className="bg-slate-900 rounded-xl p-6 h-full">
              <div className="flex items-start justify-between">
                <div>
                  <div className="w-14 h-14 bg-gradient-to-br from-violet-500 to-purple-500 rounded-2xl flex items-center justify-center shadow-lg mb-4">
                    <i className="fas fa-wallet text-white text-xl"></i>
                  </div>
                  <p className="text-3xl font-bold text-white mb-2">{formatCurrency(stats.monthlySpend)}</p>
                  <p className="text-violet-300 font-semibold text-sm">Monthly Spend</p>
                  <p className="text-violet-400/70 text-xs mt-2">shared smartly</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Left Column - My Tribes */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-cyan-500/30 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-cyan-500/20 bg-gradient-to-r from-cyan-500/10 to-blue-500/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl flex items-center justify-center shadow-md">
                      <i className="fas fa-users text-white text-lg"></i>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">My Tribes</h2>
                      <p className="text-cyan-300 text-sm">Your subscription squads</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge className="bg-cyan-500 text-slate-900 font-bold border-0 px-3 py-1">
                      {Array.isArray(tribes) ? tribes.length : 0}
                    </Badge>
                    <Button
                      onClick={() => setShowCreateTribe(true)}
                      className="bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-bold shadow-md"
                      size="sm"
                    >
                      <i className="fas fa-plus mr-2"></i>CREATE
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setIsTribesCollapsed(!isTribesCollapsed)}
                      className="text-white hover:bg-white/10 border border-white/20"
                    >
                      {isTribesCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                    </Button>
                  </div>
                </div>
              </div>
              <div className={`p-6 ${isTribesCollapsed ? 'hidden' : ''}`}>
                {Array.isArray(tribes) && tribes.length > 0 ? (
                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {tribes.map((tribe: any) => (
                      <div
                        key={tribe.id}
                        className="group p-5 bg-slate-800/50 border border-cyan-500/20 rounded-xl hover:border-cyan-400/50 hover:bg-slate-800/70 transition-all"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-3">
                              <h3 className="text-xl font-bold text-white group-hover:text-cyan-300">
                                {tribe.name}
                              </h3>
                              <Badge className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white border-0">
                                {Array.isArray(tribe.members) ? tribe.members.length : 0} members
                              </Badge>
                            </div>
                            <p className="text-slate-300 group-hover:text-white">
                              {tribe.description || 'Ready to stream and save!'}
                            </p>
                          </div>
                          <Link href="/tribes">
                            <Button
                              size="sm"
                              className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold border-0 shadow-md"
                            >
                              <i className="fas fa-arrow-right mr-1"></i>VIEW
                            </Button>
                          </Link>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <div className="flex items-center gap-4">
                            <span className="text-cyan-300 flex items-center gap-2 font-medium">
                              <i className="fas fa-user-friends text-cyan-400"></i>
                              {Array.isArray(tribe.members) ? tribe.members.slice(0, 2).map((member: any, idx: number) => (
                                <span key={member.id} className="text-xs font-semibold">
                                  {member.user?.firstName || member.user?.email?.split('@')[0] || 'Member'}
                                  {idx < Math.min(tribe.members.length, 2) - 1 ? ', ' : ''}
                                  {tribe.members.length > 2 && ` +${tribe.members.length - 2}`}
                                </span>
                              )) : 'No members'}
                            </span>
                          </div>
                          <span className="text-amber-300 font-bold flex items-center gap-2">
                            <i className="fas fa-tv text-amber-400"></i>
                            {tribe.subscriptions?.length || 0} SUBS
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                      <i className="fas fa-users text-white text-2xl"></i>
                    </div>
                    <h3 className="text-2xl font-bold text-white mb-3">No Tribes Yet</h3>
                    <p className="text-cyan-300 mb-6 max-w-md mx-auto">
                      Launch your first tribe and start the savings revolution!
                    </p>
                    <Button
                      onClick={() => setShowCreateTribe(true)}
                      className="bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-bold px-6 py-3 shadow-md"
                    >
                      <i className="fas fa-plus mr-3"></i>
                      LAUNCH FIRST TRIBE
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Column - Payment Summary */}
          <div>
            <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-emerald-500/30 shadow-xl overflow-hidden">
              <div className="p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-green-500/10">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-green-500 rounded-xl flex items-center justify-center shadow-md">
                      <i className="fas fa-chart-pie text-white text-lg"></i>
                    </div>
                    <div>
                      <h2 className="text-2xl font-bold text-white">Savings Hub</h2>
                      <p className="text-emerald-300 text-sm">Your financial impact</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsPaymentSummaryCollapsed(!isPaymentSummaryCollapsed)}
                    className="text-white hover:bg-white/10 border border-white/20"
                  >
                    {isPaymentSummaryCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                  </Button>
                </div>
              </div>
              <div className={`p-6 space-y-5 ${isPaymentSummaryCollapsed ? 'hidden' : ''}`}>
                <div className="flex justify-between items-center py-3 px-4 bg-slate-800/50 rounded-lg border border-cyan-500/20">
                  <span className="text-cyan-300 font-medium">With Sharing</span>
                  <span className="font-bold text-white text-lg">{formatCurrency(stats.monthlySpend)}</span>
                </div>
                <div className="flex justify-between items-center py-3 px-4 bg-slate-800/50 rounded-lg border border-blue-500/20">
                  <span className="text-blue-300 font-medium">Without Sharing</span>
                  <span className="font-bold text-white text-lg">{formatCurrency(stats.monthlyWithoutSharing)}</span>
                </div>
                <div className="h-1 bg-gradient-to-r from-cyan-500 to-emerald-500 rounded-full my-2"></div>
                <div className="flex justify-between items-center py-4 px-4 bg-amber-500/20 rounded-lg border border-amber-500/30">
                  <span className="text-amber-300 font-bold text-lg">YOU SAVE</span>
                  <span className="text-amber-300 font-bold text-2xl">{formatCurrency(monthlySavings)}</span>
                </div>
                <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-6 rounded-xl border border-cyan-400 shadow-lg">
                  <div className="text-center text-white">
                    <p className="font-bold text-lg mb-3">ANNUAL IMPACT</p>
                    <p className="text-3xl font-bold mb-2">{formatCurrency(monthlySavings * 12)}</p>
                    <p className="text-cyan-100 font-medium text-sm">Revolutionary savings unlocked! 🎉</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Active Subscriptions Section */}
        <div>
          <div className="bg-slate-900/80 backdrop-blur-sm rounded-2xl border border-violet-500/30 shadow-xl overflow-hidden">
            <div className="p-6 border-b border-violet-500/20 bg-gradient-to-r from-violet-500/10 to-purple-500/10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-violet-500 to-purple-500 rounded-xl flex items-center justify-center shadow-md">
                    <i className="fas fa-tv text-white text-lg"></i>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Stream Hub</h2>
                    <p className="text-violet-300 text-sm">Active subscriptions</p>
                  </div>
                  <Badge className="bg-violet-500 text-white font-bold border-0">
                    {Array.isArray(subscriptions) ? subscriptions.length : 0}
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    onClick={() => setShowMultiPlatformPurchase(true)}
                    className="bg-violet-500 hover:bg-violet-600 text-white font-bold shadow-md"
                    size="sm"
                  >
                    <i className="fas fa-plus mr-2"></i>ADD
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsSubscriptionsCollapsed(!isSubscriptionsCollapsed)}
                    className="text-white hover:bg-white/10 border border-white/20"
                  >
                    {isSubscriptionsCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                  </Button>
                </div>
              </div>
            </div>
            <div className={`p-6 ${isSubscriptionsCollapsed ? 'hidden' : ''}`}>
              {Array.isArray(subscriptions) && subscriptions.length > 0 ? (
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  {subscriptions.map((subscription: any) => (
                    <div
                      key={subscription.id}
                      className="group p-5 bg-slate-800/50 border border-violet-500/20 rounded-xl hover:border-violet-400/50 hover:bg-slate-800/70 transition-all"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-4">
                          <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center shadow-md">
                            <i className="fas fa-tv text-white text-xl"></i>
                          </div>
                          <div>
                            <h3 className="text-lg font-bold text-white group-hover:text-violet-300">
                              {subscription.ottService?.name || 'Unknown Service'}
                            </h3>
                            <p className="text-slate-300 group-hover:text-white">{subscription.ottService?.plan || 'Premium Plan'}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-emerald-400">{formatCurrency(subscription.cost || 0)}</p>
                          <p className="text-xs text-slate-400 font-medium">shared cost</p>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-cyan-300 font-medium flex items-center gap-2">
                          <i className="fas fa-users text-cyan-400"></i>
                          {subscription.tribeMembers || 1} members secured
                        </span>
                        <span className="text-emerald-400 font-bold flex items-center gap-2">
                          <i className="fas fa-check-circle text-emerald-400"></i>
                          ACTIVE
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-violet-500 to-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg">
                    <i className="fas fa-tv text-white text-2xl"></i>
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-3">Ready to Stream?</h3>
                  <p className="text-violet-300 mb-6 max-w-md mx-auto">
                    Add your first subscription and start the entertainment revolution!
                  </p>
                  <Button
                    onClick={() => setShowMultiPlatformPurchase(true)}
                    className="bg-violet-500 hover:bg-violet-600 text-white font-bold px-6 py-3 shadow-md"
                  >
                    <i className="fas fa-plus mr-3"></i>
                    ADD SUBSCRIPTION
                  </Button>
                </div>
              )}
            </div>
          </div>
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
      </div>
      <Footer />
    </div>
  );
}
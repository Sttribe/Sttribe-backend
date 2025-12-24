import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Badge } from '../components/ui/badge';
import { useToast } from '../hooks/use-toast';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Navigation } from '../components/navigation';
import { Footer } from '../components/footer';
import { apiRequest } from '../lib/queryClient';
import { Smartphone, Tv, Zap, Droplets, Wifi, Shield, CreditCard, GraduationCap, Home, TrendingUp } from 'lucide-react';
import { RechargeServiceCard } from '../components/recharge-service-card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../components/ui/table';
import { useAuth } from '../hooks/useAuth';
import { sub } from 'date-fns';

interface ServiceBucket {
  name: string;
  services: string[];
  description: string;
}

interface OttService {
  id: string;
  name: string;
  provider: string;
  category: string;
}

interface RechargeServices {
  buckets: Record<string, ServiceBucket>;
  ottServices: OttService[];
  categories: Record<string, string[]>;
}

export default function RechargePage() {
  const { toast } = useToast();
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState('mobile');
  const [selectedService, setSelectedService] = useState('');
  const [rechargeForm, setRechargeForm] = useState({
    operator: '',
    number: '',
    amount: '',
    circle: '',
    accountNumber: '',
    serviceType: 'mobile',
    subscriptionId: '',
    othervalue: ""
  });
  const [costBreakdown, setCostBreakdown] = useState<any>(null);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processResult, setProcessResult] = useState<{ type: 'success' | 'error', message: string } | null>(null);

  // Fetch available services
  console.log(rechargeForm, "rechargeForm")
  const { data: services } = useQuery<RechargeServices>({
    queryKey: ['/api/recharge/services'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/recharge/services');
      return response.json();
    }
  });

  // Fetch operators for mobile services
  const { data: operators } = useQuery({
    queryKey: ['/api/recharge/operators/mobile'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/recharge/operators/mobile');
      return response.json();
    },
    enabled: selectedTab === 'mobile'
  });

  // Fetch circles for mobile services
  const { data: circles } = useQuery({
    queryKey: ['/api/recharge/circles/mobile'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/recharge/circles/mobile');
      return response.json();
    },
    enabled: selectedTab === 'mobile'
  });

  // Fetch plans when operator is selected
  const { data: plans } = useQuery({
    queryKey: ['/api/recharge/plans', rechargeForm.operator, selectedTab],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/recharge/plans/${rechargeForm.operator}/${selectedTab}`);
      return response.json();
    },
    enabled: !!rechargeForm.operator && ['mobile', 'dth', 'broadband'].includes(selectedTab),
    onSuccess: (data) => {
      setAvailablePlans(data.plans || []);
    }
  });

  // Calculate cost mutation
  const calculateCostMutation = useMutation({
    mutationFn: async (data: { amount: string; serviceType: string }) => {
      const response = await apiRequest('POST', '/api/recharge/calculate-cost', data);
      return response.json();
    },
    onSuccess: (data) => {
      setCostBreakdown(data);
    }
  });

  // Recharge mutation
  const rechargeMutation = useMutation({
    mutationFn: async (data: any) => {
      let endpoint = '';
      switch (data.serviceType) {
        case 'mobile':
          endpoint = '/api/recharge/mobile';
          break;
        case 'dth':
          endpoint = '/api/recharge/dth';
          break;
        case 'ott':
          endpoint = '/api/recharge/ott-subscription';
          break;
        default:
          endpoint = `/api/recharge/bill/${data.serviceType}`;
      }

      const response = await apiRequest('POST', endpoint, data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Recharge/Payment completed successfully!",
      });
      setRechargeForm({
        operator: '',
        number: '',
        amount: '',
        circle: '',
        accountNumber: '',
        serviceType: 'mobile'
      });
      setCostBreakdown(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Recharge/Payment failed. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Fetch all recharge plans (for every category)
  const { data: rechargePlans, isLoading: isPlansLoading } = useQuery({
    queryKey: ['/api/recharge-plans'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/recharge-plans');
      const data = await response.json();
      return Array.isArray(data) ? data : (data?.plans || []);
    }
  });

  // Calculate cost when amount changes
  useEffect(() => {
    if (rechargeForm.amount && parseFloat(rechargeForm.amount) > 0) {
      calculateCostMutation.mutate({
        amount: rechargeForm.amount,
        serviceType: selectedTab
      });
    }
  }, [rechargeForm.amount, selectedTab]);

  const handleFormChange = (field: string, value: string) => {
    setRechargeForm(prev => ({
      ...prev,
      [field]: value,
      serviceType: selectedTab
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    // 1. Create Razorpay order via backend
    console.log("jjd", rechargeForm)
    try {
      const orderResponse = await apiRequest("POST", "/api/recharge-payment", {
        amount: rechargeForm.amount,
        serviceType: rechargeForm.serviceType,
        operator: rechargeForm.operator,
        number: rechargeForm.number,
        accountNumber: rechargeForm.accountNumber,
        memberId: user?.uid,
        // Add more fields as needed
      });
      const orderData = orderResponse && typeof orderResponse.json === 'function' ? await orderResponse.json() : orderResponse;
      if (orderData.orderId) {
        // 2. Open Razorpay modal
        const options = {
          key: "rzp_live_RPrSOy1pADkWRe",
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Sttribe - Ebirtts Technologies Pvt Ltd",
          description: `Recharge payment for ${rechargeForm.serviceType}`,
          order_id: orderData.orderId,
          handler: async (response: any) => {
            setIsProcessing(true);
            try {
              // 3. Verify payment
              const verifyResponse = await apiRequest("POST", "/api/recharge/razorpay/verify-payment", {
                razorpay_order_id: orderData.orderId,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
                amount: (orderData.amount / 100).toFixed(2),
                serviceType: rechargeForm.serviceType,
                number: rechargeForm.number,
                email: user?.email,
                userId: user?.uid,
                subscriptionId: selectedPlan?.id || rechargeForm.accountNumber
              });
              const verifyData = await verifyResponse.json();

              // 4. Process recharge after successful payment
              let rechargeResponse;
              if (rechargeForm.serviceType === 'mobile') {
                rechargeResponse = await apiRequest("POST", "/api/mobile-recharge", {
                  userId: user?.uid,
                  number: rechargeForm.number,
                  circle: rechargeForm.circle,
                  operator: rechargeForm.operator,
                  amount: rechargeForm.amount,
                  paymentId: verifyData.paymentId
                });
              } else {
                rechargeResponse = await apiRequest("POST", "/api/recharge", {
                  userId: user?.uid,
                  amount: rechargeForm.amount,
                  account: rechargeForm.accountNumber || rechargeForm.number,
                  number: rechargeForm.number || rechargeForm.accountNumber,
                  othervalue: selectedPlan?.othervalue || rechargeForm.serviceType,
                  operator: rechargeForm.operator,
                  paymentId: verifyData.paymentId
                });
              }

              const rechargeData = await rechargeResponse.json();

              if (rechargeData.success) {
                setProcessResult({
                  type: 'success',
                  message: 'Recharge completed successfully! Your account has been recharged.'
                });
              } else {
                setProcessResult({
                  type: 'error',
                  message: rechargeData.message || 'Recharge failed. Please contact support.'
                });
              }

              setSelectedService("");
              setRechargeForm({
                operator: '',
                number: '',
                amount: '',
                circle: '',
                accountNumber: '',
                serviceType: 'mobile',
                subscriptionId: '',
                othervalue: ''
              });
              setSelectedPlan(null);
            } catch (error: any) {
              setProcessResult({
                type: 'error',
                message: error.message || 'Payment verification failed. Please contact support.'
              });
            } finally {
              setIsProcessing(false);
            }
          },
          prefill: {
            name: '',
            email: ''
          },
          theme: {
            color: "#6366f1"
          }
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    } catch (error: any) {
      toast({
        title: "Payment Error",
        description: error.message || "Failed to initiate payment. Please try again.",
        variant: "destructive",
      });
    }
  };

  const getServiceIcon = (service: string) => {
    switch (service) {
      case 'mobile': return <Smartphone className="w-5 h-5" />;
      case 'dth': return <Tv className="w-5 h-5" />;
      case 'electricity': return <Zap className="w-5 h-5" />;
      case 'water': return <Droplets className="w-5 h-5" />;
      case 'broadband': return <Wifi className="w-5 h-5" />;
      case 'insurance': return <Shield className="w-5 h-5" />;
      case 'gas': return <TrendingUp className="w-5 h-5" />;
      case 'education': return <GraduationCap className="w-5 h-5" />;
      case 'housing': return <Home className="w-5 h-5" />;
      default: return <CreditCard className="w-5 h-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-indigo-900 to-slate-900">
      <Navigation />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          {/* <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/10 backdrop-blur-sm rounded-xl border border-white/20 mb-6">
            <div className="w-2 h-2 bg-cyan-400 rounded-full"></div>
            <span className="text-sm font-semibold text-white/90">Recharge & Bills</span>
          </div> */}
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
            Recharge & Bill Payments
          </h1>
          <p className="text-xl text-slate-300 max-w-2xl mx-auto">
            Pay all your bills and recharges in one place. Mobile, DTH, utilities, and more.
          </p>
        </div>

        {/* Service Categories */}
        {services && services.buckets && (
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-layer-group text-white text-sm"></i>
              </div>
              Service Categories
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {Object.entries(services.buckets).map(([key, bucket]: [string, any]) => (
                <div key={key} className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 p-6 shadow-xl hover:shadow-2xl hover:border-cyan-400/50 transition-all duration-300 cursor-pointer">
                  <div className="flex items-center gap-4 mb-4">
                    {getServiceIcon(key)}
                    <h3 className="font-bold text-white text-lg">{bucket.name}</h3>
                  </div>
                  <p className="text-slate-300 text-sm mb-4">{bucket.description}</p>
                  <Badge className="bg-cyan-500/20 text-cyan-300 border-cyan-500/30">
                    {bucket.services.length} Services
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Tabs for Mobile and OTT */}
        <div className="mt-12">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-8 h-8 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center">
              <i className="fas fa-bolt text-white text-sm"></i>
            </div>
            <h2 className="text-2xl font-bold text-white">Quick Recharge</h2>
          </div>

          <div className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 p-2 mb-8 inline-flex">
            <button
              className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center gap-3 ${selectedTab === 'mobile'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              onClick={() => { setSelectedTab('mobile'); setSelectedService(''); setSelectedPlan(null); }}
            >
              <Smartphone className="w-5 h-5" />
              Mobile Recharge
            </button>
            <button
              className={`px-8 py-4 rounded-xl font-bold transition-all duration-300 flex items-center gap-3 ${selectedTab === 'ott'
                ? 'bg-gradient-to-r from-purple-500 to-pink-600 text-white shadow-lg'
                : 'text-slate-300 hover:text-white hover:bg-slate-700/50'
                }`}
              onClick={() => { setSelectedTab('ott'); setSelectedService(''); setSelectedPlan(null); }}
            >
              <Tv className="w-5 h-5" />
              OTT Subscriptions
            </button>
          </div>

          {/* Mobile Recharge Form */}
          {selectedTab === 'mobile' && (
            <div className="max-w-2xl mx-auto bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-cyan-500/30 shadow-2xl p-8">
              <div className="text-center mb-8">
                <div className="w-20 h-20 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Smartphone className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">Mobile Recharge</h3>
                <p className="text-slate-300">Recharge your mobile instantly</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-semibold text-cyan-300 mb-3 block">Select Operator</Label>
                    <Select value={rechargeForm.operator} onValueChange={(value) => handleFormChange('operator', value)}>
                      <SelectTrigger className="h-14 bg-slate-700/50 border-slate-600 text-white">
                        <SelectValue placeholder="Choose your operator" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-600 text-white">
                        {operators?.operators?.map((op: any) => (
                          <SelectItem key={op.OperatorCode} value={op.OperatorCode}>
                            {op.OperatorName}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label className="text-sm font-semibold text-cyan-300 mb-3 block">Select Circle</Label>
                    <Select value={rechargeForm.circle} onValueChange={(value) => handleFormChange('circle', value)}>
                      <SelectTrigger className="h-14 bg-slate-700/50 border-slate-600 text-white">
                        <SelectValue placeholder="Choose your circle" />
                      </SelectTrigger>
                      <SelectContent className="bg-slate-800 border-slate-600 text-white">
                        {circles?.circles?.map((circle: any) => (
                          <SelectItem key={circle.circlecode} value={circle.circlecode}>
                            {circle.circlename}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label className="text-sm font-semibold text-cyan-300 mb-3 block">Mobile Number</Label>
                    <Input
                      className="h-14 bg-slate-700/50 border-slate-600 text-white placeholder-slate-400"
                      value={rechargeForm.number}
                      onChange={e => handleFormChange('number', e.target.value)}
                      placeholder="Enter 10-digit mobile number"
                      maxLength={10}
                      required
                    />
                  </div>

                  <div>
                    <Label className="text-sm font-semibold text-cyan-300 mb-3 block">Recharge Amount</Label>
                    <Input
                      className="h-14 bg-slate-700/50 border-slate-600 text-white placeholder-slate-400"
                      type="number"
                      value={rechargeForm.amount}
                      onChange={e => handleFormChange('amount', e.target.value)}
                      placeholder="Enter amount (₹10 - ₹10000)"
                      min="10"
                      max="10000"
                      required
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  className="w-full h-14 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg transition-all text-lg"
                  disabled={!rechargeForm.operator || !rechargeForm.circle || !rechargeForm.number || !rechargeForm.amount}
                >
                  💳 Pay ₹{rechargeForm.amount || '0'}
                </Button>
              </form>
            </div>
          )}

          {/* OTT Plans */}
          {selectedTab === 'ott' && (
            <div className="space-y-8">
              <div className="text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
                  <Tv className="w-10 h-10 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-2">OTT Subscriptions</h3>
                <p className="text-slate-300">Choose your favorite streaming service</p>
              </div>

              {isPlansLoading ? (
                <div className="flex justify-center items-center py-16">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-cyan-500 border-t-transparent"></div>
                  <span className="ml-4 text-slate-300 text-lg">Loading plans...</span>
                </div>
              ) : rechargePlans?.length > 0 ? (
                <>
                  <div className="space-y-12">
                    {(() => {
                      // Group plans by platform
                      const groupedPlans = rechargePlans
                        .filter((plan: any) => {
                          const servicePlan = plan.service_plan?.toLowerCase() || '';
                          const operatorCode = plan.operator_code?.toLowerCase() || '';

                          const isOTT = servicePlan.includes('hotstar') || servicePlan.includes('amazon') ||
                            servicePlan.includes('sony') || servicePlan.includes('netflix') ||
                            servicePlan.includes('zee') || servicePlan.includes('prime') ||
                            operatorCode.includes('ind');

                          const isMobile = servicePlan.includes('gb/day') || servicePlan.includes('28 days') ||
                            operatorCode === 'jio' || operatorCode === 'airtel' ||
                            operatorCode === 'vi' || operatorCode === 'bsnl';

                          return isOTT && !isMobile;
                        })
                        .reduce((groups: any, plan: any) => {
                          const platform = plan.service_plan?.toLowerCase() || 'other';
                          let platformKey = 'other';

                          if (platform.includes('hotstar')) platformKey = 'hotstar';
                          else if (platform.includes('amazon') || platform.includes('prime')) platformKey = 'amazon';
                          else if (platform.includes('netflix')) platformKey = 'netflix';
                          else if (platform.includes('sony')) platformKey = 'sony';
                          else if (platform.includes('zee')) platformKey = 'zee';
                          else if (platform.includes('jio')) platformKey = 'jio';

                          if (!groups[platformKey]) {
                            groups[platformKey] = [];
                          }
                          groups[platformKey].push(plan);
                          return groups;
                        }, {});

                      // Platform display names
                      const platformNames: Record<string, string> = {
                        hotstar: 'Disney+ Hotstar',
                        amazon: 'Amazon Prime Video',
                        netflix: 'Netflix',
                        sony: 'SonyLIV',
                        zee: 'ZEE5',
                        jio: 'JioCinema',
                        other: 'Other Services'
                      };

                      return Object.entries(groupedPlans).map(([platformKey, plans]: [string, any]) => (
                        <div key={platformKey} className="space-y-6">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                              <Tv className="w-4 h-4 text-white" />
                            </div>
                            <h3 className="text-2xl font-bold text-white">{platformNames[platformKey]}</h3>
                            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 ml-2">
                              {plans.length} plans
                            </Badge>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {plans.map((plan: any, idx: number) => (
                              <div
                                key={idx}
                                className="bg-slate-800/50 backdrop-blur-sm rounded-2xl border border-purple-500/30 shadow-xl hover:shadow-2xl hover:border-purple-400/50 transition-all duration-300 cursor-pointer transform hover:-translate-y-2"
                                onClick={() => {
                                  setSelectedService(plan.service_plan);
                                  setSelectedPlan(plan);
                                  setRechargeForm(prev => ({
                                    ...prev,
                                    operator: plan.operator_code,
                                    amount: plan.amount,
                                    serviceType: plan.service_plan?.toLowerCase() || selectedTab,
                                    subscriptionId: plan.id,
                                    othervalue: plan.othervalue,
                                    accountNumber: ''
                                  }));
                                }}
                              >
                                <div className="p-6 flex flex-col items-center text-center">
                                  <div className="w-16 h-16 bg-slate-700 rounded-xl flex items-center justify-center mb-4 border border-slate-600">
                                    <img src={plan.logo} alt={plan.service_plan} className="h-12 w-12 object-contain" />
                                  </div>
                                  <h3 className="font-bold text-white text-lg mb-2">{plan.service_plan}</h3>
                                  <div className="text-cyan-300 font-bold text-2xl mb-1">₹{plan.amount}</div>
                                  <div className="text-sm text-slate-400 mb-3">{plan.duration}</div>
                                  <div className="text-sm text-slate-300 leading-relaxed">{plan.othervalue}</div>
                                  {selectedPlan?.id === plan.id && (
                                    <div className="mt-3 px-4 py-1 bg-cyan-500/20 text-cyan-300 text-xs font-bold rounded-full border border-cyan-500/30">
                                      Selected
                                    </div>
                                  )}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ));
                    })()}
                  </div>
                </>
              ) : (
                <div className="text-center py-16 bg-slate-800/30 rounded-2xl border border-slate-700">
                  <div className="text-6xl mb-4">📺</div>
                  <div className="text-slate-400 text-lg">No OTT plans available at the moment</div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* OTT Account Details Modal */}
        {selectedService && selectedTab === 'ott' && selectedPlan && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-slate-900 rounded-2xl border border-cyan-500/30 shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-slate-900 rounded-t-2xl border-b border-cyan-500/20 p-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-white">Complete Subscription</h2>
                  <button
                    onClick={() => {
                      setSelectedService('');
                      setSelectedPlan(null);
                      setRechargeForm(prev => ({ ...prev, accountNumber: '' }));
                    }}
                    className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 flex items-center justify-center transition-colors border border-slate-600"
                  >
                    <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className="w-24 h-24 bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-700">
                    <img src={selectedPlan.logo} alt={selectedPlan.service_plan} className="h-16 w-16 object-contain" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-1">{selectedPlan.service_plan}</h3>
                  <p className="text-lg text-cyan-300 font-semibold">₹{selectedPlan.amount} • {selectedPlan.duration}</p>
                  <p className="text-sm text-slate-400 mt-2">{selectedPlan.othervalue}</p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <Label className="text-sm font-semibold text-cyan-300 mb-3 block">
                      {selectedPlan.service_plan?.toLowerCase().includes('netflix') ? '🎥 Netflix Email/Phone' :
                        selectedPlan.service_plan?.toLowerCase().includes('amazon') ? '📦 Amazon Account Email/Phone' :
                          selectedPlan.service_plan?.toLowerCase().includes('hotstar') ? '⭐ Hotstar Email/Phone' :
                            selectedPlan.service_plan?.toLowerCase().includes('jio') ? '📱 JioCinema Phone Number' :
                              selectedPlan.service_plan?.toLowerCase().includes('zee') ? '🎨 Zee5 Email/Phone' :
                                selectedPlan.service_plan?.toLowerCase().includes('sony') ? '🎦 SonyLIV Email/Phone' :
                                  '📱 Account Email/Phone Number'}
                    </Label>
                    <Input
                      className="h-14 text-lg bg-slate-800 border-2 border-slate-600 focus:border-cyan-500 text-white rounded-xl"
                      value={rechargeForm.accountNumber}
                      onChange={e => handleFormChange('accountNumber', e.target.value)}
                      placeholder={selectedPlan.service_plan?.toLowerCase().includes('jio') ? 'Enter phone number' : 'Enter email or phone number'}
                      required
                      autoFocus
                    />
                    <p className="text-xs text-slate-400 mt-2 px-1">
                      📝 Enter the {selectedPlan.service_plan?.toLowerCase().includes('jio') ? 'phone number' : 'email or phone number'} associated with your {selectedPlan.service_plan} account
                    </p>
                  </div>

                  <div className="bg-gradient-to-r from-cyan-500/10 to-purple-500/10 rounded-xl p-5 border border-cyan-500/20">
                    <h4 className="font-semibold text-white mb-3 flex items-center gap-2">
                      <i className="fas fa-receipt text-cyan-400"></i>
                      Order Summary
                    </h4>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300">Service</span>
                        <span className="font-medium text-white">{selectedPlan.service_plan}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-slate-300">Duration</span>
                        <span className="font-medium text-white">{selectedPlan.duration}</span>
                      </div>
                      <div className="border-t border-cyan-500/20 pt-3 mt-3">
                        <div className="flex justify-between items-center">
                          <span className="text-lg font-semibold text-white">Total Amount</span>
                          <span className="text-2xl font-bold text-cyan-400">₹{selectedPlan.amount}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      type="button"
                      onClick={() => {
                        setSelectedService('');
                        setSelectedPlan(null);
                        setRechargeForm(prev => ({ ...prev, accountNumber: '' }));
                      }}
                      className="flex-1 h-14 bg-slate-700 hover:bg-slate-600 text-slate-300 font-semibold rounded-xl transition-all border border-slate-600"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      className="flex-2 h-14 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-bold rounded-xl shadow-lg transition-all"
                      disabled={!rechargeForm.accountNumber}
                    >
                      🎬 Subscribe Now
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Popular OTT Services */}
        {services && (
          <div className="mt-16">
            <h2 className="text-2xl font-bold text-white mb-8 flex items-center gap-3">
              <div className="w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-600 rounded-lg flex items-center justify-center">
                <i className="fas fa-star text-white text-sm"></i>
              </div>
              Popular OTT Subscriptions
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {services.ottServices.slice(0, 12).map((service) => (
                <RechargeServiceCard
                  key={service.id}
                  service={service}
                  onSelect={(selectedService) => {
                    setSelectedTab('ott');
                    setSelectedService(selectedService.id);
                    document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Loading Modal */}
      {isProcessing && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl border border-cyan-500/30 p-8 max-w-sm mx-4 text-center shadow-2xl">
            <div className="animate-spin rounded-full h-16 w-16 border-4 border-cyan-500 border-t-transparent mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-white mb-2">Processing Recharge</h3>
            <p className="text-slate-300">Please wait while we process your recharge...</p>
          </div>
        </div>
      )}

      {/* Result Modal */}
      {processResult && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-slate-900 rounded-2xl border border-cyan-500/30 p-8 max-w-sm mx-4 text-center shadow-2xl">
            <div className={`w-20 h-20 mx-auto mb-4 rounded-2xl flex items-center justify-center ${processResult.type === 'success' ? 'bg-emerald-500/20 border-emerald-500/30' : 'bg-red-500/20 border-red-500/30'
              } border`}>
              {processResult.type === 'success' ? (
                <svg className="w-10 h-10 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              ) : (
                <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              )}
            </div>
            <h3 className={`text-xl font-bold mb-2 ${processResult.type === 'success' ? 'text-emerald-400' : 'text-red-400'
              }`}>
              {processResult.type === 'success' ? 'Success!' : 'Failed!'}
            </h3>
            <p className="text-slate-300 mb-6">{processResult.message}</p>
            <Button
              onClick={() => setProcessResult(null)}
              className={`w-full h-12 ${processResult.type === 'success'
                ? 'bg-emerald-500 hover:bg-emerald-600'
                : 'bg-red-500 hover:bg-red-600'
                } text-white border-0`}
            >
              OK
            </Button>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
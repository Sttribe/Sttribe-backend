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
    othervalue:""
  });
  const [costBreakdown, setCostBreakdown] = useState<any>(null);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<any>(null);

  // Fetch available services
  console.log(rechargeForm,"rechargeForm")
  const { data: services } = useQuery<RechargeServices>({
    queryKey: ['/api/recharge/services'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/recharge/services');
      return response.json();
    }
  });

  // Fetch operators for selected service
  const { data: operators } = useQuery({
    queryKey: ['/api/recharge/operators', selectedTab],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/recharge/operators/${selectedTab}`);
      return response.json();
    },
    enabled: !!selectedTab,
    onSuccess: (data) => {
      console.log('Operators data:', data);
    },
    onError: (error) => {
      console.error('Error fetching operators:', error);
    }
  });

  // Fetch circles for mobile services
  const { data: circles } = useQuery({
    queryKey: ['/api/recharge/circles'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/recharge/circles');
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
    console.log("jjd",rechargeForm)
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
          key: "rzp_test_fra3RAroBWpMqJ",
          amount: orderData.amount,
          currency: orderData.currency,
          name: "Sttribe - Ebirtts Technologies Pvt Ltd",
          description: `Recharge payment for ${rechargeForm.serviceType}`,
          order_id: orderData.orderId,
          handler: async (response: any) => {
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
              await apiRequest("POST", "/api/recharge", {
                userId: user?.uid,
                amount: rechargeForm.amount,
                account: rechargeForm.accountNumber || rechargeForm.number,
                number: rechargeForm.number,
                othervalue: selectedPlan?.othervalue || rechargeForm.serviceType,
                operator: rechargeForm.operator,
                paymentId: verifyData.paymentId
              });
              
              toast({
                title: "Payment Successful!",
                description: "Your recharge has been processed successfully.",
              });
              // 4. Call recharge API (if needed, or backend can handle after verification)
              // rechargeMutation.mutate(rechargeForm);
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
              toast({
                title: "Payment verification failed",
                description: error.message || "Please contact support.",
                variant: "destructive",
              });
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
    <div className="mobile-container bg-gray-50">
      <Navigation />
      <div className="max-w-7xl mx-auto mobile-safe-area py-4 sm:py-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-bold text-black mb-4">
            Recharge & Bill Payments
          </h1>
          <p className="text-lg text-gray-600">
            Pay all your bills and recharges in one place. Mobile, DTH, utilities, and more.
          </p>
        </div>

        {/* Service Categories */}
        {services && services.buckets && (
          <div className="mb-8">
            <h2 className="text-2xl font-semibold text-black mb-4">Service Categories</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Object.entries(services.buckets).map(([key, bucket]: [string, any]) => (
                <Card key={key} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center space-x-3 mb-2">
                      {getServiceIcon(key)}
                      <h3 className="font-semibold text-black">{bucket.name}</h3>
                    </div>
                    <p className="text-sm text-gray-600">{bucket.description}</p>
                    <Badge variant="secondary" className="mt-2">
                      {bucket.services.length} Services
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Tabs for Mobile and OTT Plans */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-black mb-4">Recharge Plans</h2>
          <div className="mb-6 flex gap-4">
            <button
              className={`px-4 py-2 rounded font-semibold ${selectedTab === 'mobile' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-black'}`}
              onClick={() => { setSelectedTab('mobile'); setSelectedService(''); }}
            >
              Mobile
            </button>
            <button
              className={`px-4 py-2 rounded font-semibold ${selectedTab === 'ott' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-black'}`}
              onClick={() => { setSelectedTab('ott'); setSelectedService(''); }}
            >
              OTT
            </button>
          </div>
          {isPlansLoading ? (
            <div className="text-gray-500">Loading plans...</div>
          ) : rechargePlans?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {rechargePlans
                .filter((plan: any) => (selectedTab === 'mobile' ? plan.service_plan?.toLowerCase() === 'mobile' : plan.service_plan?.toLowerCase() === 'ott'))
                .map((plan: any, idx: number) => (
                  console.log(plan,"plan"),
                  <Card key={idx} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => {
                    setSelectedService(plan.service_plan);
                    setSelectedPlan(plan);
                    setRechargeForm(prev => ({
                      ...prev,
                      operator: plan.operator_code,
                      amount: plan.amount,
                      serviceType: plan.service_plan?.toLowerCase() || selectedTab,
                      subscriptionId: plan.id,
                      othervalue:plan.othervalue
                    }));
                  }}>
                    <CardContent className="p-4 flex flex-col items-center">
                      <img src={plan.logo} alt={plan.service_plan} className="h-12 mb-2" />
                      <h3 className="font-semibold text-black text-lg mb-1">{plan.service_plan}</h3>
                      <div className="text-blue-600 font-bold text-xl mb-1">₹{plan.amount}</div>
                      <div className="text-xs text-gray-500 mb-2">{plan.duration}</div>
                      <div className="text-sm text-gray-700 text-center mb-2">{plan.othervalue}</div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          ) : (
            <div className="text-gray-500">No plans found.</div>
          )}
        </div>

        {/* After plan selection, show input for number/email and payment button */}
        {selectedService && (
          <div className="mt-8 max-w-md mx-auto bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">Enter your {selectedTab === 'ott' ? 'Account ID/Email' : 'Mobile Number'}</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                id="number"
                value={selectedTab === 'ott' ? rechargeForm.accountNumber : rechargeForm.number}
                onChange={e => handleFormChange(selectedTab === 'ott' ? 'accountNumber' : 'number', e.target.value)}
                placeholder={selectedTab === 'ott' ? 'Enter account ID or email' : 'Enter mobile number'}
                required
              />
              <Button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700"
                disabled={rechargeMutation.isPending || !(selectedTab === 'ott' ? rechargeForm.accountNumber : rechargeForm.number)}
              >
                {rechargeMutation.isPending ? 'Processing...' : `Pay ₹${rechargeForm.amount}`}
              </Button>
            </form>
          </div>
        )}

        {/* Recharge Plans Section (all categories) */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-black mb-4">Recharge Plans</h2>
          {isPlansLoading ? (
            <div className="text-gray-500">Loading plans...</div>
          ) : rechargePlans?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {rechargePlans.map((plan: any, idx: number) => (
                <Card key={idx} className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => {
                  setSelectedTab(plan.service_plan?.toLowerCase() || 'ott');
                  setSelectedService(plan.service_plan);
                  setSelectedPlan(plan);
                  setRechargeForm(prev => ({
                    ...prev,
                    operator: plan.operator_code,
                    amount: plan.amount,
                    serviceType: plan.service_plan?.toLowerCase() || 'ott',
                    subscriptionId: plan.id,
                    othervalue: plan.othervalue
                  }));
                  // Scroll to form
                  document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  <CardContent className="p-4 flex flex-col items-center">
                    <img src={plan.logo} alt={plan.service_plan} className="h-12 mb-2" />
                    <h3 className="font-semibold text-black text-lg mb-1">{plan.service_plan}</h3>
                    <div className="text-blue-600 font-bold text-xl mb-1">₹{plan.amount}</div>
                    <div className="text-xs text-gray-500 mb-2">{plan.duration}</div>
                    <div className="text-sm text-gray-700 text-center mb-2">{plan.othervalue}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-gray-500">No plans found.</div>
          )}
        </div>

        {/* Popular OTT Services */}
        {services && (
          <div className="mt-12">
            <h2 className="text-2xl font-semibold text-black mb-6">Popular OTT Subscriptions</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {services.ottServices.slice(0, 12).map((service) => (
                <RechargeServiceCard
                  key={service.id}
                  service={service}
                  onSelect={(selectedService) => {
                    setSelectedTab('ott');
                    setSelectedService(selectedService.id);
                    // Scroll to form
                    document.querySelector('form')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                />
              ))}
            </div>
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}
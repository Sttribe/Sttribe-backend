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
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState('mobile');
  const [selectedService, setSelectedService] = useState('');
  const [rechargeForm, setRechargeForm] = useState({
    operator: '',
    number: '',
    amount: '',
    circle: '',
    accountNumber: '',
    serviceType: 'mobile'
  });
  const [costBreakdown, setCostBreakdown] = useState<any>(null);
  const [availablePlans, setAvailablePlans] = useState<any[]>([]);

  // Fetch available services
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    rechargeMutation.mutate(rechargeForm);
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

        {/* Recharge & Payment Form */}
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle className="text-black">Make Payment</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs value={selectedTab} onValueChange={setSelectedTab}>
              <TabsList className="grid w-full grid-cols-3 lg:grid-cols-9 gap-1">
                <TabsTrigger value="mobile" className="text-xs">Mobile</TabsTrigger>
                <TabsTrigger value="dth" className="text-xs">DTH</TabsTrigger>
                <TabsTrigger value="electricity" className="text-xs">Electricity</TabsTrigger>
                <TabsTrigger value="gas" className="text-xs">Gas</TabsTrigger>
                <TabsTrigger value="water" className="text-xs">Water</TabsTrigger>
                <TabsTrigger value="broadband" className="text-xs">Broadband</TabsTrigger>
                <TabsTrigger value="insurance" className="text-xs">Insurance</TabsTrigger>
                <TabsTrigger value="landline" className="text-xs">Landline</TabsTrigger>
                <TabsTrigger value="ott" className="text-xs">OTT</TabsTrigger>
              </TabsList>

              <TabsContent value={selectedTab} className="mt-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Operator Selection */}
                    <div>
                      <Label htmlFor="operator">Operator/Provider</Label>
                      <Select onValueChange={(value) => handleFormChange('operator', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select operator" />
                        </SelectTrigger>
                        <SelectContent>
                          {operators?.data?.length > 0 ? (
                            operators.data.map((operator: any) => (
                              <SelectItem key={operator.code} value={operator.code}>
                                <div className="flex flex-col">
                                  <span className="font-medium">{operator.name}</span>
                                  {operator.state && <span className="text-xs text-gray-500">{operator.state}</span>}
                                  {operator.company && <span className="text-xs text-gray-500">{operator.company}</span>}
                                  {operator.type && <span className="text-xs text-blue-600">{operator.type}</span>}
                                </div>
                              </SelectItem>
                            ))
                          ) : (
                            services?.categories[selectedTab]?.map((operator) => (
                              <SelectItem key={operator} value={operator}>
                                {operator}
                              </SelectItem>
                            )) || (
                              <SelectItem value="loading" disabled>
                                Loading operators...
                              </SelectItem>
                            )
                          )}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Circle (for mobile only) */}
                    {selectedTab === 'mobile' && (
                      <div>
                        <Label htmlFor="circle">Circle</Label>
                        <Select onValueChange={(value) => handleFormChange('circle', value)}>
                          <SelectTrigger>
                            <SelectValue placeholder="Select circle" />
                          </SelectTrigger>
                          <SelectContent>
                            {circles?.data?.length > 0 ? (
                              circles.data.map((circle: any) => (
                                <SelectItem key={circle.code} value={circle.code}>
                                  <div className="flex justify-between w-full">
                                    <span>{circle.name}</span>
                                    <span className="text-xs text-gray-500">{circle.region}</span>
                                  </div>
                                </SelectItem>
                              ))
                            ) : (
                              <SelectItem value="loading" disabled>
                                Loading circles...
                              </SelectItem>
                            )}
                          </SelectContent>
                        </Select>
                      </div>
                    )}

                    {/* Mobile Number / Account Number */}
                    <div>
                      <Label htmlFor="number">
                        {selectedTab === 'mobile' || selectedTab === 'dth' ? 'Mobile/DTH Number' : 
                         selectedTab === 'ott' ? 'Account ID/Email' : 'Account Number'}
                      </Label>
                      <Input
                        id="number"
                        value={selectedTab === 'mobile' || selectedTab === 'dth' ? rechargeForm.number : rechargeForm.accountNumber}
                        onChange={(e) => handleFormChange(
                          selectedTab === 'mobile' || selectedTab === 'dth' ? 'number' : 'accountNumber', 
                          e.target.value
                        )}
                        placeholder={selectedTab === 'mobile' ? "Enter mobile number" : 
                                   selectedTab === 'ott' ? "Enter account ID or email" : "Enter account number"}
                        required
                      />
                    </div>

                    {/* Amount */}
                    <div>
                      <Label htmlFor="amount">Amount (₹)</Label>
                      <Input
                        id="amount"
                        type="number"
                        value={rechargeForm.amount}
                        onChange={(e) => handleFormChange('amount', e.target.value)}
                        placeholder="Enter amount"
                        min="1"
                        required
                      />
                    </div>
                  </div>

                  {/* Available Plans */}
                  {availablePlans.length > 0 && (
                    <div className="mt-6">
                      <Label>Popular Plans for {rechargeForm.operator}</Label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 mt-3">
                        {availablePlans.slice(0, 6).map((plan, index) => (
                          <div
                            key={index}
                            className="border rounded-lg p-3 cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                            onClick={() => handleFormChange('amount', plan.amount.toString())}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <span className="font-semibold text-lg">₹{plan.amount}</span>
                              {plan.validity && (
                                <Badge variant="outline" className="text-xs">
                                  {plan.validity}
                                </Badge>
                              )}
                            </div>
                            {plan.data && (
                              <div className="text-sm text-gray-600 mb-1">
                                Data: {plan.data}
                              </div>
                            )}
                            {plan.channels && (
                              <div className="text-sm text-gray-600 mb-1">
                                {plan.channels}
                              </div>
                            )}
                            {plan.speed && (
                              <div className="text-sm text-gray-600 mb-1">
                                Speed: {plan.speed}
                              </div>
                            )}
                            <div className="text-xs text-gray-500">
                              {plan.description}
                            </div>
                          </div>
                        ))}
                      </div>
                      {availablePlans.length > 6 && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="mt-3 w-full"
                          onClick={() => setAvailablePlans(plans?.plans || [])}
                        >
                          View All {availablePlans.length} Plans
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Cost Breakdown */}
                  {costBreakdown && (
                    <Card className="bg-blue-50 border-blue-200">
                      <CardContent className="p-4">
                        <h3 className="font-semibold text-black mb-3">Cost Breakdown</h3>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Base Amount:</span>
                            <span>₹{costBreakdown.baseAmount}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Platform Fee:</span>
                            <span>₹{costBreakdown.platformFee.toFixed(2)}</span>
                          </div>
                          <div className="flex justify-between font-semibold border-t pt-2">
                            <span>Total Amount:</span>
                            <span>₹{costBreakdown.totalAmount.toFixed(2)}</span>
                          </div>
                          <div className="text-xs text-gray-600">
                            Category: {costBreakdown.category}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  )}

                  {/* Submit Button */}
                  <Button 
                    type="submit" 
                    className="w-full bg-blue-600 hover:bg-blue-700"
                    disabled={rechargeMutation.isPending || !rechargeForm.operator || !rechargeForm.amount}
                  >
                    {rechargeMutation.isPending ? 'Processing...' : `Pay ₹${costBreakdown?.totalAmount?.toFixed(2) || rechargeForm.amount || '0'}`}
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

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
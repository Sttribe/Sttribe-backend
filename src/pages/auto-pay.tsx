import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Switch } from "../components/ui/switch";
import { Badge } from "../components/ui/badge";
import { Navigation } from "../components/navigation";
import { Footer } from "../components/footer";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../components/ui/dialog";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { useAuth } from "../hooks/useAuth";
import { CreditCard, Shield, Zap, Calendar, CheckCircle, Settings } from "lucide-react";

export default function AutoPay() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const [showSetupDialog, setShowSetupDialog] = useState(false);

  const { data: autoPayStatus } = useQuery({
    queryKey: ["/api/auto-pay/status"],
    initialData: { enabled: false, nextPayment: null }
  });

  const { data: autoPaySubscriptions = [] } = useQuery({
    queryKey: ["/api/auto-pay/subscriptions"],
    initialData: []
  });

  const { data: paymentMethods = [] } = useQuery({
    queryKey: ["/api/payment-methods"],
    initialData: []
  });

  const { data: userSubscriptions = [] } = useQuery({
    queryKey: ["/api/subscriptions"],
    initialData: []
  });

  const toggleAutoPayMutation = useMutation({
    mutationFn: async (enabled: boolean) => {
      const response = await apiRequest("POST", "/api/auto-pay/toggle", { enabled });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auto-pay/status"] });
      toast({
        title: "Success",
        description: "Auto-pay settings updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update auto-pay settings",
        variant: "destructive",
      });
    },
  });

  const setupAutoPayMutation = useMutation({
    mutationFn: async (subscriptionId: string) => {
      const response = await apiRequest("POST", "/api/auto-pay/setup", { subscriptionId });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auto-pay/subscriptions"] });
      toast({
        title: "Success",
        description: "Auto-pay setup completed!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to setup auto-pay",
        variant: "destructive",
      });
    },
  });

  return (
    <div className="mobile-container bg-gray-50">
      <Navigation />
      
      <main className="max-w-7xl mx-auto mobile-safe-area py-4 sm:py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-dark mb-2">Auto-Pay Management</h1>
          <p className="text-gray-600">Automate your subscription payments for seamless access</p>
        </div>

        {/* Auto-Pay Status Card */}
        <Card className="mb-8">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-neutral-dark mb-2">Master Auto-Pay</h2>
                <p className="text-gray-600">
                  {autoPayStatus?.enabled 
                    ? "Automatic payments are enabled for all your subscriptions" 
                    : "Enable auto-pay to never miss a payment deadline"}
                </p>
              </div>
              <div className="flex items-center space-x-4">
                <Switch
                  checked={autoPayStatus.enabled || false}
                  onCheckedChange={(checked) => toggleAutoPayMutation.mutate(checked)}
                  disabled={toggleAutoPayMutation.isPending}
                />
                <div className="text-right">
                  <Badge variant={autoPayStatus.enabled ? "default" : "secondary"}>
                    {autoPayStatus.enabled ? "Active" : "Inactive"}
                  </Badge>
                  {autoPayStatus.enabled && autoPayStatus.nextPayment && (
                    <p className="text-sm text-gray-600 mt-1">
                      Next payment: {new Date(autoPayStatus.nextPayment).toLocaleDateString()}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Benefits Section */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-clock text-accent text-xl"></i>
              </div>
              <h3 className="font-semibold text-neutral-dark mb-2">Never Miss Payments</h3>
              <p className="text-gray-600 text-sm">
                Automatic payments ensure you always have access to shared credentials
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-shield-alt text-primary text-xl"></i>
              </div>
              <h3 className="font-semibold text-neutral-dark mb-2">Secure Processing</h3>
              <p className="text-gray-600 text-sm">
                All payments are processed securely through Razorpay with bank-level encryption
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 text-center">
              <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                <i className="fas fa-users text-secondary text-xl"></i>
              </div>
              <h3 className="font-semibold text-neutral-dark mb-2">Group Harmony</h3>
              <p className="text-gray-600 text-sm">
                Keeps your tribe happy with consistent payments and uninterrupted service
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Active Auto-Pay Subscriptions */}
        <Card>
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-neutral-dark">Auto-Pay Subscriptions</h2>
              <Button 
                onClick={() => setShowSetupDialog(true)}
                className="bg-green-500 hover:bg-green-600 text-white"
                disabled={!autoPayStatus.enabled}
              >
                <i className="fas fa-plus mr-2"></i>Setup Auto-Pay
              </Button>
            </div>
          </div>
          <CardContent className="p-6">
            {autoPaySubscriptions.length === 0 ? (
              <div className="text-center py-8">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <i className="fas fa-credit-card text-primary text-2xl"></i>
                </div>
                <h3 className="text-lg font-semibold text-neutral-dark mb-2">No Auto-Pay Setup</h3>
                <p className="text-gray-600 mb-4">
                  {autoPayStatus?.enabled 
                    ? "Setup auto-pay for your subscriptions to get started"
                    : "Enable auto-pay first to setup automatic payments"}
                </p>
                {autoPayStatus?.enabled && (
                  <Button onClick={() => setShowSetupDialog(true)}>
                    Setup Your First Auto-Pay
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                {autoPaySubscriptions.map((autoPay: any) => (
                  <div key={autoPay.id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div 
                          className="w-12 h-12 rounded-lg flex items-center justify-center"
                          style={{ backgroundColor: autoPay.subscription.ottService.color }}
                        >
                          <i className={`${autoPay.subscription.ottService.iconClass} text-white text-lg`}></i>
                        </div>
                        <div>
                          <h3 className="font-semibold text-neutral-dark">
                            {autoPay.subscription.ottService.name}
                          </h3>
                          <p className="text-sm text-gray-600">
                            {autoPay.subscription.tribe.name}
                          </p>
                          <p className="text-sm text-accent font-medium">
                            ₹{autoPay.monthlyAmount}/month
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge variant={autoPay.isActive ? "default" : "secondary"}>
                          {autoPay.isActive ? "Active" : "Paused"}
                        </Badge>
                        <p className="text-sm text-gray-600 mt-1">
                          Next: {new Date(autoPay.nextPaymentDate).toLocaleDateString()}
                        </p>
                        <Button variant="outline" size="sm" className="mt-2">
                          <i className="fas fa-cog mr-1"></i>Manage
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Methods */}
        <Card className="mt-8">
          <div className="p-6 border-b border-gray-100">
            <h2 className="text-xl font-semibold text-neutral-dark">Payment Methods</h2>
          </div>
          <CardContent className="p-6">
            {paymentMethods.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-gray-600 mb-4">No payment methods added yet</p>
                <Button variant="outline">
                  <i className="fas fa-credit-card mr-2"></i>Add Payment Method
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                {paymentMethods.map((method: any) => (
                  <div key={method.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <i className="fas fa-credit-card text-gray-400"></i>
                      <div>
                        <p className="font-medium">**** **** **** {method.last4}</p>
                        <p className="text-sm text-gray-600">{method.brand} • Expires {method.exp_month}/{method.exp_year}</p>
                      </div>
                    </div>
                    {method.isDefault && (
                      <Badge variant="default">Default</Badge>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      {/* Setup Dialog */}
      <Dialog open={showSetupDialog} onOpenChange={setShowSetupDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Setup Auto-Pay for Subscription</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-gray-600 mb-4">
              Choose a subscription to setup automatic payments:
            </p>
            <div className="space-y-2">
              {userSubscriptions && userSubscriptions.length > 0 ? (
                userSubscriptions
                  .filter((sub: any) => !autoPaySubscriptions.find((autoPay: any) => autoPay.subscriptionId === sub.id))
                  .map((subscription: any) => (
                    <Button 
                      key={subscription.id}
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => {
                        setupAutoPayMutation.mutate(subscription.id);
                        setShowSetupDialog(false);
                      }}
                      disabled={setupAutoPayMutation.isPending}
                    >
                      <div 
                        className="w-6 h-6 rounded mr-3 flex items-center justify-center"
                        style={{ backgroundColor: subscription.ottService?.color || '#6B73FF' }}
                      >
                        <i className={`${subscription.ottService?.iconClass || 'fas fa-play'} text-white text-sm`}></i>
                      </div>
                      {subscription.ottService?.name} - {subscription.tribe?.name}
                      <div className="ml-auto text-sm text-gray-500">
                        ₹{Math.round((parseFloat(subscription.ottService?.monthlyPrice || '0') * 1.09) / (subscription.tribe?.members?.length || 1))}/month
                      </div>
                    </Button>
                  ))
              ) : (
                <div className="text-center py-6">
                  <p className="text-gray-600">No subscriptions available for auto-pay setup</p>
                  <p className="text-sm text-gray-500 mt-2">Create or join a subscription first</p>
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <Footer />
    </div>
  );
}
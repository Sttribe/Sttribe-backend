import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { formatCurrency } from "../lib/utils";
import { CreditCard, Lock } from "lucide-react";

interface CredentialsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscriptionId: string;
}

export function CredentialsDialog({ open, onOpenChange, subscriptionId }: CredentialsDialogProps) {
  const [showPassword, setShowPassword] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: subscription, error } = useQuery({
    queryKey: ["/api/subscriptions", subscriptionId],
    enabled: !!subscriptionId,
    retry: false,
  });

  const credentials = subscription && typeof subscription === 'object' ? {
    email: (subscription as any).email || 'Not available',
    password: (subscription as any).password || 'Not available'
  } : null;

  // Get user's payment information for this subscription
  const { data: userPayments } = useQuery({
    queryKey: ["/api/payments/upcoming"],
    enabled: !!subscriptionId,
  });

  const pendingPayment = Array.isArray(userPayments) 
    ? userPayments.find((payment: any) => 
        payment.subscription?.id === subscriptionId && payment.status === "pending"
      )
    : null;

  // Test payment mutation
  const testPaymentMutation = useMutation({
    mutationFn: async () => {
      if (!pendingPayment) throw new Error("No pending payment found");
      
      const response = await apiRequest("POST", "/api/payments/complete-test", {
        paymentId: pendingPayment.id,
        amount: pendingPayment.amount
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Test Payment Completed!",
        description: "You can now view the subscription credentials."
      });
      // Refresh credentials and payments
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions", subscriptionId] });
      queryClient.invalidateQueries({ queryKey: ["/api/payments/upcoming"] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Payment Failed",
        description: error.message || "Failed to complete test payment",
        variant: "destructive"
      });
    }
  });

  const copyToClipboard = (text: string, type: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: `${type} copied to clipboard`,
    });
  };

  if (!subscriptionId) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Subscription Credentials</DialogTitle>
          <DialogDescription>
            View your subscription login details. Payment is required to access credentials.
          </DialogDescription>
        </DialogHeader>
        
        {error ? (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5 text-amber-600" />
              <p className="text-sm text-amber-800 font-medium">
                {pendingPayment ? "Payment Required to View Credentials" : "Credentials Available"}
              </p>
            </div>
            {pendingPayment ? (
              <div className="space-y-3">
                <p className="text-sm text-amber-700">
                  Complete your payment of {formatCurrency(parseFloat(pendingPayment.amount))} to access the subscription credentials.
                </p>
                <Button 
                  onClick={() => testPaymentMutation.mutate()}
                  disabled={testPaymentMutation.isPending}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  <CreditCard className="w-4 h-4 mr-2" />
                  {testPaymentMutation.isPending ? "Processing..." : `Pay ${formatCurrency(parseFloat(pendingPayment.amount))}`}
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <p className="text-sm text-amber-700">
                  This subscription uses demonstration data. In the live environment, actual OTT platform credentials will be displayed here after payment confirmation.
                </p>
                <div className="bg-white border rounded p-3">
                  <p className="text-xs text-gray-600 font-medium">Demo Credentials:</p>
                  <p className="text-sm">Email: demo@example.com</p>
                  <p className="text-sm">Password: ••••••••</p>
                </div>
              </div>
            )}
          </div>
        ) : credentials ? (
          <div className="space-y-4">
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-600">Email</p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => copyToClipboard(credentials?.email || "", "Email")}
                >
                  <i className="fas fa-copy"></i>
                </Button>
              </div>
              <p className="font-mono text-sm text-neutral-dark break-all">
                {credentials?.email || ""}
              </p>
            </div>
            
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-600">Password</p>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    <i className={`fas ${showPassword ? "fa-eye-slash" : "fa-eye"}`}></i>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(credentials?.password || "", "Password")}
                  >
                    <i className="fas fa-copy"></i>
                  </Button>
                </div>
              </div>
              <p className="font-mono text-sm text-neutral-dark break-all">
                {showPassword ? (credentials?.password || "") : "••••••••••••"}
              </p>
            </div>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                <i className="fas fa-exclamation-triangle mr-2"></i>
                Please don't change the password or profile settings.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin w-6 h-6 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

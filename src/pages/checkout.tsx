import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Navigation } from "../components/navigation";

const RazorpayCheckoutForm = ({ amount, paymentIds }: { amount: number; paymentIds: string[] }) => {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleRazorpayPayment = async () => {
    setIsProcessing(true);

    try {
      // Create Razorpay order
      const response = await apiRequest("POST", "/api/create-razorpay-order", {
        amount: amount * 100, // Convert to paise
        currency: 'INR',
        paymentIds: paymentIds
      });

      const orderData = await response.json();

      // Initialize Razorpay checkout
      const options = {
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        order_id: orderData.razorpayOrderId,
        name: "Sttribe - Ebirtts Technologies Pvt Ltd",
        description: "Payment for subscription sharing",
        handler: async function (response: any) {
          try {
            const verifyResponse = await apiRequest("POST", "/api/razorpay/verify-payment", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              paymentIds: paymentIds
            });
            
            const verifyData = await verifyResponse.json();
            
            if (verifyData.success) {
              toast({
                title: "Payment Successful",
                description: "Your payment has been processed successfully!",
              });
              
              // Clear React Query cache to force fresh data fetch
              queryClient.invalidateQueries({ queryKey: ['/api/subscriptions'] });
              queryClient.invalidateQueries({ queryKey: ['/api/payments/upcoming'] });
              queryClient.invalidateQueries({ queryKey: ['/api/dashboard/stats'] });
              
              // Redirect to dashboard after cache invalidation
              setTimeout(() => {
                window.location.href = '/';
              }, 500);
            } else {
              throw new Error("Payment verification failed");
            }
          } catch (error: any) {
            toast({
              title: "Payment Verification Failed",
              description: error.message || "Failed to verify payment",
              variant: "destructive",
            });
          }
        },
        prefill: {
          email: "user@example.com"
        },
        theme: {
          color: "#3B82F6"
        }
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();

    } catch (error: any) {
      toast({
        title: "Payment Setup Failed",
        description: error.message || "Failed to initialize payment",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleRazorpayPayment(); }}>
      <Card className="p-6">
        <CardContent className="space-y-4">
          <div className="text-center">
            <h3 className="text-lg font-semibold mb-2">Payment Amount</h3>
            <p className="text-3xl font-bold text-blue-600">₹{amount.toFixed(2)}</p>
          </div>
          <Button 
            type="submit"
            disabled={isProcessing}
            className="w-full"
          >
            {isProcessing ? "Processing..." : "Pay with Razorpay"}
          </Button>
        </CardContent>
      </Card>
    </form>
  );
};

export default function Checkout() {
  const [, setLocation] = useLocation();
  const [clientSecret, setClientSecret] = useState("");
  const [amount, setAmount] = useState(0);
  const [paymentIds, setPaymentIds] = useState<string[]>([]);

  useEffect(() => {
    // Get payment details from URL params or API
    const urlParams = new URLSearchParams(window.location.search);
    const paymentIdsParam = urlParams.get('paymentIds');
    const amountParam = urlParams.get('amount');
    
    if (paymentIdsParam && amountParam) {
      setPaymentIds(paymentIdsParam.split(','));
      setAmount(parseFloat(amountParam));
      setClientSecret('ready'); // Just to indicate we have the data
    } else {
      // Redirect back if no payment data
      setLocation('/dashboard');
    }
  }, [setLocation]);

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="h-screen flex items-center justify-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" aria-label="Loading"/>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-md mx-auto">
          <h1 className="text-2xl font-bold text-center mb-8">Complete Payment</h1>
          <RazorpayCheckoutForm amount={amount} paymentIds={paymentIds} />
        </div>
      </div>
    </div>
  );
}
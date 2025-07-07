// Razorpay integration - Stripe removed
import { useEffect, useState } from 'react';
import { useLocation } from 'wouter';
import { apiRequest } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { Card, CardContent } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Navigation } from "../components/navigation";

// Make sure to call `loadStripe` outside of a component's render to avoid
// recreating the `Stripe` object on every render.
if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const CheckoutForm = ({ amount, paymentIds }: { amount: number; paymentIds: string[] }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const [isProcessing, setIsProcessing] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!stripe || !elements) {
      return;
    }

    setIsProcessing(true);

    try {
      const { error } = await stripe.confirmPayment({
        elements,
        confirmParams: {
          return_url: window.location.origin,
        },
        redirect: 'if_required',
      });

      if (error) {
        toast({
          title: "Payment Failed",
          description: error.message,
          variant: "destructive",
        });
      } else {
        toast({
          title: "Payment Successful",
          description: "Thank you for your payment!",
        });
        // Redirect to dashboard
        setLocation('/');
      }
    } catch (error) {
      toast({
        title: "Payment Failed", 
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Card className="max-w-md mx-auto">
      <CardContent className="p-6">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-neutral-dark mb-2">Complete Payment</h2>
          <p className="text-gray-600">Total Amount: <span className="font-bold text-primary">₹{amount.toFixed(0)}</span></p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <PaymentElement />
          
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-sm text-blue-800">
              <i className="fas fa-shield-alt mr-2"></i>
              Your payment information is secure and encrypted.
            </p>
          </div>

          <Button 
            type="submit" 
            disabled={!stripe || isProcessing}
            className="w-full bg-primary hover:bg-primary/90"
          >
            {isProcessing ? (
              <>
                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                Processing...
              </>
            ) : (
              `Pay ₹${amount.toFixed(0)}`
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default function Checkout() {
  const [clientSecret, setClientSecret] = useState("");
  const [amount, setAmount] = useState(0);
  const [paymentIds, setPaymentIds] = useState<string[]>([]);
  const [, setLocation] = useLocation();

  useEffect(() => {
    // Get payment details from URL parameters
    const urlParams = new URLSearchParams(window.location.search);
    const amountParam = urlParams.get('amount');
    const paymentIdsParam = urlParams.get('paymentIds');

    if (!amountParam || !paymentIdsParam) {
      // Redirect to dashboard if no payment info
      setLocation('/');
      return;
    }

    const parsedAmount = parseFloat(amountParam);
    const parsedPaymentIds = JSON.parse(paymentIdsParam);

    setAmount(parsedAmount);
    setPaymentIds(parsedPaymentIds);

    // Create PaymentIntent
    apiRequest("POST", "/api/create-payment-intent", { 
      amount: parsedAmount, 
      paymentIds: parsedPaymentIds 
    })
      .then((res) => res.json())
      .then((data) => {
        setClientSecret(data.clientSecret);
      })
      .catch((error) => {
        console.error('Error creating payment intent:', error);
        setLocation('/');
      });
  }, [setLocation]);

  if (!clientSecret || amount === 0) {
    return (
      <div className="min-h-screen bg-neutral-light">
        <Navigation />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
              <p className="text-gray-600">Loading payment form...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Make SURE to wrap the form in <Elements> which provides the stripe context.
  return (
    <div className="min-h-screen bg-neutral-light">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-dark mb-2">Secure Payment</h1>
          <p className="text-gray-600">Complete your subscription payment to access shared credentials.</p>
        </div>

        <Elements stripe={stripePromise} options={{ clientSecret }}>
          <CheckoutForm amount={amount} paymentIds={paymentIds} />
        </Elements>

        <div className="text-center mt-8">
          <Button 
            variant="outline" 
            onClick={() => setLocation('/')}
            className="text-gray-600 hover:text-neutral-dark"
          >
            <i className="fas fa-arrow-left mr-2"></i>
            Back to Dashboard
          </Button>
        </div>
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';
import { apiRequest } from '../lib/queryClient';
import { RazorpayCheckout } from './razorpay-checkout';
import { useAuth } from '../hooks/useAuth';

interface RazorpayPaymentFormProps {
  selectedPlans: any[];
  selectedTribe: any;
  notes: string;
  userShareAmount: number;
  onSuccess: () => void;
}

export function RazorpayPaymentForm({
  selectedPlans,
  selectedTribe,
  notes,
  userShareAmount,
  onSuccess
}: RazorpayPaymentFormProps) {
  const [isCreatingOrder, setIsCreatingOrder] = useState(false);
  const [razorpayOrder, setRazorpayOrder] = useState<any>(null);
  const { toast } = useToast();
  const { user } = useAuth();

  const createRazorpayOrder = async () => {
    setIsCreatingOrder(true);
    try {
      const response = await apiRequest("POST", "/api/purchase-multiple-subscriptions", {
        subscriptions: selectedPlans.map(plan => ({
          platformId: plan.platformId,
          plan: typeof plan.plan === 'string' ? plan.plan : plan.plan.name,
          planPrice: typeof plan.plan === 'string' ? plan.price : plan.plan.price,
          email: plan.email,
          password: plan.password
        })),
        tribeId: selectedTribe?.id,
        notes: notes
      });

      const data = await response.json();
      
      if (data.razorpayOrderId) {
        setRazorpayOrder({
          orderId: data.razorpayOrderId,
          amount: data.amount,
          currency: data.currency,
          keyId: data.keyId
        });
      } else {
        throw new Error("Failed to create payment order");
      }
    } catch (error: any) {
      console.error("Error creating Razorpay order:", error);
      toast({
        title: "Payment Setup Failed",
        description: error.message || "Failed to setup payment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsCreatingOrder(false);
    }
  };

  const handlePaymentSuccess = async (response: any) => {
    try {
      console.log('Payment success response:', response);
      
      // Create subscription after successful payment
      const purchaseResponse = await apiRequest("POST", "/api/purchase-with-credentials", {
        selectedPlans,
        tribeId,
        credentials: credentialsData,
        paymentDetails: {
          razorpay_order_id: response.razorpay_order_id,
          razorpay_payment_id: response.razorpay_payment_id,
          razorpay_signature: response.razorpay_signature
        }
      });

      if (purchaseResponse.ok) {
        console.log('Subscription created successfully');
        toast({
          title: "Payment Successful",
          description: "Your subscriptions have been activated successfully!",
        });
        onSuccess();
      } else {
        const errorData = await purchaseResponse.json();
        console.error('Purchase failed:', errorData);
        throw new Error(errorData.message || "Failed to create subscription");
      }
    } catch (error: any) {
      console.error('Payment processing error:', error);
      toast({
        title: "Payment Processing Failed",
        description: "Your payment was successful but there was an error processing the subscription. Please contact support.",
        variant: "destructive",
      });
    }
  };

  const handlePaymentFailure = (error: any) => {
    toast({
      title: "Payment Failed",
      description: error.error || "Payment was not completed. Please try again.",
      variant: "destructive",
    });
  };

  if (!razorpayOrder) {
    return (
      <div className="space-y-4">
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-lg mb-2">Payment Summary</h3>
          <div className="space-y-2">
            {selectedPlans.map((plan, index) => (
              <div key={index} className="flex justify-between">
                <span>{plan.platformName} - {plan.plan}</span>
                <span>₹{plan.price}</span>
              </div>
            ))}
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between font-semibold">
                <span>Your Share:</span>
                <span>₹{userShareAmount}</span>
              </div>
            </div>
          </div>
        </div>
        
        <Button 
          onClick={createRazorpayOrder}
          disabled={isCreatingOrder}
          className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700"
        >
          {isCreatingOrder ? "Setting up payment..." : `Pay ₹${userShareAmount}`}
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="bg-green-50 p-4 rounded-lg border border-green-200">
        <h3 className="font-semibold text-green-800 mb-2">Ready to Pay</h3>
        <p className="text-green-700">
          Your payment order has been created. Click below to complete the payment securely with Razorpay.
        </p>
      </div>

      <RazorpayCheckout
        orderId={razorpayOrder.orderId}
        amount={razorpayOrder.amount}
        currency={razorpayOrder.currency}
        keyId={razorpayOrder.keyId}
        onSuccess={handlePaymentSuccess}
        onFailure={handlePaymentFailure}
        prefill={{
          name: user?.firstName + " " + user?.lastName,
          email: user?.email,
          contact: user?.phone
        }}
      >
        Complete Payment ₹{userShareAmount}
      </RazorpayCheckout>
    </div>
  );
}
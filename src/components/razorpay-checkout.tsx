import React, { useEffect } from 'react';
import { Button } from './ui/button';
import { useToast } from '../hooks/use-toast';

declare global {
  interface Window {
    Razorpay: any;
  }
}

interface RazorpayCheckoutProps {
  orderId: string;
  amount: number;
  currency: string;
  keyId: string;
  onSuccess: (response: any) => void;
  onFailure: (error: any) => void;
  disabled?: boolean;
  children?: React.ReactNode;
  prefill?: {
    name?: string;
    email?: string;
    contact?: string;
  };
}

export function RazorpayCheckout({
  orderId,
  amount,
  currency,
  keyId,
  onSuccess,
  onFailure,
  disabled = false,
  children,
  prefill
}: RazorpayCheckoutProps) {
  const { toast } = useToast();

  useEffect(() => {
    // Load Razorpay script
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const handlePayment = () => {
    if (!window.Razorpay) {
      toast({
        title: "Payment Gateway Loading",
        description: "Please wait for the payment gateway to load and try again.",
        variant: "destructive",
      });
      return;
    }

    const options = {
      key: keyId,
      amount: amount,
      currency: currency,
      name: "Sttribe - Ebirtts Technologies Pvt Ltd",
      description: "Subscription Payment",
      order_id: orderId,
      handler: function (response: any) {
        onSuccess(response);
      },
      prefill: prefill || {},
      notes: {
        platform: "STTribe",
      },
      theme: {
        color: "#6B73FF"
      },
      modal: {
        ondismiss: function() {
          onFailure({ error: "Payment cancelled by user" });
        }
      }
    };

    const razorpay = new window.Razorpay(options);
    razorpay.open();
  };

  return (
    <Button 
      onClick={handlePayment} 
      disabled={disabled}
      className="w-full"
    >
      {children || `Pay ₹${(amount / 100).toFixed(0)}`}
    </Button>
  );
}
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { X, CreditCard } from "lucide-react";
import { apiRequest } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { AnimatedFeeBreakdownTooltip } from "./animated-fee-breakdown-tooltip";

interface PaymentSummaryDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPlatforms: Array<{
    name: string;
    plan: string;
    price: number;
    color: string;
    icon: string;
  }>;
  mode?: "buy" | "share";
}

export function PaymentSummaryDialog({ 
  open, 
  onOpenChange, 
  selectedPlatforms,
  mode = "buy" 
}: PaymentSummaryDialogProps) {
  const [isProcessing, setIsProcessing] = useState(false);
  const { toast } = useToast();

  const subscriptionTotal = selectedPlatforms.reduce((sum, platform) => sum + platform.price, 0);
  const platformFee = Math.round(subscriptionTotal * 0.09); // 9% platform fee
  const userShare = subscriptionTotal + platformFee;
  const totalSavings = subscriptionTotal * 0.5; // Assuming 50% savings

  const handlePayment = async () => {
    setIsProcessing(true);
    
    try {
      // Demo Mode: Simulate payment process
      await new Promise(resolve => setTimeout(resolve, 2000)); // Simulate processing
      
      // Simulate successful payment
      toast({
        title: "Demo Payment Successful!",
        description: `Payment of ₹${userShare.toFixed(2)} completed successfully. Subscriptions activated and WhatsApp notifications sent to tribe members.`,
      });

      // Simulate WhatsApp notification
      setTimeout(() => {
        toast({
          title: "WhatsApp Notifications Sent",
          description: "All tribe members have been notified about payment and credential access.",
        });
      }, 1000);

      onOpenChange(false);

    } catch (error: any) {
      toast({
        title: "Demo Payment Failed",
        description: error.message || "Simulated payment failure",
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center justify-between">
            Complete Purchase
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onOpenChange(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Payment Summary */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Payment Summary</h3>
            
            <div className="space-y-3">
              {selectedPlatforms.map((platform, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded flex items-center justify-center"
                      style={{ backgroundColor: platform.color }}
                    >
                      <i className={`${platform.icon} text-white text-sm`}></i>
                    </div>
                    <div>
                      <div className="font-medium">{platform.name}</div>
                      <div className="text-sm text-gray-500">{platform.plan}</div>
                    </div>
                  </div>
                  <div className="font-semibold">₹{platform.price}</div>
                </div>
              ))}
            </div>

            <Separator className="my-4" />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subscription Total:</span>
                <span>₹{subscriptionTotal}</span>
              </div>
              <div className="flex justify-between">
                <span>Platform Fee (9%):</span>
                <span>₹{platformFee}</span>
              </div>
              <div className="flex justify-between font-semibold text-lg">
                <div className="flex items-center gap-2">
                  <span>Your Share:</span>
                  <AnimatedFeeBreakdownTooltip 
                    baseAmount={subscriptionTotal}
                    memberCount={4}
                    className="text-xs"
                  />
                </div>
                <span>₹{userShare}</span>
              </div>
              <div className="flex justify-between text-green-600">
                <span>Total Savings:</span>
                <span>₹{totalSavings}</span>
              </div>
            </div>

            <div className="flex justify-end mt-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => {/* Handle modify selection */}}
              >
                Modify Selection
              </Button>
            </div>
          </div>

          {/* Detailed Payment Summary */}
          <Card className="bg-gray-50">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-3">Payment Summary</h4>
              <div className="space-y-2 text-sm">
                {selectedPlatforms.map((platform, index) => (
                  <div key={index} className="flex justify-between">
                    <span>{platform.name} - {platform.plan}</span>
                    <span>₹{platform.price}</span>
                  </div>
                ))}
                <Separator className="my-2" />
                <div className="flex justify-between font-semibold">
                  <span>Total</span>
                  <span>₹{userShare.toFixed(2)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Payment Information */}
          <div>
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="h-4 w-4" />
              <span className="font-medium">Payment Information</span>
            </div>
            
            <div className="border rounded-lg p-3 bg-gray-50">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">Card number</span>
                <Badge variant="secondary">Autofill link</Badge>
              </div>
              <div className="text-right mt-2">
                <span className="text-xs text-gray-500">Secure card payment input frame</span>
              </div>
            </div>
          </div>

          {/* Pay Button */}
          <Button 
            onClick={handlePayment}
            disabled={isProcessing}
            className="w-full bg-gradient-to-r from-green-500 to-blue-600 hover:from-green-600 hover:to-blue-700 text-white py-3"
          >
            {isProcessing ? "Processing..." : `Pay ₹${userShare.toFixed(2)}`}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
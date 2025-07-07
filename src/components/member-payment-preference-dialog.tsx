import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { 
  Calculator, 
  Users, 
  Percent, 
  Settings,
  CheckCircle
} from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { formatCurrency } from "../lib/utils";

interface MemberPaymentPreferenceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscription: any;
  currentUserAmount?: number;
}

export function MemberPaymentPreferenceDialog({
  open,
  onOpenChange,
  subscription,
  currentUserAmount
}: MemberPaymentPreferenceDialogProps) {
  const [preferenceMethod, setPreferenceMethod] = useState<"equal" | "custom" | "percentage">("equal");
  const [customAmount, setCustomAmount] = useState<number>(currentUserAmount || 0);
  const [percentage, setPercentage] = useState<number>(0);
  const { toast } = useToast();

  const totalAmount = parseFloat(subscription?.ottService?.monthlyPrice || "0");
  const memberCount = subscription?.tribe?.members?.length || 1;
  const equalSplit = totalAmount / memberCount;

  const calculateAmountFromPercentage = () => {
    return (totalAmount * percentage) / 100;
  };

  const savePreferenceMutation = useMutation({
    mutationFn: async (preferenceData: any) => {
      return apiRequest("POST", `/api/subscriptions/${subscription.id}/member-preference`, preferenceData);
    },
    onSuccess: () => {
      toast({
        title: "Preference Saved!",
        description: "Your payment preference has been updated. The subscription owner will review your request.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/activities"] });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Failed to save preference",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSavePreference = () => {
    let preferredAmount;
    
    if (preferenceMethod === "equal") {
      preferredAmount = equalSplit;
    } else if (preferenceMethod === "custom") {
      preferredAmount = customAmount;
    } else {
      preferredAmount = calculateAmountFromPercentage();
    }

    // Validation
    if (preferredAmount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid payment amount.",
        variant: "destructive",
      });
      return;
    }

    if (preferredAmount > totalAmount) {
      toast({
        title: "Amount Too High",
        description: "Your preferred amount cannot exceed the total subscription cost.",
        variant: "destructive",
      });
      return;
    }

    savePreferenceMutation.mutate({
      preferredAmount,
      splitMethod: preferenceMethod,
      percentage: preferenceMethod === "percentage" ? percentage : null
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-blue-600" />
            Payment Preference
          </DialogTitle>
          <DialogDescription>
            Set your preferred payment amount for {subscription?.ottService?.name}. 
            The subscription owner will review your request.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Subscription Info */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{subscription?.ottService?.name}</h3>
                  <p className="text-sm text-gray-600">{subscription?.tribe?.name}</p>
                </div>
                <div className="text-right">
                  <div className="text-xl font-bold text-green-600">
                    {formatCurrency(totalAmount)}
                  </div>
                  <div className="text-sm text-gray-500">Total Cost</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Current Payment Info */}
          {currentUserAmount && (
            <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-blue-800">Current Payment</span>
                <Badge className="bg-blue-600 text-white">
                  {formatCurrency(currentUserAmount)}
                </Badge>
              </div>
            </div>
          )}

          {/* Payment Method Selection */}
          <div className="space-y-4">
            <Label className="text-base font-semibold">Choose Your Preference</Label>
            
            <RadioGroup value={preferenceMethod} onValueChange={(value: any) => setPreferenceMethod(value)}>
              {/* Equal Split Option */}
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <RadioGroupItem value="equal" id="equal" />
                <Label htmlFor="equal" className="flex-1 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-600" />
                      <span className="font-medium">Equal Split</span>
                    </div>
                    <Badge variant="outline" className="text-green-600 border-green-300">
                      {formatCurrency(equalSplit)}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600 ml-6">
                    Split equally among all {memberCount} members
                  </p>
                </Label>
              </div>

              {/* Custom Amount Option */}
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <RadioGroupItem value="custom" id="custom" />
                <Label htmlFor="custom" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-gray-600 font-medium">₹</span>
                    <span className="font-medium">Custom Amount</span>
                  </div>
                  {preferenceMethod === "custom" && (
                    <div className="ml-6">
                      <div className="flex items-center gap-2 mt-2">
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          max={totalAmount}
                          placeholder="Enter amount"
                          value={customAmount || ''}
                          onChange={(e) => setCustomAmount(parseFloat(e.target.value) || 0)}
                          className="w-32"
                        />
                        <span className="text-sm text-gray-600">/ {formatCurrency(totalAmount)}</span>
                      </div>
                    </div>
                  )}
                </Label>
              </div>

              {/* Percentage Option */}
              <div className="flex items-center space-x-2 p-3 border rounded-lg hover:bg-gray-50 transition-colors">
                <RadioGroupItem value="percentage" id="percentage" />
                <Label htmlFor="percentage" className="flex-1 cursor-pointer">
                  <div className="flex items-center gap-2 mb-2">
                    <Percent className="w-4 h-4 text-gray-600" />
                    <span className="font-medium">Percentage</span>
                  </div>
                  {preferenceMethod === "percentage" && (
                    <div className="ml-6">
                      <div className="flex items-center gap-2 mt-2">
                        <Input
                          type="number"
                          step="1"
                          min="0"
                          max="100"
                          placeholder="Enter %"
                          value={percentage || ''}
                          onChange={(e) => setPercentage(parseFloat(e.target.value) || 0)}
                          className="w-20"
                        />
                        <span className="text-sm text-gray-600">%</span>
                        <span className="text-sm font-medium text-green-600">
                          = {formatCurrency(calculateAmountFromPercentage())}
                        </span>
                      </div>
                    </div>
                  )}
                </Label>
              </div>
            </RadioGroup>
          </div>

          <Separator />

          {/* Summary */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">Your Preferred Payment:</span>
              <span className="text-lg font-bold text-blue-600">
                {preferenceMethod === "equal" && formatCurrency(equalSplit)}
                {preferenceMethod === "custom" && formatCurrency(customAmount)}
                {preferenceMethod === "percentage" && formatCurrency(calculateAmountFromPercentage())}
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">
              This request will be sent to the subscription owner for review.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSavePreference}
              disabled={savePreferenceMutation.isPending}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {savePreferenceMutation.isPending ? "Saving..." : (
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4" />
                  Save Preference
                </div>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent } from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Separator } from "./ui/separator";
import { Calculator, Users, Percent, Bell, CheckCircle, XCircle } from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { formatCurrency } from "../lib/utils";

interface PaymentSplittingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  subscriptionId: string;
  subscriptionName: string;
  totalAmount: number;
  tribeMembers: any[];
}

export function PaymentSplittingDialog({
  open,
  onOpenChange,
  subscriptionId,
  subscriptionName,
  totalAmount,
  tribeMembers
}: PaymentSplittingDialogProps) {
  const [splitMethod, setSplitMethod] = useState<"equal" | "custom" | "percentage">("equal");
  const [customAmounts, setCustomAmounts] = useState<Record<string, number>>({});
  const [percentages, setPercentages] = useState<Record<string, number>>({});
  const { toast } = useToast();

  // Get member payment preference requests
  const { data: memberPreferences = [] } = useQuery({
    queryKey: ["/api/activities", { type: "payment_preference_updated", subscriptionId }],
    enabled: !!subscriptionId,
  });

  const equalSplit = totalAmount / tribeMembers.length;

  const calculateCustomTotal = () => {
    return Object.values(customAmounts).reduce((sum, amount) => sum + (amount || 0), 0);
  };

  const calculatePercentageTotal = () => {
    return Object.values(percentages).reduce((sum, percent) => sum + (percent || 0), 0);
  };

  const saveSplitMutation = useMutation({
    mutationFn: async (splitData: any) => {
      return apiRequest("PUT", `/api/subscriptions/${subscriptionId}/split`, splitData);
    },
    onSuccess: () => {
      toast({
        title: "Payment Split Saved!",
        description: "Custom payment amounts have been applied to your tribe.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      onOpenChange(false);
    },
    onError: () => {
      toast({
        title: "Failed to save split",
        description: "Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSaveSplit = () => {
    let splitData;
    
    if (splitMethod === "equal") {
      splitData = {
        splitMethod: "equal",
        splitConfiguration: tribeMembers.reduce((acc, member) => {
          acc[member.userId] = equalSplit;
          return acc;
        }, {} as Record<string, number>)
      };
    } else if (splitMethod === "custom") {
      if (Math.abs(calculateCustomTotal() - totalAmount) > 0.01) {
        toast({
          title: "Invalid Split",
          description: "Custom amounts must equal the total subscription cost.",
          variant: "destructive",
        });
        return;
      }
      splitData = {
        splitMethod: "custom",
        splitConfiguration: customAmounts
      };
    } else {
      if (Math.abs(calculatePercentageTotal() - 100) > 0.01) {
        toast({
          title: "Invalid Split",
          description: "Percentages must add up to 100%.",
          variant: "destructive",
        });
        return;
      }
      splitData = {
        splitMethod: "percentage",
        splitConfiguration: percentages
      };
    }

    saveSplitMutation.mutate(splitData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-blue-600" />
            Advanced Payment Splitting - {subscriptionName}
          </DialogTitle>
        </DialogHeader>

        {/* Debug info to help troubleshoot */}
        {tribeMembers.length === 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-yellow-800">
              No tribe members found. Please create a tribe first to enable payment splitting.
            </p>
          </div>
        )}

        <div className="space-y-6">
          {/* Subscription Info */}
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-semibold">{subscriptionName}</h3>
                  <p className="text-sm text-gray-600">{tribeMembers.length} members</p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-green-600">₹{totalAmount.toFixed(0)}</div>
                  <div className="text-sm text-gray-500">Total Cost</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Split Method Selection */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Choose Split Method</Label>
            <div className="grid grid-cols-3 gap-3">
              <Button
                variant={splitMethod === "equal" ? "default" : "outline"}
                onClick={() => setSplitMethod("equal")}
                className="h-20 flex flex-col gap-1"
              >
                <Users className="w-5 h-5" />
                <span className="text-xs">Equal Split</span>
                <span className="text-xs font-bold">{formatCurrency(equalSplit)} each</span>
              </Button>
              
              <Button
                variant={splitMethod === "custom" ? "default" : "outline"}
                onClick={() => setSplitMethod("custom")}
                className="h-20 flex flex-col gap-1"
              >
                <span className="text-xl font-semibold">₹</span>
                <span className="text-xs">Custom Amounts</span>
                <span className="text-xs">Set specific amounts</span>
              </Button>
              
              <Button
                variant={splitMethod === "percentage" ? "default" : "outline"}
                onClick={() => setSplitMethod("percentage")}
                className="h-20 flex flex-col gap-1"
              >
                <Percent className="w-5 h-5" />
                <span className="text-xs">Percentage</span>
                <span className="text-xs">Split by percentage</span>
              </Button>
            </div>
          </div>

          {/* Member Split Details */}
          <div className="space-y-3">
            <Label className="text-base font-semibold">Member Payments</Label>
            
            {splitMethod === "equal" && (
              <div className="space-y-3">
                {tribeMembers.map((member) => (
                  <div key={member.userId} className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={member.user?.profileImageUrl} />
                        <AvatarFallback className="text-xs">
                          {member.user?.firstName?.[0] || '?'}
                        </AvatarFallback>
                      </Avatar>
                      <span className="font-medium">
                        {member.user?.firstName || member.user?.email?.split('@')[0] || 'Member'}
                      </span>
                    </div>
                    <Badge className="bg-green-600 text-white">
                      {formatCurrency(equalSplit)}
                    </Badge>
                  </div>
                ))}
              </div>
            )}

            {splitMethod === "custom" && (
              <div className="space-y-3">
                {tribeMembers.map((member) => (
                  <div key={member.userId} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={member.user?.profileImageUrl} />
                      <AvatarFallback className="text-xs">
                        {member.user?.firstName?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 font-medium">
                      {member.user?.firstName || member.user?.email?.split('@')[0] || 'Member'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-400 font-medium">₹</span>
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={customAmounts[member.userId] || ''}
                        onChange={(e) => setCustomAmounts({
                          ...customAmounts,
                          [member.userId]: parseFloat(e.target.value) || 0
                        })}
                        className="w-24"
                      />
                    </div>
                  </div>
                ))}
                
                <Separator />
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold">Total Assigned:</span>
                  <div className="flex items-center gap-2">
                    <span className={`font-bold ${
                      Math.abs(calculateCustomTotal() - totalAmount) < 0.01 
                        ? 'text-green-600' 
                        : 'text-red-600'
                    }`}>
                      ₹{calculateCustomTotal().toFixed(0)}
                    </span>
                    <span className="text-gray-500">/ ₹{totalAmount.toFixed(0)}</span>
                  </div>
                </div>
              </div>
            )}

            {splitMethod === "percentage" && (
              <div className="space-y-3">
                {tribeMembers.map((member) => (
                  <div key={member.userId} className="flex items-center gap-3 p-3 border rounded-lg">
                    <Avatar className="w-8 h-8">
                      <AvatarImage src={member.user?.profileImageUrl} />
                      <AvatarFallback className="text-xs">
                        {member.user?.firstName?.[0] || '?'}
                      </AvatarFallback>
                    </Avatar>
                    <span className="flex-1 font-medium">
                      {member.user?.firstName || member.user?.email?.split('@')[0] || 'Member'}
                    </span>
                    <div className="flex items-center gap-2">
                      <Input
                        type="number"
                        step="0.1"
                        min="0"
                        max="100"
                        placeholder="0"
                        value={percentages[member.userId] || ''}
                        onChange={(e) => setPercentages({
                          ...percentages,
                          [member.userId]: parseFloat(e.target.value) || 0
                        })}
                        className="w-16"
                      />
                      <Percent className="w-4 h-4 text-gray-400" />
                      <span className="w-16 text-sm text-gray-600">
                        ₹{((totalAmount * (percentages[member.userId] || 0)) / 100).toFixed(0)}
                      </span>
                    </div>
                  </div>
                ))}
                
                <Separator />
                
                <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="font-semibold">Total Percentage:</span>
                  <span className={`font-bold ${
                    Math.abs(calculatePercentageTotal() - 100) < 0.01 
                      ? 'text-green-600' 
                      : 'text-red-600'
                  }`}>
                    {calculatePercentageTotal().toFixed(1)}%
                  </span>
                </div>
              </div>
            )}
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
              onClick={handleSaveSplit}
              disabled={saveSplitMutation.isPending}
              className="flex-1 bg-green-600 hover:bg-green-700"
            >
              {saveSplitMutation.isPending ? "Adding..." : "Add"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
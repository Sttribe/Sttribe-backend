import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";
import { Copy, Share2, Gift, Users, Check } from "lucide-react";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";
import { formatCurrency } from "../lib/utils";

interface ReferralProgramProps {
  userId: string;
}

export function ReferralProgram({ userId }: ReferralProgramProps) {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();

  const { data: userReferrals, isLoading } = useQuery({
    queryKey: ["/api/referrals", userId],
  });

  const { data: referralStats } = useQuery({
    queryKey: ["/api/referrals/stats", userId],
  });

  const generateReferralMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", "/api/referrals/generate");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      toast({
        title: "Referral Code Generated",
        description: "Your referral code is ready to share!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const currentReferral = userReferrals?.find((r: any) => r.status === 'active') || userReferrals?.[0];
  const referralUrl = currentReferral 
    ? `${window.location.origin}/join?ref=${currentReferral.referralCode}`
    : '';

  const copyToClipboard = async () => {
    if (referralUrl) {
      await navigator.clipboard.writeText(referralUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Referral link copied to clipboard",
      });
    }
  };

  const shareReferral = async () => {
    if (navigator.share && referralUrl) {
      try {
        await navigator.share({
          title: 'Join Sttribe - Save on Streaming!',
          text: 'Join me on Sttribe and save money on streaming subscriptions by sharing with friends and family!',
          url: referralUrl,
        });
      } catch (error) {
        copyToClipboard();
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="space-y-6">
      {/* Referral Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Gift className="w-5 h-5" />
            Referral Program
          </CardTitle>
          <CardDescription>
            Earn ₹500 for every friend who joins and creates their first tribe
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {!currentReferral ? (
            <div className="text-center py-6">
              <h3 className="text-lg font-medium mb-2">Get Started with Referrals</h3>
              <p className="text-muted-foreground mb-4">
                Generate your unique referral code and start earning rewards
              </p>
              <Button onClick={() => generateReferralMutation.mutate()} disabled={generateReferralMutation.isPending}>
                <Gift className="w-4 h-4 mr-2" />
                Generate Referral Code
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Your Referral Link</label>
                <div className="flex gap-2 mt-1">
                  <Input value={referralUrl} readOnly />
                  <Button variant="outline" size="icon" onClick={copyToClipboard}>
                    {copied ? (
                      <Check className="w-4 h-4 text-green-600" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                  <Button variant="outline" size="icon" onClick={shareReferral}>
                    <Share2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 text-center">
                <div className="p-4 bg-secondary rounded-lg">
                  <div className="text-2xl font-bold">{referralStats?.totalReferrals || 0}</div>
                  <div className="text-sm text-muted-foreground">Total Referrals</div>
                </div>
                <div className="p-4 bg-secondary rounded-lg">
                  <div className="text-2xl font-bold">
                    {formatCurrency(referralStats?.totalEarnings || 0)}
                  </div>
                  <div className="text-sm text-muted-foreground">Total Earned</div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Referral History */}
      {userReferrals && userReferrals.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5" />
              Your Referrals
            </CardTitle>
            <CardDescription>
              Track your referral activity and rewards
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {userReferrals.map((referral: any) => (
                <div key={referral.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="font-medium">Code: {referral.referralCode}</div>
                    <div className="text-sm text-muted-foreground">
                      {referral.referredUser ? (
                        `Referred: ${referral.referredUser.firstName || 'User'}`
                      ) : (
                        'Waiting for signup'
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={
                      referral.status === 'completed' ? 'default' : 
                      referral.status === 'pending' ? 'secondary' : 'outline'
                    }>
                      {referral.status}
                    </Badge>
                    {referral.status === 'completed' && (
                      <div className="text-sm font-medium text-green-600">
                        +{formatCurrency(referral.rewardAmount)}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* How It Works */}
      <Card>
        <CardHeader>
          <CardTitle>How Referrals Work</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                1
              </div>
              <div>
                <h4 className="font-medium">Share Your Link</h4>
                <p className="text-sm text-muted-foreground">
                  Send your referral link to friends and family
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                2
              </div>
              <div>
                <h4 className="font-medium">They Sign Up</h4>
                <p className="text-sm text-muted-foreground">
                  Your friend creates an account using your link
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                3
              </div>
              <div>
                <h4 className="font-medium">Create First Tribe</h4>
                <p className="text-sm text-muted-foreground">
                  They create their first tribe and start sharing subscriptions
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-bold">
                4
              </div>
              <div>
                <h4 className="font-medium">Earn Rewards</h4>
                <p className="text-sm text-muted-foreground">
                  You both get ₹500 credit applied to your accounts
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
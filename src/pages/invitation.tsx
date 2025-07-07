import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Alert, AlertDescription } from "../components/ui/alert";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../lib/queryClient";
import { Users, CheckCircle, XCircle, Clock } from "lucide-react";

interface InvitationPageProps {
  token: string;
}

export function InvitationPage({ token }: InvitationPageProps) {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { user, login } = useAuth();
  const [isProcessed, setIsProcessed] = useState(false);

  // Fetch invitation details
  const { data: invitationData, isLoading, error } = useQuery({
    queryKey: ["/api/invitations", token],
    queryFn: async () => {
      const response = await fetch(`/api/invitations/${token}`);
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    },
    enabled: !!token,
  });

  // Accept invitation mutation
  const acceptMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest("POST", `/api/invitations/${token}/accept`);
      return response.json();
    },
    onSuccess: (data) => {
      setIsProcessed(true);
      toast({
        title: "Welcome to the tribe!",
        description: data.message,
      });
      setTimeout(() => {
        setLocation("/dashboard");
      }, 2000);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to join tribe",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  // Decline invitation mutation
  const declineMutation = useMutation({
    mutationFn: async () => {
      const response = await fetch(`/api/invitations/${token}/decline`, {
        method: "POST",
      });
      if (!response.ok) {
        throw new Error(await response.text());
      }
      return response.json();
    },
    onSuccess: () => {
      setIsProcessed(true);
      toast({
        title: "Invitation declined",
        description: "You have declined the tribe invitation.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to decline invitation.",
        variant: "destructive",
      });
    },
  });

  const handleAccept = () => {
    if (!user) {
      // Redirect to sign in first
      login();
      return;
    }
    acceptMutation.mutate();
  };

  const handleDecline = () => {
    declineMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="flex items-center justify-center space-x-2">
              <Clock className="h-5 w-5 animate-spin" />
              <span>Loading invitation...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !invitationData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <Alert variant="destructive">
              <XCircle className="h-4 w-4" />
              <AlertDescription>
                {error?.message || "Invalid or expired invitation link."}
              </AlertDescription>
            </Alert>
            <Button 
              className="w-full mt-4" 
              onClick={() => setLocation("/dashboard")}
            >
              Go to Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isProcessed) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">
              {acceptMutation.isSuccess ? "Welcome to the tribe!" : "Invitation processed"}
            </h2>
            <p className="text-gray-600 mb-4">
              {acceptMutation.isSuccess 
                ? "Redirecting you to your dashboard..." 
                : "Thank you for your response."}
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { invitation, tribe, inviter } = invitationData;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Users className="h-6 w-6 text-primary" />
          </div>
          <CardTitle className="text-2xl">You're Invited!</CardTitle>
        </CardHeader>
        
        <CardContent className="space-y-6">
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">
              Join "{tribe?.name}" Tribe
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mt-2">
              {inviter?.firstName || "Someone"} has invited you to join their tribe for sharing OTT subscriptions
            </p>
            {tribe?.description && (
              <p className="text-sm text-gray-500 mt-2 italic">
                "{tribe.description}"
              </p>
            )}
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg">
            <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-2">
              What is STTribe?
            </h4>
            <p className="text-blue-800 dark:text-blue-200 text-sm">
              Share OTT subscription costs with family and friends. Split payments automatically 
              and enjoy your favorite content while saving money together!
            </p>
          </div>

          {!user && (
            <Alert>
              <AlertDescription>
                You need to sign in to accept this invitation.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex space-x-3">
            <Button
              onClick={handleAccept}
              disabled={acceptMutation.isPending || declineMutation.isPending}
              className="flex-1"
            >
              {!user ? "Sign In & Accept" : acceptMutation.isPending ? "Joining..." : "Accept Invitation"}
            </Button>
            <Button
              variant="outline"
              onClick={handleDecline}
              disabled={acceptMutation.isPending || declineMutation.isPending}
              className="flex-1"
            >
              {declineMutation.isPending ? "Declining..." : "Decline"}
            </Button>
          </div>

          <div className="text-center text-xs text-gray-500">
            <p>Invitation expires on {new Date(invitation.expiresAt).toLocaleDateString()}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function InvitationPageWrapper() {
  const [location] = useLocation();
  const token = location.split('/invite/')[1];
  
  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Invalid Invitation</h2>
            <p className="text-gray-600 mb-4">
              This invitation link appears to be invalid.
            </p>
            <Button onClick={() => window.location.href = "/"}>
              Go to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <InvitationPage token={token} />;
}
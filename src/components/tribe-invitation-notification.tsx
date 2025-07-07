import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Alert, AlertDescription } from "./ui/alert";
import { Users, Crown, X, Check } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";

export function TribeInvitationNotification() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingInvitations = [], isLoading } = useQuery({
    queryKey: ["/api/invitations/pending"],
  });

  const acceptInvitationMutation = useMutation({
    mutationFn: async (invitationId: string) => {
      return await apiRequest("POST", `/api/invitations/${invitationId}/accept`);
    },
    onSuccess: () => {
      toast({
        title: "Welcome to the tribe!",
        description: "You have successfully joined the tribe.",
      });
      // Invalidate related queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["/api/invitations/pending"] });
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      queryClient.invalidateQueries({ queryKey: ["/api/subscriptions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
    },
    onError: () => {
      toast({
        title: "Error joining tribe",
        description: "Failed to accept the invitation. Please try again.",
        variant: "destructive",
      });
    },
  });

  const declineInvitationMutation = useMutation({
    mutationFn: async (invitationId: string) => {
      return await apiRequest("POST", `/api/invitations/${invitationId}/decline`);
    },
    onSuccess: () => {
      toast({
        title: "Invitation declined",
        description: "You have declined the tribe invitation.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/invitations/pending"] });
    },
    onError: () => {
      toast({
        title: "Error declining invitation",
        description: "Failed to decline the invitation. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Type guard to check if pendingInvitations is a valid array
  const invitations = Array.isArray(pendingInvitations) ? pendingInvitations : [];

  if (isLoading || invitations.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 mb-6">
      {invitations.map((invitation: any) => (
        <Alert key={invitation.id} className="border-blue-200 bg-blue-50 dark:bg-blue-950 dark:border-blue-800">
          <Users className="h-4 w-4 text-blue-600" />
          <AlertDescription className="ml-2">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="font-medium text-blue-900 dark:text-blue-100">
                  You're invited to join "{invitation.tribe?.name}"
                </p>
                <p className="text-sm text-blue-700 dark:text-blue-300 mt-1">
                  {invitation.inviter?.firstName} invited you to share OTT subscriptions
                  {invitation.tribe?.description && (
                    <span className="block text-xs mt-1 italic">
                      "{invitation.tribe.description}"
                    </span>
                  )}
                </p>
              </div>
              <div className="flex gap-2 ml-4">
                <Button
                  size="sm"
                  onClick={() => acceptInvitationMutation.mutate(invitation.id)}
                  disabled={acceptInvitationMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white"
                >
                  <Check className="h-3 w-3 mr-1" />
                  Join Now
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => declineInvitationMutation.mutate(invitation.id)}
                  disabled={declineInvitationMutation.isPending}
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  <X className="h-3 w-3 mr-1" />
                  Decline
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      ))}
    </div>
  );
}
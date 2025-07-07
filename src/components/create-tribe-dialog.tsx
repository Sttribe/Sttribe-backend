import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "./ui/dialog";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { Input } from "./ui/input";
import { Textarea } from "./ui/textarea";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { useToast } from "../hooks/use-toast";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../lib/queryClient";
import { Users, Plus, UserPlus } from "lucide-react";
import { useTribeStore } from "../store/tribeStore";

const createTribeSchema = z.object({
  name: z.string().min(1, "Tribe name is required").max(100, "Name too long"),
  description: z.string().max(500, "Description too long").optional(),
  adminUpiId: z.string().min(1, "UPI ID is required for refunds").regex(/^[\w.-]+@[\w.-]+$/, "Please enter a valid UPI ID (e.g., 9876543210@paytm)"),
  inviteEmails: z.string().optional(),
});

type CreateTribeForm = z.infer<typeof createTribeSchema>;

interface CreateTribeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onOpenAddMember?: (tribeId: string, tribeName: string) => void;
  onSuccess?: () => void;
}

export function CreateTribeDialog({ open, onOpenChange, onOpenAddMember, onSuccess }: CreateTribeDialogProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { user } = useAuth();
  const { fetchTribes } = useTribeStore();
  
  // Fetch existing tribes to show before creating new ones
  const { data: existingTribes, isLoading: tribesLoading } = useQuery({
    queryKey: ["/api/tribes"],
    enabled: open, // Only fetch when dialog is open
  });

  const form = useForm<CreateTribeForm>({
    resolver: zodResolver(createTribeSchema),
    defaultValues: {
      name: "",
      description: "",
      adminUpiId: "",
      inviteEmails: "",
    },
  });

  const createTribeMutation = useMutation({
    mutationFn: async (data: CreateTribeForm) => {
      console.log("Creating tribe with data:", data);
      const response = await apiRequest("POST", "/api/tribes", {
        name: data.name,
        description: data.description,
        adminUpiId: data.adminUpiId,
        inviteEmails: data.inviteEmails,
      });
      console.log("Tribe creation response:", response.status);
      const result = await response.json();
      console.log("Tribe creation result:", result);
      return result;
    },
    onSuccess: async () => {
      // Show success message first
      toast({
        title: "Success",
        description: "Tribe created successfully!",
      });
      
      // Close dialog
      form.reset();
      onOpenChange(false);
      
      // Force refresh tribes data with a small delay to ensure backend processing is complete
      setTimeout(async () => {
        await queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
        await fetchTribes();
        await queryClient.refetchQueries({ queryKey: ["/api/tribes"] });
        
        // Also invalidate dashboard stats
        queryClient.invalidateQueries({ queryKey: ["/api/dashboard/stats"] });
        queryClient.invalidateQueries({ queryKey: ["/api/profile"] });
        if (onSuccess) onSuccess();
      }, 500);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create tribe",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateTribeForm) => {
    console.log("Form submitted with data:", data);
    console.log("Form errors:", form.formState.errors);
    createTribeMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Create or Join a Tribe</DialogTitle>
          <DialogDescription>
            Create a new tribe to share subscriptions with friends and family, or join an existing tribe to start saving together.
          </DialogDescription>
        </DialogHeader>

        {/* Show existing tribes first */}
        {tribesLoading ? (
          <div className="flex items-center justify-center py-4">
            <div className="animate-spin w-5 h-5 border-2 border-primary border-t-transparent rounded-full" />
          </div>
        ) : existingTribes && Array.isArray(existingTribes) && existingTribes.length > 0 ? (
          <div className="space-y-3">
            <div>
              <h3 className="text-base font-semibold mb-2">Join Existing Tribe</h3>
              <div className="grid gap-2 max-h-32 overflow-y-auto">
                {existingTribes.map((tribe: any) => {
                  // Check if current user is admin/owner of this tribe
                  const isAdmin = user && tribe.members?.some((member: any) => 
                    String(member.userId) === String(user.uid) && 
                    (member.role === 'admin' || member.role === 'owner')
                  );
                  
                  return (
                    <div
                      key={tribe.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                      onClick={() => {
                        if (isAdmin && onOpenAddMember) {
                          onOpenAddMember(tribe.id, tribe.name);
                          onOpenChange(false);
                        } else {
                          toast({
                            title: "Contact Admin",
                            description: `Ask the ${tribe.name} tribe admin to add you as a member.`,
                          });
                          onOpenChange(false);
                        }
                      }}
                    >
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="font-medium">{tribe.name}</span>
                          <div className="flex items-center gap-2">
                            {isAdmin && (
                              <UserPlus className="h-4 w-4 text-primary" />
                            )}
                            <Badge variant="outline" className="text-xs">
                              {tribe._count?.members || 0} members
                            </Badge>
                            <Badge variant="secondary" className="text-xs">
                              {tribe._count?.subscriptions || 0} subs
                            </Badge>
                          </div>
                        </div>
                        {tribe.description && (
                          <p className="text-sm text-muted-foreground truncate mt-1">
                            {tribe.description}
                          </p>
                        )}
                        {isAdmin && (
                          <p className="text-xs text-primary mt-1">
                            Click to add members
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <Separator />
            
            <div>
              <h3 className="text-base font-semibold mb-2 flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create New Tribe Type
              </h3>
              <p className="text-sm text-muted-foreground mb-3">
                Only if the type you need doesn't exist above.
              </p>
            </div>
          </div>
        ) : (
          <div>
            <h3 className="text-base font-semibold mb-2">Create Your First Tribe</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Start by creating a tribe type (like Family, Friends, Office, etc.)
            </p>
          </div>
        )}
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tribe Name</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., My Family, College Friends" 
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="A brief description of your tribe"
                      rows={3}
                      {...field} 
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="adminUpiId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Admin UPI ID</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="e.g., 9876543210@paytm, user@gpay"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Required for processing refunds and subscription payments
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="inviteEmails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Invite Members - Email Addresses</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter email addresses separated by commas"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Add family and friends by their email addresses to share subscriptions
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex items-center space-x-4 pt-4">
              <Button 
                type="button" 
                variant="outline" 
                className="flex-1"
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                className="flex-1 bg-primary hover:bg-primary/90"
                disabled={createTribeMutation.isPending}
              >
                {createTribeMutation.isPending ? "Creating..." : "Create Tribe"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

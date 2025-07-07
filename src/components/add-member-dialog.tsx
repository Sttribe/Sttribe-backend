import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Button } from "./ui/button";
import { useToast } from "../hooks/use-toast";
import { apiRequest, queryClient } from "../lib/queryClient";
import { useTribeStore } from "../store/tribeStore";

const addMemberSchema = z.object({
  inviteEmails: z.string().optional(),
  phoneNumbers: z.string().optional(),
}).refine(data => data.inviteEmails || data.phoneNumbers, {
  message: "Either email addresses or phone numbers must be provided",
  path: ["inviteEmails"]
});

type AddMemberForm = z.infer<typeof addMemberSchema>;

interface AddMemberDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tribeId: string;
  tribeName: string;
}

export function AddMemberDialog({ open, onOpenChange, tribeId, tribeName }: AddMemberDialogProps) {
  const { toast } = useToast();
  const { fetchTribes } = useTribeStore();

  const form = useForm<AddMemberForm>({
    resolver: zodResolver(addMemberSchema),
    defaultValues: {
      inviteEmails: "",
      phoneNumbers: "",
    },
  });

  const addMemberMutation = useMutation({
    mutationFn: async (data: AddMemberForm) => {
      const response = await apiRequest("POST", `/api/tribes/${tribeId}/members`, data);
      return response.json();
    },
    onSuccess: async (data) => {
      await fetchTribes();
      queryClient.invalidateQueries({ queryKey: ["/api/tribes"] });
      toast({
        title: "Members added!",
        description: data.message,
      });
      onOpenChange(false);
      form.reset();
    },
    onError: (error: any) => {
      toast({
        title: "Failed to add members",
        description: error.message || "Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: AddMemberForm) => {
    addMemberMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Add Members to {tribeName}</DialogTitle>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="inviteEmails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email Addresses (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter email addresses separated by commas"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Add family and friends by their email addresses
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="phoneNumbers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Mobile Numbers (Optional)</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Enter mobile numbers with country code (e.g., +919876543210)"
                      {...field} 
                    />
                  </FormControl>
                  <FormDescription>
                    Add members by mobile numbers - they'll receive SMS and email invites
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
                className="flex-1 bg-primary hover:bg-primary/90 text-white"
                disabled={addMemberMutation.isPending}
              >
                {addMemberMutation.isPending ? "Adding..." : "Add Members"}
              </Button>

            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
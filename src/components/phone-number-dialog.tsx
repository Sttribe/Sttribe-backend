import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "./ui/form";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import { updateProfile } from "firebase/auth";
import { useProfileStore } from "../store/profileStore";

const phoneSchema = z.object({
  phoneNumber: z
    .string()
    .min(10, "Phone number must be at least 10 digits")
    .regex(/^[\+]?[1-9][\d]{0,15}$/, "Please enter a valid phone number"),
});

type PhoneForm = z.infer<typeof phoneSchema>;

interface PhoneNumberDialogProps {
  open: boolean;
  onComplete: () => void;
}

export function PhoneNumberDialog({ open, onComplete }: PhoneNumberDialogProps) {
  const { toast } = useToast();
   const {fetchProfile}=useProfileStore()
  const form = useForm<PhoneForm>({
    resolver: zodResolver(phoneSchema),
    defaultValues: {
      phoneNumber: "",
    },
  });

  const updatePhoneMutation = useMutation({
    mutationFn: async (data: PhoneForm) => {
      console.log(data, "Submitting phone number");
      const response = await apiRequest("PUT", "/api/auth/phone", data);
      return response.json();
    },
    onSuccess: async() => {
      fetchProfile()
      onComplete();
    },
    onError: (error: any) => {
      // Optionally handle error, but do not show toast
    },
  });

  const onSubmit = (data: PhoneForm) => {
    updatePhoneMutation.mutate(data);
  };

  const handleSkip = () => {
    onComplete(); // Just close the dialog, no API call, no toast
  };

  return (
    <Dialog open={open} onOpenChange={() => {}}>
      <DialogContent className="sm:max-w-md bg-white">
        <DialogHeader>
          <DialogTitle>Complete Your Profile</DialogTitle>
          <DialogDescription>
            Please provide your phone number to help with account security and notifications.
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="+91 9876543210"
                      {...field}
                      disabled={updatePhoneMutation.isPending}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-2">
              <Button
                type="submit"
                disabled={updatePhoneMutation.isPending}
                className="flex-1 bg-blue-600 text-white hover:bg-blue-700"
              >
                {updatePhoneMutation.isPending ? "Saving..." : "Save Phone Number"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={handleSkip}
                disabled={updatePhoneMutation.isPending}
              >
                Skip for now
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
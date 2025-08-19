import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Alert, AlertDescription } from "./ui/alert";
import { PhoneAuth } from "./phone-auth";
import { useAuth } from "../hooks/useAuth";
import { AlertCircle, Mail, Phone } from "lucide-react";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function AuthDialog({ open, onOpenChange }: AuthDialogProps) {
  const { login, loginAsDemo } = useAuth();
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleGoogleLogin = async () => {
    setIsLoading(true);
    setError("");
    
    try {
      await login();
      onOpenChange(false);
    } catch (error: any) {
      console.error("Google login failed:", error);
      
      let errorMessage = "Sign-in failed. ";
      if (error.message.includes("Popup was blocked")) {
        errorMessage = "Sign-in popup was blocked by your browser. Please allow popups for this site and try again.";
      } else if (error.message.includes("cancelled")) {
        errorMessage = "Sign-in was cancelled. Please try again.";
      } else if (error.message.includes("unauthorized")) {
        errorMessage = "This domain is not authorized for Google sign-in. Please contact support.";
      } else {
        errorMessage = error.message || "Sign-in failed. Please try again.";
      }
      
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneSuccess = () => {
    onOpenChange(false);
    setError("");
  };

  const handlePhoneError = (errorMessage: string) => {
    setError(errorMessage);
  };

  const handleDemo = () => {
    loginAsDemo();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white">
        <DialogHeader>
          <DialogTitle>Sign in to STTribe</DialogTitle>
          <DialogDescription>
            Choose your preferred sign-in method to access your account
          </DialogDescription>
        </DialogHeader>

        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="google" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="google" className="flex items-center gap-2">
              <Mail className="w-4 h-4" />
              Google
            </TabsTrigger>
            {/* <TabsTrigger value="phone" className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Phone
            </TabsTrigger> */}
          </TabsList>
          
          <TabsContent value="google" className="space-y-4 mt-4">
            <div className="text-center space-y-4">
              <p className="text-sm text-muted-foreground">
                Sign in with your Google account for quick access
              </p>
              <Button 
                onClick={handleGoogleLogin}
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                size="lg"
              >
                {isLoading ? "Signing in..." : "Continue with Google"}
              </Button>
            </div>
          </TabsContent>
          
          <TabsContent value="phone" className="mt-4">
            <PhoneAuth 
              onSuccess={handlePhoneSuccess}
              onError={handlePhoneError}
            />
          </TabsContent>
        </Tabs>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          {/* <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">Or</span>
          </div> */}
        </div>

        {/* <Button 
          variant="outline" 
          onClick={handleDemo}
          className="w-full"
        >
          Continue with Demo Account
        </Button> */}
      </DialogContent>
    </Dialog>
  );
}
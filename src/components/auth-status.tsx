import { useState, useEffect } from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { AlertCircle, CheckCircle, Loader2 } from "lucide-react";

interface AuthStatusProps {
  isAuthenticated: boolean;
  isLoading: boolean;
  onDemoLogin: () => void;
  onRetryLogin: () => void;
}

export function AuthStatus({ isAuthenticated, isLoading, onDemoLogin, onRetryLogin }: AuthStatusProps) {
  const [showDomainInfo, setShowDomainInfo] = useState(false);
  const [currentDomain, setCurrentDomain] = useState("");

  useEffect(() => {
    setCurrentDomain(window.location.hostname);
  }, []);

  if (isAuthenticated) {
    return (
      <Alert className="mb-4 border-green-200 bg-green-50">
        <CheckCircle className="h-4 w-4 text-green-600" />
        <AlertDescription className="text-green-800">
          Successfully authenticated with Google
        </AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <Alert className="mb-4 border-blue-200 bg-blue-50">
        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
        <AlertDescription className="text-blue-800">
          Authenticating with Google... Please wait.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-4">
      <Alert className="border-amber-200 bg-amber-50">
        <AlertCircle className="h-4 w-4 text-amber-600" />
        <AlertDescription className="text-amber-800">
          Google sign-in requires domain authorization. 
          <Button 
            variant="link" 
            className="p-0 ml-1 text-amber-800 underline"
            onClick={() => setShowDomainInfo(!showDomainInfo)}
          >
            {showDomainInfo ? "Hide details" : "Show details"}
          </Button>
        </AlertDescription>
      </Alert>

      {showDomainInfo && (
        <Alert className="border-gray-200 bg-gray-50">
          <AlertDescription className="text-gray-700 space-y-2">
            <div><strong>Current domain:</strong> {currentDomain}</div>
            <div className="text-sm">
              This domain needs to be authorized in Firebase Console for Google authentication to work.
            </div>
          </AlertDescription>
        </Alert>
      )}

      <div className="flex gap-3">
        <Button onClick={onRetryLogin} variant="outline">
          Try Google Sign-In Again
        </Button>
        {/* <Button onClick={onDemoLogin} className="bg-blue-600 hover:bg-blue-700">
          Continue with Demo Account
        </Button> */}
      </div>
    </div>
  );
}
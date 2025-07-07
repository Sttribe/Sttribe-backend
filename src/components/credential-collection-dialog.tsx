import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Eye, EyeOff, Shield, AlertCircle, CheckCircle } from "lucide-react";
import { Alert, AlertDescription } from "./ui/alert";

interface PlatformCredential {
  platformId: string;
  platformName: string;
  planName: string;
  email: string;
  password: string;
  profileName?: string;
  notes?: string;
}

interface CredentialCollectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedPlans: any[];
  onCredentialsCollected: (credentials: PlatformCredential[]) => void;
  onCancel: () => void;
}

export function CredentialCollectionDialog({
  open,
  onOpenChange,
  selectedPlans,
  onCredentialsCollected,
  onCancel
}: CredentialCollectionDialogProps) {
  const [credentials, setCredentials] = useState<PlatformCredential[]>([]);
  const [showPasswords, setShowPasswords] = useState<{[key: string]: boolean}>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const initializeCredentials = () => {
    if (selectedPlans.length > 0 && credentials.length === 0) {
      const initialCredentials = selectedPlans.map(plan => ({
        platformId: plan.platformId,
        platformName: plan.platformName,
        planName: plan.planName,
        email: '',
        password: '',
        profileName: '',
        notes: ''
      }));
      setCredentials(initialCredentials);
    }
  };

  // Initialize credentials when dialog opens
  if (open && credentials.length === 0) {
    initializeCredentials();
  }

  const updateCredential = (index: number, field: keyof PlatformCredential, value: string) => {
    setCredentials(prev => prev.map((cred, i) => 
      i === index ? { ...cred, [field]: value } : cred
    ));
  };

  const togglePasswordVisibility = (platformId: string) => {
    setShowPasswords(prev => ({
      ...prev,
      [platformId]: !prev[platformId]
    }));
  };

  const validateCredentials = () => {
    return credentials.every(cred => cred.email.trim() && cred.password.trim());
  };

  const handleSubmit = () => {
    if (!validateCredentials()) {
      return;
    }
    
    setIsProcessing(true);
    onCredentialsCollected(credentials);
  };

  const handleCancel = () => {
    setCredentials([]);
    setShowPasswords({});
    onCancel();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-blue-600" />
            Provide OTT Platform Credentials
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              These credentials will be securely shared with your tribe members to access the subscriptions.
              Make sure these are dedicated sharing accounts, not your personal accounts.
            </AlertDescription>
          </Alert>

          <div className="space-y-4">
            {credentials.map((credential, index) => (
              <Card key={credential.platformId} className="border-2">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <div 
                      className="w-4 h-4 rounded" 
                      style={{ backgroundColor: selectedPlans[index]?.color || '#6366f1' }}
                    />
                    {credential.platformName} - {credential.planName}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor={`email-${index}`} className="text-sm font-medium">
                        Email/Username *
                      </Label>
                      <Input
                        id={`email-${index}`}
                        type="email"
                        placeholder="Enter login email"
                        value={credential.email}
                        onChange={(e) => updateCredential(index, 'email', e.target.value)}
                        className="w-full"
                        required
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`password-${index}`} className="text-sm font-medium">
                        Password *
                      </Label>
                      <div className="relative">
                        <Input
                          id={`password-${index}`}
                          type={showPasswords[credential.platformId] ? "text" : "password"}
                          placeholder="Enter password"
                          value={credential.password}
                          onChange={(e) => updateCredential(index, 'password', e.target.value)}
                          className="w-full pr-10"
                          required
                        />
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                          onClick={() => togglePasswordVisibility(credential.platformId)}
                        >
                          {showPasswords[credential.platformId] ? (
                            <EyeOff className="h-4 w-4" />
                          ) : (
                            <Eye className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`profile-${index}`} className="text-sm font-medium">
                        Profile Name (Optional)
                      </Label>
                      <Input
                        id={`profile-${index}`}
                        type="text"
                        placeholder="e.g., Family Profile"
                        value={credential.profileName || ''}
                        onChange={(e) => updateCredential(index, 'profileName', e.target.value)}
                        className="w-full"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor={`notes-${index}`} className="text-sm font-medium">
                        Notes (Optional)
                      </Label>
                      <Input
                        id={`notes-${index}`}
                        type="text"
                        placeholder="Any special instructions"
                        value={credential.notes || ''}
                        onChange={(e) => updateCredential(index, 'notes', e.target.value)}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 p-2 rounded">
                    <CheckCircle className="h-4 w-4" />
                    <span>This account will be shared with {selectedPlans[index]?.memberCount || 1} tribe members</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Alert className="border-amber-200 bg-amber-50">
            <Shield className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              <strong>Security Note:</strong> Your credentials are encrypted and securely stored. 
              We recommend using dedicated sharing accounts rather than personal accounts for better security.
            </AlertDescription>
          </Alert>

          <div className="flex justify-between gap-4 pt-4">
            <Button 
              variant="outline" 
              onClick={handleCancel}
              disabled={isProcessing}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSubmit}
              disabled={!validateCredentials() || isProcessing}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              {isProcessing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Processing...
                </>
              ) : (
                'Proceed to Payment'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
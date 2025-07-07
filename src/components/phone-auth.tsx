import { useState, useEffect, useRef } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
// import { Alert, AlertDescription } from "./ui/alert";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Loader2, Phone, MessageSquare } from "lucide-react";
import { initializeRecaptcha, signInWithPhone, verifyOTP } from "../lib/firebase";
import { ConfirmationResult } from "firebase/auth";

interface PhoneAuthProps {
  onSuccess: (user: any) => void;
  onError: (error: string) => void;
}

export function PhoneAuth({ onSuccess, onError }: PhoneAuthProps) {
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const [countdown, setCountdown] = useState(0);
  const recaptchaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (countdown > 0) {
      timer = setTimeout(() => setCountdown(countdown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [countdown]);

  useEffect(() => {
    if (step === 'phone' && recaptchaRef.current) {
      try {
        initializeRecaptcha('recaptcha-container');
      } catch (error) {
        console.error("Error initializing recaptcha:", error);
      }
    }
  }, [step]);

  const formatPhoneNumber = (phone: string) => {
    // Remove all non-digits
    const digits = phone.replace(/\D/g, '');
    
    // Add +91 prefix for Indian numbers if not present
    if (digits.length === 10) {
      return `+91${digits}`;
    } else if (digits.length === 12 && digits.startsWith('91')) {
      return `+${digits}`;
    } else if (digits.length === 13 && digits.startsWith('91')) {
      return `+${digits}`;
    }
    
    return phone.startsWith('+') ? phone : `+${digits}`;
  };

  const handleSendOTP = async () => {
    if (!phoneNumber.trim()) {
      onError("Please enter your phone number");
      return;
    }

    setIsLoading(true);
    try {
      const formattedPhone = formatPhoneNumber(phoneNumber);
      console.log("Sending OTP to:", formattedPhone);
      
      const result = await signInWithPhone(formattedPhone);
      setConfirmationResult(result);
      setStep('otp');
      setCountdown(60);
      onError(""); // Clear any previous errors
    } catch (error: any) {
      console.error("Error sending OTP:", error);
      onError(error.message || "Failed to send OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim()) {
      onError("Please enter the OTP");
      return;
    }

    if (!confirmationResult) {
      onError("Please request a new OTP");
      return;
    }

    setIsLoading(true);
    try {
      const user = await verifyOTP(confirmationResult, otp);
      onSuccess(user);
    } catch (error: any) {
      console.error("Error verifying OTP:", error);
      onError(error.message || "Invalid OTP. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (countdown > 0) return;
    
    setOtp('');
    setStep('phone');
    setConfirmationResult(null);
  };

  const handleBack = () => {
    setStep('phone');
    setOtp('');
    setConfirmationResult(null);
    setCountdown(0);
  };

  if (step === 'otp') {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Verify OTP
          </CardTitle>
          <CardDescription>
            Enter the 6-digit code sent to {phoneNumber}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="otp">Enter OTP</Label>
            <Input
              id="otp"
              type="text"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              maxLength={6}
              className="text-center text-lg tracking-widest"
            />
          </div>

          <Button 
            onClick={handleVerifyOTP} 
            disabled={isLoading || otp.length !== 6}
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Verifying...
              </>
            ) : (
              'Verify OTP'
            )}
          </Button>

          <div className="flex justify-between text-sm">
            <Button variant="ghost" onClick={handleBack}>
              Back
            </Button>
            <Button 
              variant="ghost" 
              onClick={handleResendOTP}
              disabled={countdown > 0}
            >
              {countdown > 0 ? `Resend in ${countdown}s` : 'Resend OTP'}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="flex items-center justify-center gap-2">
          <Phone className="w-5 h-5" />
          Sign in with Phone
        </CardTitle>
        <CardDescription>
          Enter your mobile number to receive an OTP
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label htmlFor="phone">Mobile Number</Label>
          <Input
            id="phone"
            type="tel"
            placeholder="Enter your mobile number"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
          />
          <p className="text-xs text-muted-foreground mt-1">
            Format: +91XXXXXXXXXX or 10-digit number
          </p>
        </div>

        <div id="recaptcha-container" ref={recaptchaRef} className="flex justify-center"></div>

        <Button 
          onClick={handleSendOTP} 
          disabled={isLoading || !phoneNumber.trim()}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Sending OTP...
            </>
          ) : (
            'Send OTP'
          )}
        </Button>
      </CardContent>
    </Card>
  );
}
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Button } from "../components/ui/button";
import { Badge } from "../components/ui/badge";
import { Navigation } from "../components/navigation";
import { useToast } from "../hooks/use-toast";
import { formatCurrency } from "../lib/utils";
import { 
  TestTube, 
  Users, 
  CreditCard, 
  MessageSquare, 
  Eye, 
  Lock,
  CheckCircle,
  AlertCircle,
  Clock,
  Share2
} from "lucide-react";

export default function Demo() {
  const { toast } = useToast();
  const [currentStep, setCurrentStep] = useState(1);
  const [showCredentials, setShowCredentials] = useState(false);
  const [paymentCompleted, setPaymentCompleted] = useState(false);

  // Demo data
  const demoTribe = {
    name: "Family Streaming",
    members: [
      { name: "You (Owner)", status: "paid", amount: 163 },
      { name: "Sarah", status: "paid", amount: 163 },
      { name: "Mike", status: "pending", amount: 163 },
      { name: "Lisa", status: "pending", amount: 163 }
    ]
  };

  const demoSubscriptions = [
    { 
      platform: "Netflix", 
      price: 649, 
      splitAmount: 163, 
      credentials: { email: "family.netflix@gmail.com", password: "SecurePass123" }
    },
    { 
      platform: "Prime Video", 
      price: 299, 
      splitAmount: 163, 
      credentials: { email: "family.prime@gmail.com", password: "Prime2024!" }
    }
  ];

  const totalAmount = demoSubscriptions.reduce((sum, sub) => sum + sub.price, 0);
  const platformFee = Math.round(totalAmount * 0.09);
  const totalWithFee = totalAmount + platformFee;
  const splitAmount = Math.round(totalWithFee / demoTribe.members.length);

  const simulateWhatsAppNotification = () => {
    const message = `🎬 *Sttribe Payment Due*

Hi! Your share for streaming subscriptions is ready:

📱 *Netflix Premium* - ₹${formatCurrency(163)}
📺 *Prime Video* - ₹${formatCurrency(163)}
💰 *Platform Fee (9%)* - ₹${formatCurrency(platformFee / demoTribe.members.length)}

*Total Due: ${formatCurrency(splitAmount)}*

👥 Tribe: ${demoTribe.name}
⏰ Due: Today

Pay now to access credentials instantly!
💳 Pay via Sttribe app`;

    console.log("WhatsApp Message Content:", message);
    
    toast({
      title: "WhatsApp Notification Sent!",
      description: "Check browser console for message content"
    });
  };

  const simulateTestPayment = () => {
    setPaymentCompleted(true);
    toast({
      title: "Test Payment Completed!",
      description: `Paid ${formatCurrency(splitAmount)} successfully`
    });
  };

  const steps = [
    {
      id: 1,
      title: "Create Tribe & Add Subscriptions",
      description: "Set up your streaming tribe and add multiple platforms",
      action: () => setCurrentStep(2)
    },
    {
      id: 2,
      title: "Payment Splitting with 9% Fee",
      description: "Automatic cost division including platform fee",
      action: () => setCurrentStep(3)
    },
    {
      id: 3,
      title: "WhatsApp Notifications",
      description: "Send payment reminders to tribe members",
      action: simulateWhatsAppNotification
    },
    {
      id: 4,
      title: "Credentials Access Control",
      description: "View credentials only after payment completion",
      action: () => setShowCredentials(true)
    }
  ];

  return (
    <div className="min-h-screen bg-neutral-light">
      <Navigation />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-neutral-dark mb-2">
            Complete Feature Demo
          </h1>
          <p className="text-gray-600">
            Test all subscription sharing features with realistic data
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Demo Steps */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TestTube className="w-5 h-5" />
                  Demo Flow Steps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {steps.map((step) => (
                  <div key={step.id} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          currentStep >= step.id 
                            ? 'bg-green-100 text-green-600' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {currentStep > step.id ? <CheckCircle className="w-4 h-4" /> : step.id}
                        </div>
                        <div>
                          <h3 className="font-medium">{step.title}</h3>
                          <p className="text-sm text-gray-600">{step.description}</p>
                        </div>
                      </div>
                      <Button 
                        onClick={step.action}
                        size="sm"
                        disabled={currentStep < step.id}
                        variant={currentStep >= step.id ? "default" : "outline"}
                      >
                        {step.id === 3 ? "Send" : step.id === 4 ? "View" : "Next"}
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Payment Calculation Demo */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5" />
                  Payment Calculation
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Netflix Premium</span>
                    <span>{formatCurrency(649)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Prime Video</span>
                    <span>{formatCurrency(299)}</span>
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between">
                      <span>Subtotal</span>
                      <span>{formatCurrency(totalAmount)}</span>
                    </div>
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>Platform Fee (9%)</span>
                      <span>{formatCurrency(platformFee)}</span>
                    </div>
                    <div className="flex justify-between font-semibold border-t pt-2">
                      <span>Total</span>
                      <span>{formatCurrency(totalWithFee)}</span>
                    </div>
                    <div className="flex justify-between text-lg font-bold text-blue-600 bg-blue-50 p-2 rounded mt-2">
                      <span>Your Share (÷4)</span>
                      <span>{formatCurrency(splitAmount)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Demo Results */}
          <div className="space-y-6">
            {/* Tribe Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  {demoTribe.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {demoTribe.members.map((member, index) => (
                  <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-r from-blue-500 to-purple-600 flex items-center justify-center text-white text-sm font-medium">
                        {member.name.charAt(0)}
                      </div>
                      <span className="font-medium">{member.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm">{formatCurrency(member.amount)}</span>
                      <Badge variant={member.status === 'paid' ? 'default' : 'secondary'}>
                        {member.status === 'paid' ? (
                          <CheckCircle className="w-3 h-3 mr-1" />
                        ) : (
                          <Clock className="w-3 h-3 mr-1" />
                        )}
                        {member.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Credentials Demo */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {showCredentials ? <Eye className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  Subscription Credentials
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {demoSubscriptions.map((sub, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-medium">{sub.platform}</h3>
                      <Badge>{formatCurrency(sub.splitAmount)}</Badge>
                    </div>
                    
                    {showCredentials ? (
                      paymentCompleted ? (
                        <div className="space-y-2">
                          <div className="bg-green-50 p-3 rounded">
                            <p className="text-sm font-medium text-green-800">Email:</p>
                            <p className="text-sm text-green-700">{sub.credentials.email}</p>
                          </div>
                          <div className="bg-green-50 p-3 rounded">
                            <p className="text-sm font-medium text-green-800">Password:</p>
                            <p className="text-sm text-green-700">{sub.credentials.password}</p>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-red-50 border border-red-200 rounded p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertCircle className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-red-800">Payment Required</span>
                          </div>
                          <p className="text-sm text-red-700 mb-3">
                            Pay {formatCurrency(splitAmount)} to access credentials
                          </p>
                          <Button 
                            onClick={simulateTestPayment}
                            size="sm"
                            className="w-full bg-green-600 hover:bg-green-700"
                          >
                            <CreditCard className="w-4 h-4 mr-2" />
                            Pay {formatCurrency(splitAmount)} (Test)
                          </Button>
                        </div>
                      )
                    ) : (
                      <div className="bg-gray-50 p-4 rounded text-center">
                        <Lock className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                        <p className="text-sm text-gray-600">Click "View" in steps to see credentials</p>
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Feature Summary */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Working Features Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <CheckCircle className="w-8 h-8 mx-auto text-green-600 mb-2" />
                <h3 className="font-medium text-green-800">WhatsApp Notifications</h3>
                <p className="text-sm text-green-700">Automatic payment reminders with calculations</p>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <CheckCircle className="w-8 h-8 mx-auto text-blue-600 mb-2" />
                <h3 className="font-medium text-blue-800">Payment Splitting</h3>
                <p className="text-sm text-blue-700">9% platform fee included in calculations</p>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <CheckCircle className="w-8 h-8 mx-auto text-purple-600 mb-2" />
                <h3 className="font-medium text-purple-800">Access Control</h3>
                <p className="text-sm text-purple-700">Credentials locked until payment</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
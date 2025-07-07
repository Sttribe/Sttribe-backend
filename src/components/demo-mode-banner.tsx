import { useState } from "react";
import { Alert, AlertDescription } from "./ui/alert";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Info, Play, Users, CreditCard } from "lucide-react";

export function DemoModeBanner() {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <Alert className="mb-4 border-blue-200 bg-blue-50">
      <Info className="h-4 w-4" />
      <AlertDescription>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-800">
              <Play className="w-3 h-3 mr-1" />
              Demo Mode
            </Badge>
            <span className="text-sm">Experience complete subscription sharing workflow</span>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setShowDetails(!showDetails)}
            className="text-xs"
          >
            {showDetails ? 'Hide' : 'Show'} Demo Features
          </Button>
        </div>
        
        {showDetails && (
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <Users className="w-4 h-4 text-blue-600" />
              <div>
                <div className="font-medium">Tribe Management</div>
                <div className="text-gray-600">Create tribes, invite members, share costs</div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <CreditCard className="w-4 h-4 text-green-600" />
              <div>
                <div className="font-medium">Payment System</div>
                <div className="text-gray-600">Dummy payments, WhatsApp notifications</div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-2 bg-white rounded border">
              <Info className="w-4 h-4 text-purple-600" />
              <div>
                <div className="font-medium">Access Control</div>
                <div className="text-gray-600">Credentials hidden until payment</div>
              </div>
            </div>
          </div>
        )}
      </AlertDescription>
    </Alert>
  );
}
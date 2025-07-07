import { useState } from "react";
import { useAuth } from "../hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Badge } from "./ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Separator } from "./ui/separator";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger, DropdownMenuItem } from "./ui/dropdown-menu";
import { User, Settings, CreditCard, Phone, Mail, MapPin, Shield, LogOut, Edit, Save, X } from "lucide-react";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";

export function UserProfileDropdown() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showProfileDialog, setShowProfileDialog] = useState(false);
  const [showPaymentMethodsDialog, setShowPaymentMethodsDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editedProfile, setEditedProfile] = useState({
    firstName: "",
    lastName: "",
    phoneNumber: "",
    upiId: "",
    address: "",
    pincode: ""
  });

  const { data: userProfile } = useQuery({
    queryKey: ['/api/auth/profile'],
    enabled: !!user
  });

  const updateProfileMutation = useMutation({
    mutationFn: (data: any) => apiRequest('PUT', '/api/auth/profile', data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/auth/profile'] });
      setIsEditing(false);
      toast({
        title: "Profile Updated",
        description: "Your account details have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Update Failed",
        description: "Could not save your profile changes.",
        variant: "destructive"
      });
    }
  });

  const handleEditToggle = () => {
    if (!isEditing) {
      setEditedProfile({
        firstName: userProfile?.firstName || "",
        lastName: userProfile?.lastName || "",
        phoneNumber: userProfile?.phoneNumber || "",
        upiId: userProfile?.upiId || "",
        address: userProfile?.address || "",
        pincode: userProfile?.pincode || ""
      });
    }
    setIsEditing(!isEditing);
  };

  const handleSave = () => {
    updateProfileMutation.mutate(editedProfile);
  };

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <div 
            className="flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-lg p-1.5 border border-white/20 hover:border-white/40 transition-all duration-300 cursor-pointer"
            data-user-profile-trigger
          >
            <div className="relative">
              <img 
                src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'User')}&background=random`}
                alt="User profile" 
                className="w-8 h-8 rounded-md object-cover border border-white/30" 
              />
              <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-500 rounded-full border border-slate-900"></div>
            </div>
            <div className="hidden md:block">
              <p className="text-sm font-semibold text-white leading-none">
                {user?.displayName || user?.email?.split('@')[0] || 'User'}
              </p>
              <p className="text-xs text-slate-300 leading-none">Online</p>
            </div>
          </div>
        </DropdownMenuTrigger>
        
        <DropdownMenuContent align="end" className="w-56 bg-white/95 backdrop-blur-sm border border-gray-200">
          <div className="p-2">
            <div className="flex items-center space-x-2 mb-2">
              <img 
                src={user?.photoURL || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.displayName || 'User')}&background=random`}
                alt="User profile" 
                className="w-10 h-10 rounded-full object-cover" 
              />
              <div>
                <p className="text-sm font-medium">{user?.displayName || 'User'}</p>
                <p className="text-xs text-gray-500">{user?.email}</p>
              </div>
            </div>
          </div>
          
          <Separator />
          
          <DropdownMenuItem onClick={() => setShowProfileDialog(true)}>
            <User className="w-4 h-4 mr-2" />
            Account Details
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => setShowSettingsDialog(true)}>
            <Settings className="w-4 h-4 mr-2" />
            Settings
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={() => setShowPaymentMethodsDialog(true)}>
            <CreditCard className="w-4 h-4 mr-2" />
            Payment Methods
          </DropdownMenuItem>
          
          <Separator />
          
          <DropdownMenuItem onClick={handleLogout} className="text-red-600">
            <LogOut className="w-4 h-4 mr-2" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Profile Details Dialog */}
      <Dialog open={showProfileDialog} onOpenChange={setShowProfileDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="flex flex-row items-center justify-between">
            <DialogTitle className="flex items-center gap-2">
              <User className="w-5 h-5" />
              Account Details
            </DialogTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={handleEditToggle}
              disabled={updateProfileMutation.isPending}
            >
              {isEditing ? <X className="w-4 h-4" /> : <Edit className="w-4 h-4" />}
              {isEditing ? 'Cancel' : 'Edit'}
            </Button>
          </DialogHeader>

          <div className="space-y-6">
            {/* Basic Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Personal Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="firstName">First Name</Label>
                    {isEditing ? (
                      <Input
                        id="firstName"
                        value={editedProfile.firstName}
                        onChange={(e) => setEditedProfile({...editedProfile, firstName: e.target.value})}
                        placeholder="Enter first name"
                      />
                    ) : (
                      <p className="text-sm py-2">{userProfile?.firstName || 'Not provided'}</p>
                    )}
                  </div>
                  <div>
                    <Label htmlFor="lastName">Last Name</Label>
                    {isEditing ? (
                      <Input
                        id="lastName"
                        value={editedProfile.lastName}
                        onChange={(e) => setEditedProfile({...editedProfile, lastName: e.target.value})}
                        placeholder="Enter last name"
                      />
                    ) : (
                      <p className="text-sm py-2">{userProfile?.lastName || 'Not provided'}</p>
                    )}
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-gray-400" />
                    <p className="text-sm">{user?.email}</p>
                    <Badge variant="outline" className="text-xs">Verified</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Contact & Payment Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Phone className="w-4 h-4" />
                  Contact & Payment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  {isEditing ? (
                    <Input
                      id="phoneNumber"
                      value={editedProfile.phoneNumber}
                      onChange={(e) => setEditedProfile({...editedProfile, phoneNumber: e.target.value})}
                      placeholder="+91 XXXXX XXXXX"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <p className="text-sm">{userProfile?.phoneNumber || 'Not provided'}</p>
                      {userProfile?.phoneNumber && <Badge variant="outline" className="text-xs">Verified</Badge>}
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="upiId">UPI ID</Label>
                  {isEditing ? (
                    <Input
                      id="upiId"
                      value={editedProfile.upiId}
                      onChange={(e) => setEditedProfile({...editedProfile, upiId: e.target.value})}
                      placeholder="yourname@paytm / yourname@gpay"
                    />
                  ) : (
                    <div className="flex items-center gap-2">
                      <CreditCard className="w-4 h-4 text-gray-400" />
                      <p className="text-sm">{userProfile?.upiId || 'Not provided'}</p>
                      {userProfile?.upiId && <Badge variant="secondary" className="text-xs">Primary</Badge>}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Address Information */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Address Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="address">Address</Label>
                  {isEditing ? (
                    <Input
                      id="address"
                      value={editedProfile.address}
                      onChange={(e) => setEditedProfile({...editedProfile, address: e.target.value})}
                      placeholder="Enter your address"
                    />
                  ) : (
                    <p className="text-sm py-2">{userProfile?.address || 'Not provided'}</p>
                  )}
                </div>
                
                <div>
                  <Label htmlFor="pincode">PIN Code</Label>
                  {isEditing ? (
                    <Input
                      id="pincode"
                      value={editedProfile.pincode}
                      onChange={(e) => setEditedProfile({...editedProfile, pincode: e.target.value})}
                      placeholder="XXXXXX"
                    />
                  ) : (
                    <p className="text-sm py-2">{userProfile?.pincode || 'Not provided'}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Account Security */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Shield className="w-4 h-4" />
                  Account Security
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Two-Factor Authentication</p>
                    <p className="text-xs text-gray-500">Add an extra layer of security to your account</p>
                  </div>
                  <Badge variant="outline">Not Enabled</Badge>
                </div>
              </CardContent>
            </Card>

            {/* Save Button */}
            {isEditing && (
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={handleSave}
                  disabled={updateProfileMutation.isPending}
                  className="flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  {updateProfileMutation.isPending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Payment Methods Dialog */}
      <Dialog open={showPaymentMethodsDialog} onOpenChange={setShowPaymentMethodsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Payment Methods
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* UPI Section */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">UPI Payment</h3>
                <span className="text-sm text-green-600 bg-green-50 px-2 py-1 rounded">Primary</span>
              </div>
              <p className="text-sm text-gray-600 mb-2">UPI ID: {userProfile?.upiId || "Not configured"}</p>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  setShowPaymentMethodsDialog(false);
                  setShowProfileDialog(true);
                }}
              >
                {userProfile?.upiId ? "Update UPI ID" : "Add UPI ID"}
              </Button>
            </div>

            {/* Razorpay Integration */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Cards & Wallets</h3>
                <span className="text-sm text-blue-600">Razorpay</span>
              </div>
              <p className="text-sm text-gray-600 mb-3">
                Secure payment processing for subscriptions and tribe contributions
              </p>
              <div className="grid grid-cols-2 gap-2">
                <div className="text-center py-2 border rounded text-sm">💳 Cards</div>
                <div className="text-center py-2 border rounded text-sm">📱 Wallets</div>
                <div className="text-center py-2 border rounded text-sm">🏦 Net Banking</div>
                <div className="text-center py-2 border rounded text-sm">💰 UPI</div>
              </div>
            </div>

            {/* Auto-Pay Settings */}
            <div className="border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Auto-Pay</h3>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
              <p className="text-sm text-gray-600">
                Automatically pay for tribe subscriptions when due
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setShowPaymentMethodsDialog(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Settings Dialog */}
      <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              Settings
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            {/* Notification Settings */}
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Notifications</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Payment reminders</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Tribe invitations</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">New content alerts</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Privacy Settings */}
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Privacy</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Profile visibility</span>
                  <select className="text-sm border rounded px-2 py-1">
                    <option>Tribe members only</option>
                    <option>Public</option>
                    <option>Private</option>
                  </select>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Activity sharing</span>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" className="sr-only peer" defaultChecked />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Account Settings */}
            <div className="border rounded-lg p-4">
              <h3 className="font-medium mb-3">Account</h3>
              <div className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  📊 Export my data
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  🔄 Reset preferences
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start text-red-600 hover:text-red-700">
                  ⚠️ Delete account
                </Button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <Button variant="outline" onClick={() => setShowSettingsDialog(false)}>
              Close
            </Button>
            <Button>
              Save Changes
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
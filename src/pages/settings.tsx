import { useState, useEffect } from "react";
import { Button } from "../components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../components/ui/card";
import { Switch } from "../components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "../components/ui/dialog";
import { Alert, AlertDescription } from "../components/ui/alert";
import { Separator } from "../components/ui/separator";
import { Settings, X, Download, RotateCcw, AlertTriangle, Save } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { apiRequest } from "../lib/queryClient";
import { useToast } from "../hooks/use-toast";

interface UserSettings {
  paymentReminders: boolean;
  tribeInvitations: boolean;
  newContentAlerts: boolean;
  profileVisibility: 'public' | 'tribe-members' | 'private';
  activitySharing: boolean;
}

export default function SettingsPage() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  
  const [settings, setSettings] = useState<UserSettings>({
    paymentReminders: true,
    tribeInvitations: true,
    newContentAlerts: false,
    profileVisibility: 'tribe-members',
    activitySharing: true,
  });
  
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showResetDialog, setShowResetDialog] = useState(false);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  useEffect(() => {
    loadUserSettings();
  }, []);

  const loadUserSettings = async () => {
    try {
      const response = await apiRequest("GET", "/api/settings");
      if (response.settings) {
        setSettings(response.settings);
      }
    } catch (error) {
      console.error("Failed to load settings:", error);
    }
  };

  const updateSetting = (key: keyof UserSettings, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const saveSettings = async () => {
    if (!hasChanges) return;
    
    setIsLoading(true);
    try {
      await apiRequest("PUT", "/api/settings", { settings });
      setHasChanges(false);
      toast({
        title: "Settings saved",
        description: "Your preferences have been updated successfully.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const exportData = async () => {
    setIsLoading(true);
    try {
      const response = await apiRequest("GET", "/api/export-data");
      
      // Create and download the data export
      const blob = new Blob([JSON.stringify(response.data, null, 2)], {
        type: 'application/json'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sttribe-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      setShowExportDialog(false);
      toast({
        title: "Data exported",
        description: "Your data has been exported and downloaded.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export data. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetPreferences = async () => {
    setIsLoading(true);
    try {
      await apiRequest("POST", "/api/reset-preferences");
      setSettings({
        paymentReminders: true,
        tribeInvitations: true,
        newContentAlerts: false,
        profileVisibility: 'tribe-members',
        activitySharing: true,
      });
      setHasChanges(true);
      setShowResetDialog(false);
      toast({
        title: "Preferences reset",
        description: "Your preferences have been reset to defaults.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to reset preferences. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const deleteAccount = async () => {
    setIsLoading(true);
    try {
      await apiRequest("DELETE", "/api/account");
      toast({
        title: "Account deleted",
        description: "Your account has been permanently deleted.",
      });
      logout();
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to delete account. Please try again.",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Settings className="w-8 h-8 text-blue-600" />
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
            <p className="text-gray-600">Manage your account preferences and privacy settings</p>
          </div>
        </div>
        
        {hasChanges && (
          <Button 
            onClick={saveSettings} 
            disabled={isLoading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        )}
      </div>

      <div className="space-y-6">
        {/* Notifications Section */}
        <Card>
          <CardHeader>
            <CardTitle>Notifications</CardTitle>
            <CardDescription>
              Choose what notifications you'd like to receive
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Payment reminders</h4>
                <p className="text-sm text-gray-500">Get notified about upcoming payments</p>
              </div>
              <Switch
                checked={settings.paymentReminders}
                onCheckedChange={(checked) => updateSetting('paymentReminders', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Tribe invitations</h4>
                <p className="text-sm text-gray-500">Receive notifications for tribe invites</p>
              </div>
              <Switch
                checked={settings.tribeInvitations}
                onCheckedChange={(checked) => updateSetting('tribeInvitations', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">New content alerts</h4>
                <p className="text-sm text-gray-500">Get alerts about new shows and movies</p>
              </div>
              <Switch
                checked={settings.newContentAlerts}
                onCheckedChange={(checked) => updateSetting('newContentAlerts', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Privacy Section */}
        <Card>
          <CardHeader>
            <CardTitle>Privacy</CardTitle>
            <CardDescription>
              Control who can see your profile and activity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Profile visibility</h4>
                <p className="text-sm text-gray-500">Who can see your profile information</p>
              </div>
              <Select
                value={settings.profileVisibility}
                onValueChange={(value) => updateSetting('profileVisibility', value)}
              >
                <SelectTrigger className="w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="public">Everyone</SelectItem>
                  <SelectItem value="tribe-members">Tribe members only</SelectItem>
                  <SelectItem value="private">Only me</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-medium">Activity sharing</h4>
                <p className="text-sm text-gray-500">Share your viewing activity with tribe members</p>
              </div>
              <Switch
                checked={settings.activitySharing}
                onCheckedChange={(checked) => updateSetting('activitySharing', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Account Section */}
        <Card>
          <CardHeader>
            <CardTitle>Account</CardTitle>
            <CardDescription>
              Manage your account data and preferences
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              variant="outline"
              onClick={() => setShowExportDialog(true)}
              className="w-full justify-start"
            >
              <Download className="w-4 h-4 mr-2" />
              Export my data
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setShowResetDialog(true)}
              className="w-full justify-start"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset preferences
            </Button>
            
            <Separator />
            
            <Button
              variant="destructive"
              onClick={() => setShowDeleteDialog(true)}
              className="w-full justify-start"
            >
              <AlertTriangle className="w-4 h-4 mr-2" />
              Delete account
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Export Data Dialog */}
      <Dialog open={showExportDialog} onOpenChange={setShowExportDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Export Your Data</DialogTitle>
            <DialogDescription>
              Download a copy of all your data including profile information, tribes, subscriptions, and activity.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExportDialog(false)}>
              Cancel
            </Button>
            <Button onClick={exportData} disabled={isLoading}>
              {isLoading ? "Exporting..." : "Download Data"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Reset Preferences Dialog */}
      <Dialog open={showResetDialog} onOpenChange={setShowResetDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reset Preferences</DialogTitle>
            <DialogDescription>
              This will reset all your notification and privacy preferences to their default values. This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowResetDialog(false)}>
              Cancel
            </Button>
            <Button onClick={resetPreferences} disabled={isLoading}>
              {isLoading ? "Resetting..." : "Reset Preferences"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Account Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Account</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete your account and remove all your data from our servers.
            </DialogDescription>
          </DialogHeader>
          <Alert className="my-4">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Warning: This will permanently delete all your tribes, subscriptions, and payment history.
            </AlertDescription>
          </Alert>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={deleteAccount} disabled={isLoading}>
              {isLoading ? "Deleting..." : "Delete Account"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
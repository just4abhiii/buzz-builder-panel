import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  User,
  Mail,
  Lock,
  Bell,
  Shield,
  Eye,
  EyeOff,
  Loader2,
  Save,
  Copy,
  Check,
  RefreshCw,
  Key,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import SpeedTemplatesSection from "@/components/settings/SpeedTemplatesSection";

const Settings = () => {
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  
  const [profile, setProfile] = useState({
    fullName: "",
    email: "",
    apiKey: "",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    new: "",
    confirm: "",
  });

  const [notifications, setNotifications] = useState({
    orderUpdates: true,
    walletAlerts: true,
    promotions: false,
    weeklyReport: true,
  });

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (data) {
      setProfile({
        fullName: data.full_name || "",
        email: data.email || user.email || "",
        apiKey: data.api_key || "",
      });
    }
  };

  const handleUpdateProfile = async () => {
    if (!user) return;
    
    // 🚀 INSTANT: Show success immediately
    toast.success("Profile updated successfully");
    
    // Fire-and-forget: Process in background
    supabase
      .from("profiles")
      .update({ full_name: profile.fullName })
      .eq("user_id", user.id)
      .then(({ error }) => {
        if (error) {
          toast.error("Failed to update profile - please try again");
        }
      });
  };

  const handleUpdatePassword = async () => {
    if (passwords.new !== passwords.confirm) {
      toast.error("New passwords don't match");
      return;
    }

    if (passwords.new.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }

    // 🚀 INSTANT: Show success and clear form immediately
    toast.success("Password updated successfully");
    setPasswords({ current: "", new: "", confirm: "" });

    // Fire-and-forget: Process in background
    supabase.auth.updateUser({
      password: passwords.new,
    }).then(({ error }) => {
      if (error) {
        toast.error("Password update failed: " + error.message);
      }
    });
  };

  const handleCopyApiKey = async () => {
    await navigator.clipboard.writeText(profile.apiKey);
    setCopied(true);
    toast.success("API key copied to clipboard");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRegenerateApiKey = async () => {
    if (!user) return;
    
    const newApiKey = crypto.randomUUID();
    
    // 🚀 INSTANT: Update UI and show success immediately
    setProfile({ ...profile, apiKey: newApiKey });
    toast.success("API key regenerated successfully");

    // Fire-and-forget: Process in background
    supabase
      .from("profiles")
      .update({ api_key: newApiKey })
      .eq("user_id", user.id)
      .then(({ error }) => {
        if (error) {
          toast.error("Failed to save new API key - please refresh");
        }
      });
  };

  return (
    <DashboardLayout>
      <div className="space-y-6 sm:space-y-8 max-w-4xl">
        {/* Header */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
            Settings
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Manage your account settings and preferences.
          </p>
        </div>

        {/* Profile Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card>
            <CardHeader className="px-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <User className="w-4 h-4 sm:w-5 sm:h-5" />
                Profile Information
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Update your personal information and email address.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 space-y-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-sm">Full Name</Label>
                  <Input
                    id="fullName"
                    value={profile.fullName}
                    onChange={(e) =>
                      setProfile({ ...profile, fullName: e.target.value })
                    }
                    placeholder="Enter your name"
                    className="h-11 sm:h-10 touch-manipulation"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm">Email Address</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                      id="email"
                      value={profile.email}
                      className="pl-10 h-11 sm:h-10"
                      disabled
                    />
                  </div>
                </div>
              </div>
              <Button onClick={handleUpdateProfile} disabled={isLoading} className="h-10 touch-manipulation">
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                Save Changes
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Speed Templates Section */}
        <SpeedTemplatesSection />

        {/* API Access */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card>
            <CardHeader className="px-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Key className="w-4 h-4 sm:w-5 sm:h-5" />
                API Access
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Your API key for integrating with our services.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">Your API Key</Label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Input
                      value={profile.apiKey}
                      type={showPassword ? "text" : "password"}
                      readOnly
                      className="pr-10 font-mono text-xs sm:text-sm h-11 sm:h-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground touch-manipulation"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="icon" onClick={handleCopyApiKey} className="h-11 w-11 sm:h-10 sm:w-10 touch-manipulation">
                      {copied ? (
                        <Check className="w-4 h-4 text-success" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </Button>
                    <Button variant="outline" size="icon" onClick={handleRegenerateApiKey} className="h-11 w-11 sm:h-10 sm:w-10 touch-manipulation">
                      <RefreshCw className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="text-[10px] sm:text-xs text-muted-foreground">
                  Keep your API key secret. Never share it publicly.
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Password */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card>
            <CardHeader className="px-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Lock className="w-4 h-4 sm:w-5 sm:h-5" />
                Change Password
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Update your password to keep your account secure.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 space-y-4">
              <div className="grid gap-4">
                <div className="space-y-2">
                  <Label htmlFor="currentPassword" className="text-sm">Current Password</Label>
                  <Input
                    id="currentPassword"
                    type="password"
                    value={passwords.current}
                    onChange={(e) =>
                      setPasswords({ ...passwords, current: e.target.value })
                    }
                    placeholder="••••••••"
                    className="h-11 sm:h-10 touch-manipulation"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="newPassword" className="text-sm">New Password</Label>
                  <Input
                    id="newPassword"
                    type="password"
                    value={passwords.new}
                    onChange={(e) =>
                      setPasswords({ ...passwords, new: e.target.value })
                    }
                    placeholder="••••••••"
                    className="h-11 sm:h-10 touch-manipulation"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmPassword" className="text-sm">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={passwords.confirm}
                    onChange={(e) =>
                      setPasswords({ ...passwords, confirm: e.target.value })
                    }
                    placeholder="••••••••"
                    className="h-11 sm:h-10 touch-manipulation"
                  />
                </div>
              </div>
              <Button onClick={handleUpdatePassword} disabled={isLoading} className="h-10 touch-manipulation">
                {isLoading ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Shield className="w-4 h-4 mr-2" />
                )}
                Update Password
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card>
            <CardHeader className="px-4 sm:px-6">
              <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                <Bell className="w-4 h-4 sm:w-5 sm:h-5" />
                Notification Preferences
              </CardTitle>
              <CardDescription className="text-xs sm:text-sm">
                Choose what notifications you want to receive.
              </CardDescription>
            </CardHeader>
            <CardContent className="px-4 sm:px-6 space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base text-foreground">Order Updates</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Get notified when your orders start and complete.
                    </p>
                  </div>
                  <Switch
                    checked={notifications.orderUpdates}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, orderUpdates: checked })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base text-foreground">Wallet Alerts</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Get notified for deposits and low balance.
                    </p>
                  </div>
                  <Switch
                    checked={notifications.walletAlerts}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, walletAlerts: checked })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base text-foreground">Promotions</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Receive offers and promotional content.
                    </p>
                  </div>
                  <Switch
                    checked={notifications.promotions}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, promotions: checked })
                    }
                  />
                </div>
                <Separator />
                <div className="flex items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm sm:text-base text-foreground">Weekly Report</p>
                    <p className="text-xs sm:text-sm text-muted-foreground">
                      Get a summary of your weekly activity.
                    </p>
                  </div>
                  <Switch
                    checked={notifications.weeklyReport}
                    onCheckedChange={(checked) =>
                      setNotifications({ ...notifications, weeklyReport: checked })
                    }
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;

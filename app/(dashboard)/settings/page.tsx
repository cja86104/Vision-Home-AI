import { redirect } from "next/navigation";

<<<<<<< HEAD
export default function SettingsPage() {
  redirect("/settings/profile");
=======
import * as React from 'react';
import { useRouter } from 'next/navigation';
import {
  User,
  Lock,
  Bell,
  Trash2,
  Save,
  Loader2,
  Shield,
  Eye,
  EyeOff,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { PageHeader } from '@/components/ui/section-header';
import { toast } from '@/lib/hooks/use-toast';

// =============================================================================
// SETTINGS PAGE
// =============================================================================

export default function AccountSettingsPage() {
  const router = useRouter();

  // Profile state
  const [fullName, setFullName] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [isLoadingProfile, setIsLoadingProfile] = React.useState(true);
  const [isSavingProfile, setIsSavingProfile] = React.useState(false);

  // Password state
  const [currentPassword, setCurrentPassword] = React.useState('');
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [showPasswords, setShowPasswords] = React.useState(false);
  const [isSavingPassword, setIsSavingPassword] = React.useState(false);

  // Notification preferences
  const [emailTransformations, setEmailTransformations] = React.useState(true);
  const [emailTips, setEmailTips] = React.useState(true);
  const [emailMarketing, setEmailMarketing] = React.useState(false);
  const [isSavingNotifications, setIsSavingNotifications] = React.useState(false);

  // Delete account
  const [deleteConfirmText, setDeleteConfirmText] = React.useState('');
  const [isDeleting, setIsDeleting] = React.useState(false);

  // =============================================================================
  // FETCH PROFILE
  // =============================================================================

  React.useEffect(() => {
    async function fetchProfile() {
      setIsLoadingProfile(true);
      try {
        const res = await fetch('/api/user/profile');
        if (res.ok) {
          const data = await res.json();
          setFullName(data.fullName || '');
          setEmail(data.email || '');
          setEmailTransformations(data.notifications?.transformations ?? true);
          setEmailTips(data.notifications?.tips ?? true);
          setEmailMarketing(data.notifications?.marketing ?? false);
        }
      } catch (err) {
        console.error('Failed to fetch profile:', err);
      } finally {
        setIsLoadingProfile(false);
      }
    }

    fetchProfile();
  }, []);

  // =============================================================================
  // SAVE PROFILE
  // =============================================================================

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      toast.error({ title: 'Name is required' });
      return;
    }

    setIsSavingProfile(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName: fullName.trim() }),
      });

      if (res.ok) {
        toast.success({ title: 'Profile updated' });
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update profile');
      }
    } catch (err) {
      toast.error({
        title: 'Update failed',
        description: err instanceof Error ? err.message : 'Please try again',
      });
    } finally {
      setIsSavingProfile(false);
    }
  };

  // =============================================================================
  // CHANGE PASSWORD
  // =============================================================================

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      toast.error({ title: 'All password fields are required' });
      return;
    }

    if (newPassword.length < 8) {
      toast.error({ title: 'Password must be at least 8 characters' });
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error({ title: 'New passwords do not match' });
      return;
    }

    setIsSavingPassword(true);
    try {
      const res = await fetch('/api/user/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      });

      if (res.ok) {
        toast.success({ title: 'Password updated' });
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        const data = await res.json();
        throw new Error(data.error || 'Failed to update password');
      }
    } catch (err) {
      toast.error({
        title: 'Password update failed',
        description: err instanceof Error ? err.message : 'Please try again',
      });
    } finally {
      setIsSavingPassword(false);
    }
  };

  // =============================================================================
  // SAVE NOTIFICATIONS
  // =============================================================================

  const handleSaveNotifications = async () => {
    setIsSavingNotifications(true);
    try {
      const res = await fetch('/api/user/notifications', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transformations: emailTransformations,
          tips: emailTips,
          marketing: emailMarketing,
        }),
      });

      if (res.ok) {
        toast.success({ title: 'Notification preferences saved' });
      } else {
        throw new Error('Failed to save preferences');
      }
    } catch {
      toast.error({ title: 'Failed to save preferences' });
    } finally {
      setIsSavingNotifications(false);
    }
  };

  // =============================================================================
  // DELETE ACCOUNT
  // =============================================================================

  const handleDeleteAccount = async () => {
    if (deleteConfirmText !== 'DELETE') {
      toast.error({ title: 'Please type DELETE to confirm' });
      return;
    }

    setIsDeleting(true);
    try {
      const res = await fetch('/api/user/account', {
        method: 'DELETE',
      });

      if (res.ok) {
        toast.success({ title: 'Account deleted' });
        router.push('/');
      } else {
        throw new Error('Failed to delete account');
      }
    } catch {
      toast.error({ title: 'Failed to delete account' });
    } finally {
      setIsDeleting(false);
    }
  };

  // =============================================================================
  // RENDER
  // =============================================================================

  if (isLoadingProfile) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <PageHeader
        title="Account Settings"
        description="Manage your account preferences and security"
      />

      {/* Profile Information */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5 text-primary" />
            Profile Information
          </CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="fullName">Full Name</Label>
            <Input
              id="fullName"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="John Doe"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              disabled
              className="bg-muted"
            />
            <p className="text-xs text-muted-foreground">
              Email cannot be changed. Contact support if needed.
            </p>
          </div>

          <Button onClick={handleSaveProfile} disabled={isSavingProfile}>
            {isSavingProfile ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Password */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Lock className="h-5 w-5 text-primary" />
            Change Password
          </CardTitle>
          <CardDescription>Update your password to keep your account secure</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="absolute right-0 top-0 h-full px-3 hover:bg-transparent"
                onClick={() => setShowPasswords(!showPasswords)}
              >
                {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <Input
              id="newPassword"
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="••••••••"
            />
            <p className="text-xs text-muted-foreground">
              Minimum 8 characters
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Confirm New Password</Label>
            <Input
              id="confirmPassword"
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••••"
            />
            {confirmPassword && newPassword !== confirmPassword && (
              <p className="text-xs text-destructive">Passwords do not match</p>
            )}
            {confirmPassword && newPassword === confirmPassword && (
              <p className="text-xs text-green-600 flex items-center gap-1">
                <Check className="h-3 w-3" />
                Passwords match
              </p>
            )}
          </div>

          <Button
            onClick={handleChangePassword}
            disabled={isSavingPassword || !currentPassword || !newPassword || newPassword !== confirmPassword}
          >
            {isSavingPassword ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Updating...
              </>
            ) : (
              <>
                <Shield className="mr-2 h-4 w-4" />
                Update Password
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Notification Preferences */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5 text-primary" />
            Notification Preferences
          </CardTitle>
          <CardDescription>Choose what emails you want to receive</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Transformation Updates</Label>
              <p className="text-sm text-muted-foreground">
                Get notified when transformations complete
              </p>
            </div>
            <Switch
              checked={emailTransformations}
              onCheckedChange={setEmailTransformations}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Tips & Tutorials</Label>
              <p className="text-sm text-muted-foreground">
                Receive helpful tips for better results
              </p>
            </div>
            <Switch
              checked={emailTips}
              onCheckedChange={setEmailTips}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Product Updates</Label>
              <p className="text-sm text-muted-foreground">
                News about new features and improvements
              </p>
            </div>
            <Switch
              checked={emailMarketing}
              onCheckedChange={setEmailMarketing}
            />
          </div>

          <Button
            variant="outline"
            onClick={handleSaveNotifications}
            disabled={isSavingNotifications}
          >
            {isSavingNotifications ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Preferences'
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Danger Zone */}
      <Card className="border-destructive/50">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Danger Zone
          </CardTitle>
          <CardDescription>
            Irreversible and destructive actions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-medium">Delete Account</h4>
              <p className="text-sm text-muted-foreground">
                Permanently delete your account and all data
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete Account
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                  <AlertDialogDescription className="space-y-2">
                    <p>
                      This action cannot be undone. This will permanently delete your account
                      and remove all your data including:
                    </p>
                    <ul className="list-disc list-inside text-sm space-y-1">
                      <li>All projects and transformations</li>
                      <li>Cost estimates and saved data</li>
                      <li>Account settings and preferences</li>
                      <li>Subscription and billing history</li>
                    </ul>
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <div className="space-y-2 py-4">
                  <Label htmlFor="deleteConfirm">
                    Type <span className="font-bold">DELETE</span> to confirm
                  </Label>
                  <Input
                    id="deleteConfirm"
                    value={deleteConfirmText}
                    onChange={(e) => setDeleteConfirmText(e.target.value)}
                    placeholder="DELETE"
                  />
                </div>
                <AlertDialogFooter>
                  <AlertDialogCancel onClick={() => setDeleteConfirmText('')}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={handleDeleteAccount}
                    disabled={deleteConfirmText !== 'DELETE' || isDeleting}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                  >
                    {isDeleting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      'Delete Account'
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
>>>>>>> dccf8fb320fb92697c12741ac812120be860cfb8
}

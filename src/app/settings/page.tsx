"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  User as UserIcon,
  Settings as SettingsIcon,
  Bell,
  Save,
} from "lucide-react";
import Link from "next/link";
import {
  getCurrentUser,
  updateUserPreferences,
  type User,
  type UserPreferences,
} from "@/app/actions/user";
import { getAvailableTopics } from "@/app/actions/topics";

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  const [preferences, setPreferences] = useState<UserPreferences>({
    difficulty: "Medium",
    topics: [],
    dailyGoal: 10,
    notifications: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [availableTopics, setAvailableTopics] = useState<string[]>([]);

  useEffect(() => {
    loadUserData();
  });

  const loadUserData = async () => {
    try {
      setLoading(true);
      const [currentUser, topics] = await Promise.all([
        getCurrentUser(),
        getAvailableTopics(),
      ]);

      if (!currentUser) {
        router.push("/login");
        return;
      }

      setUser(currentUser);
      setAvailableTopics(topics);

      if (currentUser.preferences) {
        setPreferences({
          difficulty: currentUser.preferences.difficulty || "Medium",
          topics: currentUser.preferences.topics || [],
          dailyGoal: currentUser.preferences.dailyGoal || 10,
          notifications:
            currentUser.preferences.notifications !== undefined
              ? currentUser.preferences.notifications
              : true,
        });
      }
    } catch (err) {
      console.log(err);
      setError("Failed to load user data");
    } finally {
      setLoading(false);
    }
  };

  const handleSavePreferences = async () => {
    try {
      setSaving(true);
      setError(null);
      setSuccess(null);

      const result = await updateUserPreferences(preferences);

      if (result.success) {
        setSuccess("Preferences updated successfully!");
      } else {
        setError(result.error || "Failed to update preferences");
      }
    } catch (err) {
      console.log(err);
      setError("Failed to save preferences");
    } finally {
      setSaving(false);
    }
  };

  const toggleTopic = (topic: string) => {
    setPreferences((prev) => ({
      ...prev,
      topics: (prev.topics || []).includes(topic)
        ? (prev.topics || []).filter((t) => t !== topic)
        : [...(prev.topics || []), topic],
    }));
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">Loading settings...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center space-x-4 mb-8">
          <Button variant="outline" size="sm" asChild>
            <Link href="/dashboard">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground">
              Manage your account and learning preferences
            </p>
          </div>
        </div>

        {error && (
          <Alert className="mb-6" variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6" variant="default">
            <AlertDescription className="text-green-600">
              {success}
            </AlertDescription>
          </Alert>
        )}

        <Tabs defaultValue="preferences" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="preferences">Learning Preferences</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
          </TabsList>

          <TabsContent value="preferences" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <SettingsIcon className="h-5 w-5" />
                  <span>Learning Preferences</span>
                </CardTitle>
                <CardDescription>
                  Customize your learning experience and study goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Difficulty Level */}
                <div className="space-y-2">
                  <Label htmlFor="difficulty">Default Difficulty Level</Label>
                  <Select
                    value={preferences.difficulty}
                    onValueChange={(value: "Easy" | "Medium" | "Hard") =>
                      setPreferences((prev) => ({ ...prev, difficulty: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select difficulty" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Easy">Easy</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Hard">Hard</SelectItem>
                    </SelectContent>
                  </Select>
                  <p className="text-sm text-muted-foreground">
                    This will be your default difficulty when starting new
                    quizzes
                  </p>
                </div>

                {/* Daily Goal */}
                <div className="space-y-2">
                  <Label htmlFor="dailyGoal">Daily Question Goal</Label>
                  <Input
                    id="dailyGoal"
                    type="number"
                    min="1"
                    max="100"
                    value={preferences.dailyGoal}
                    onChange={(e) =>
                      setPreferences((prev) => ({
                        ...prev,
                        dailyGoal: parseInt(e.target.value) || 10,
                      }))
                    }
                  />
                  <p className="text-sm text-muted-foreground">
                    Number of questions you aim to answer each day
                  </p>
                </div>

                {/* Topic Preferences */}
                <div className="space-y-3">
                  <Label>Preferred Study Topics</Label>
                  <p className="text-sm text-muted-foreground">
                    Select topics you want to focus on. These will be
                    prioritized in recommendations.
                  </p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableTopics.map((topic) => (
                      <button
                        key={topic}
                        onClick={() => toggleTopic(topic)}
                        className={`p-2 text-sm border rounded-md transition-colors ${
                          (preferences.topics || []).includes(topic) // Add null check here
                            ? "bg-primary text-primary-foreground border-primary"
                            : "bg-background hover:bg-muted border-border"
                        }`}
                      >
                        {topic}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1 mt-2">
                    {(preferences.topics || []).map((topic) => (
                      <Badge key={topic} variant="default">
                        {topic}
                      </Badge>
                    ))}
                  </div>
                </div>

                <Separator />

                <Button
                  onClick={handleSavePreferences}
                  disabled={saving}
                  className="w-full"
                >
                  {saving ? (
                    <>Saving...</>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Preferences
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <UserIcon className="h-5 w-5" />
                  <span>Account Information</span>
                </CardTitle>
                <CardDescription>
                  View and manage your account details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input value={user?.name || ""} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input value={user?.email || ""} disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Member Since</Label>
                    <Input
                      value={
                        user?.createdAt
                          ? new Date(user.createdAt).toLocaleDateString()
                          : ""
                      }
                      disabled
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Last Login</Label>
                    <Input
                      value={
                        user?.lastLogin
                          ? new Date(user.lastLogin).toLocaleDateString()
                          : ""
                      }
                      disabled
                    />
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <h4 className="font-medium">Account Actions</h4>
                  <div className="space-y-2">
                    <Button variant="outline" disabled>
                      Change Password
                    </Button>
                    <p className="text-sm text-muted-foreground">
                      Contact support to change your password
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Bell className="h-5 w-5" />
                  <span>Notification Settings</span>
                </CardTitle>
                <CardDescription>
                  Control when and how you receive notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label>Push Notifications</Label>
                    <p className="text-sm text-muted-foreground">
                      Receive notifications about your learning progress and
                      reminders
                    </p>
                  </div>
                  <Switch
                    checked={preferences.notifications}
                    onCheckedChange={(checked) =>
                      setPreferences((prev) => ({
                        ...prev,
                        notifications: checked,
                      }))
                    }
                  />
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Daily Goal Reminders</Label>
                      <p className="text-sm text-muted-foreground">
                        Get reminded if you haven&apos;t reached your daily
                        question goal
                      </p>
                    </div>
                    <Switch disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Achievement Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Be notified when you unlock new achievements
                      </p>
                    </div>
                    <Switch disabled />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Weekly Progress Summary</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive a weekly email with your learning progress
                      </p>
                    </div>
                    <Switch disabled />
                  </div>
                </div>

                <Separator />

                <Button
                  onClick={handleSavePreferences}
                  disabled={saving}
                  className="w-full"
                >
                  {saving ? (
                    <>Saving...</>
                  ) : (
                    <>
                      <Save className="h-4 w-4 mr-2" />
                      Save Notification Settings
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

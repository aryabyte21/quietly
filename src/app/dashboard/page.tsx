'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Trophy, 
  Target, 
  TrendingUp, 
  Clock, 
  Brain, 
  BookOpen,
  BarChart3,
  Calendar,
  Award,
  Zap,
  Star,
  Users,
  Settings,
  LogOut,
  RefreshCw
} from "lucide-react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { 
  getCurrentUser, 
  getUserStats, 
  getUserActivity, 
  getTopicMastery, 
  getUserAchievements,
  logoutUser,
  type User,
  type UserStats,
  type UserActivity,
  type TopicMastery,
  type Achievement
} from '@/app/actions/user';
import PerformanceChart from '@/components/dashboard/PerformanceChart';
import TopicMasteryChart from '@/components/dashboard/TopicMasteryChart';
import LearningInsights from '@/components/dashboard/LearningInsights';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [activity, setActivity] = useState<UserActivity[]>([]);
  const [topics, setTopics] = useState<TopicMastery[]>([]);
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<number>(Date.now());

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async (forceRefresh = false) => {
    try {
      setLoading(true);
      setError(null);

      // Check if user is authenticated
      const currentUser = await getCurrentUser();
      if (!currentUser) {
        router.push('/login');
        return;
      }

      setUser(currentUser);

      // Add cache-busting for real-time updates
      const timestamp = forceRefresh ? Date.now() : lastRefresh;
      
      // Load all user data in parallel with fresh data
      const [userStats, userActivity, topicMastery, userAchievements] = await Promise.all([
        getUserStats(), // Make sure this is fetching real-time data
        getUserActivity(),
        getTopicMastery(),
        getUserAchievements()
      ]);

      setStats(userStats);
      setActivity(userActivity);
      setTopics(topicMastery);
      setAchievements(userAchievements);
      
      if (forceRefresh) {
        setLastRefresh(Date.now());
      }
    } catch (err) {
      console.error('Failed to load user data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logoutUser();
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const progressToNextLevel = stats ? (stats.xp / stats.nextLevelXp) * 100 : 0;

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center space-x-2">
              <RefreshCw className="h-6 w-6 animate-spin" />
              <span>Loading dashboard...</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <Alert className="mb-6" variant="destructive">
            <AlertDescription>
              {error}
              <Button variant="outline" size="sm" onClick={() => loadUserData()} className="ml-4">
                Try Again
              </Button>
            </AlertDescription>
          </Alert>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome back, {user?.name || 'Student'}!
            </h1>
            <p className="text-lg text-muted-foreground">
              Track your progress and insights across all quiz topics
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" onClick={() => loadUserData(true)}>
              <RefreshCw className="h-4 w-4 mr-2" />
              Refresh
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/settings">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Link>
            </Button>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Quiz Accuracy</CardTitle>
              <Target className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.accuracy.toFixed(1)}%</div>
              <p className="text-xs text-muted-foreground">
                {stats?.correctAnswers} of {stats?.questionsAnswered} correct
              </p>
              <Progress value={stats?.accuracy || 0} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats?.streak}</div>
              <p className="text-xs text-muted-foreground">
                Correct answers in a row
              </p>
              <div className="flex items-center mt-2">
                {[...Array(Math.min(stats?.streak || 0, 10))].map((_, i) => (
                  <Star key={i} className="h-3 w-3 text-yellow-400 fill-current" />
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Learning Level</CardTitle>
              <Trophy className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">Level {stats?.level}</div>
              <p className="text-xs text-muted-foreground">
                {stats?.xp} / {stats?.nextLevelXp} XP
              </p>
              <Progress value={progressToNextLevel} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Study Time</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {Math.floor((stats?.timeSpent || 0) / 60)}h {(stats?.timeSpent || 0) % 60}m
              </div>
              <p className="text-xs text-muted-foreground">
                Total time spent learning
              </p>
              <div className="mt-2 text-xs text-green-600">
                {stats?.topicsStudied} topics studied
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="topics">Topics</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="activity">Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Performance Analytics Chart */}
            <PerformanceChart />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Recent Performance */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <BarChart3 className="h-5 w-5" />
                    <span>Recent Performance</span>
                  </CardTitle>
                  <CardDescription>Your quiz scores over the last week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {activity.slice(0, 5).map((item, index) => (
                      <div key={item.id} className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium">{item.topic}</div>
                          <div className="text-sm text-muted-foreground">
                            {item.questions} questions • {new Date(item.date).toLocaleDateString()}
                          </div>
                        </div>
                        <Badge 
                          variant={item.score >= 80 ? "default" : "secondary"}
                          className="ml-2"
                        >
                          {item.score}%
                        </Badge>
                      </div>
                    ))}
                    {activity.length === 0 && (
                      <div className="text-center py-8">
                        <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                        <p className="text-muted-foreground">No recent activity</p>
                        <p className="text-sm text-muted-foreground">Start taking quizzes to see your performance!</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Weekly Progress Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <TrendingUp className="h-5 w-5" />
                    <span>Weekly Progress</span>
                  </CardTitle>
                  <CardDescription>Questions answered each day this week</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {stats?.weeklyProgress?.map((day, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div className="flex items-center space-x-3 flex-1">
                          <span className="text-sm font-medium w-12">{day.day}</span>
                          <div className="flex-1">
                            <Progress value={(day.questions / 25) * 100} className="h-2" />
                          </div>
                        </div>
                        <div className="text-right ml-4">
                          <div className="text-sm font-medium">{day.questions}</div>
                          <div className="text-xs text-muted-foreground">{day.accuracy}%</div>
                        </div>
                      </div>
                    )) || <div className="text-sm text-muted-foreground">No weekly data available</div>}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Learning Insights */}
            <LearningInsights />

            {/* Study Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Brain className="h-5 w-5" />
                  <span>Study Recommendations</span>
                </CardTitle>
                <CardDescription>Areas to focus on next</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {topics
                    .filter(topic => topic.strength === 'weak')
                    .slice(0, 2)
                    .map((topic, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{topic.name}</h4>
                          <Badge variant="secondary">{topic.mastery}% mastery</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Your weakest topic. Focus on improving your understanding.
                        </p>
                        <Button size="sm" className="w-full" asChild>
                          <Link href="/quiz-enhanced">
                            <BookOpen className="h-4 w-4 mr-2" />
                            Study Now
                          </Link>
                        </Button>
                      </div>
                    ))}
                  
                  {topics
                    .filter(topic => topic.strength === 'strong')
                    .slice(0, 1)
                    .map((topic, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{topic.name}</h4>
                          <Badge variant="outline">Review recommended</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          Great progress! Keep up the momentum with review questions.
                        </p>
                        <Button size="sm" variant="outline" className="w-full" asChild>
                          <Link href="/quiz-enhanced">
                            <Target className="h-4 w-4 mr-2" />
                            Quick Review
                          </Link>
                        </Button>
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Jump back into learning</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button asChild className="h-auto p-6 flex-col space-y-2">
                    <Link href="/quiz-enhanced">
                      <Target className="h-8 w-8" />
                      <span className="font-medium">Start New Quiz</span>
                      <span className="text-xs opacity-80">Test your knowledge</span>
                    </Link>
                  </Button>
                  
                  <Button asChild variant="outline" className="h-auto p-6 flex-col space-y-2">
                    <Link href="/chat">
                      <Brain className="h-8 w-8" />
                      <span className="font-medium">AI Tutor</span>
                      <span className="text-xs opacity-80">Get personalized help</span>
                    </Link>
                  </Button>
                  
                  <Button asChild variant="outline" className="h-auto p-6 flex-col space-y-2">
                    <Link href="/quiz">
                      <BookOpen className="h-8 w-8" />
                      <span className="font-medium">Classic Quiz</span>
                      <span className="text-xs opacity-80">Original interface</span>
                    </Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="topics" className="space-y-6">
            <TopicMasteryChart />
            
            {/* Traditional Topic List for fallback */}
            {topics.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Topic Progress Summary</CardTitle>
                  <CardDescription>Quick overview of your topic mastery</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {topics.map((topic, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <h4 className="font-medium">{topic.name}</h4>
                          <div className="flex items-center space-x-2">
                            <span className="text-sm text-muted-foreground">
                              {topic.questionsAnswered} questions
                            </span>
                            <Badge 
                              variant={
                                topic.strength === 'strong' ? 'default' : 
                                topic.strength === 'average' ? 'secondary' : 
                                'destructive'
                              }
                            >
                              {topic.mastery}%
                            </Badge>
                          </div>
                        </div>
                        <Progress value={topic.mastery} className="h-2" />
                        <div className="text-xs text-muted-foreground">
                          Avg Score: {topic.averageScore}% • Last: {new Date(topic.lastAttempt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="achievements" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {achievements.map((achievement, index) => (
                <Card key={achievement.id} className={cn(
                  "transition-all duration-200",
                  achievement.unlockedAt 
                    ? "border-yellow-200 bg-yellow-50 dark:bg-yellow-950/20" 
                    : "opacity-60"
                )}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center space-x-3">
                      <div className={cn(
                        "p-2 rounded-lg text-2xl",
                        achievement.unlockedAt 
                          ? "bg-yellow-100 dark:bg-yellow-900" 
                          : "bg-muted"
                      )}>
                        {achievement.icon}
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg">{achievement.name}</CardTitle>
                        <CardDescription>{achievement.description}</CardDescription>
                        {achievement.progress !== undefined && achievement.target && (
                          <div className="mt-2">
                            <Progress value={(achievement.progress / achievement.target) * 100} className="h-1" />
                            <div className="text-xs text-muted-foreground mt-1">
                              {achievement.progress} / {achievement.target}
                            </div>
                          </div>
                        )}
                      </div>
                      {achievement.unlockedAt && (
                        <Badge className="bg-yellow-500 text-yellow-50">
                          Earned
                        </Badge>
                      )}
                    </div>
                  </CardHeader>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="activity" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5" />
                  <span>Recent Activity</span>
                </CardTitle>
                <CardDescription>Your learning history and progress over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {activity.map((item, index) => (
                    <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                          <BookOpen className="h-5 w-5 text-primary" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium truncate">{item.topic}</h4>
                          <Badge variant={item.score >= 80 ? "default" : "secondary"}>
                            {item.score}%
                          </Badge>
                          <Badge variant="outline">
                            {item.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Completed {item.questions} questions in {item.timeSpent}min • {new Date(item.date).toLocaleDateString()}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" asChild>
                        <Link href="/quiz-enhanced">
                          Retry
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

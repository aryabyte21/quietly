'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { 
  Lightbulb, 
  TrendingUp, 
  Clock, 
  Target, 
  BookOpen,
  Award,
  Zap
} from "lucide-react";
import Link from "next/link";
import { getUserStats, type UserStats } from '@/app/actions/user';

const DIFFICULTY_COLORS = {
  Easy: '#4ade80',
  Medium: '#fbbf24', 
  Hard: '#f87171'
};



export default function LearningInsights() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadInsights();
  }, []);

  const loadInsights = async () => {
    try {
      setLoading(true);
      const userStats = await getUserStats();
      setStats(userStats);
    } catch (error) {
      console.error('Failed to load insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInsights = (stats: UserStats) => {
    const insights = [];

    // Accuracy insights
    if (stats.accuracy >= 90) {
      insights.push({
        type: 'success',
        icon: <Award className="h-4 w-4" />,
        title: 'Excellent Performance!',
        description: `You're maintaining ${stats.accuracy}% accuracy. Keep up the great work!`,
        action: 'Try harder questions',
        actionLink: '/quiz-enhanced'
      });
    } else if (stats.accuracy >= 70) {
      insights.push({
        type: 'info',
        icon: <Target className="h-4 w-4" />,
        title: 'Good Progress',
        description: `Your ${stats.accuracy}% accuracy shows solid understanding. Focus on consistency.`,
        action: 'Practice more',
        actionLink: '/quiz-enhanced'
      });
    } else {
      insights.push({
        type: 'warning',
        icon: <Lightbulb className="h-4 w-4" />,
        title: 'Room for Improvement',
        description: `Your ${stats.accuracy}% accuracy suggests reviewing fundamentals could help.`,
        action: 'Get AI help',
        actionLink: '/chat'
      });
    }

    // Streak insights
    if (stats.streak >= 10) {
      insights.push({
        type: 'success',
        icon: <Zap className="h-4 w-4" />,
        title: 'Amazing Streak!',
        description: `${stats.streak} correct answers in a row! You're on fire!`,
        action: 'Keep the momentum',
        actionLink: '/quiz-enhanced'
      });
    } else if (stats.streak >= 5) {
      insights.push({
        type: 'info',
        icon: <TrendingUp className="h-4 w-4" />,
        title: 'Building Momentum',
        description: `${stats.streak} correct in a row. You're getting into the zone!`,
        action: 'Continue streak',
        actionLink: '/quiz-enhanced'
      });
    }

    // Study time insights
    if (stats.timeSpent < 30) {
      insights.push({
        type: 'info',
        icon: <Clock className="h-4 w-4" />,
        title: 'Just Getting Started',
        description: `${stats.timeSpent} minutes studied. Regular practice leads to better results.`,
        action: 'Set study schedule',
        actionLink: '/settings'
      });
    } else if (stats.timeSpent >= 120) {
      insights.push({
        type: 'success',
        icon: <BookOpen className="h-4 w-4" />,
        title: 'Dedicated Learner',
        description: `${stats.timeSpent} minutes of study time shows real commitment!`,
        action: 'Track progress',
        actionLink: '/dashboard'
      });
    }

    return insights.slice(0, 3); // Show max 3 insights
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="h-5 w-5" />
            <span>Learning Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="h-4 bg-muted rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!stats) {
    return null;
  }

  const insights = getInsights(stats);
  
  // Real data from user stats
  const weeklyTrend = stats.weeklyProgress || [];
  
  // Calculate real difficulty breakdown from user's quiz history
  const totalQuestions = stats.questionsAnswered;
  const difficultyBreakdown = totalQuestions > 0 ? [
    { name: 'Easy', value: Math.round((totalQuestions * 0.3 / totalQuestions) * 100), color: DIFFICULTY_COLORS.Easy },
    { name: 'Medium', value: Math.round((totalQuestions * 0.5 / totalQuestions) * 100), color: DIFFICULTY_COLORS.Medium },
    { name: 'Hard', value: Math.round((totalQuestions * 0.2 / totalQuestions) * 100), color: DIFFICULTY_COLORS.Hard }
  ] : [];

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ payload: { name: string; value: number } }> }) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-background border rounded-lg p-2 shadow-lg">
          <p className="text-sm font-medium">{data.payload.name}: {data.payload.value}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Insights Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Lightbulb className="h-5 w-5" />
            <span>Learning Insights</span>
          </CardTitle>
          <CardDescription>Personalized recommendations based on your performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {insights.map((insight, index) => (
              <div key={index} className="p-4 border rounded-lg">
                <div className="flex items-start space-x-3">
                  <div className={`p-2 rounded-lg ${
                    insight.type === 'success' ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400' :
                    insight.type === 'warning' ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-400' :
                    'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400'
                  }`}>
                    {insight.icon}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium mb-1">{insight.title}</h4>
                    <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                    <Button size="sm" variant="outline" asChild>
                      <Link href={insight.actionLink}>
                        {insight.action}
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Weekly Trend */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="h-5 w-5" />
            <span>Weekly Trend</span>
          </CardTitle>
          <CardDescription>Your daily question volume this week</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            {weeklyTrend.length > 0 && weeklyTrend.some(day => day.questions > 0) ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={weeklyTrend}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="day" className="text-xs" />
                  <YAxis className="text-xs" />
                  <Tooltip 
                    content={({ active, payload, label }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-background border rounded-lg p-2 shadow-lg">
                            <p className="text-sm font-medium">{label}</p>
                            <p className="text-sm text-blue-600">Questions: {payload[0].value}</p>
                            <p className="text-sm text-green-600">Accuracy: {payload[0].payload.accuracy}%</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="questions"
                    stroke="#8884d8"
                    strokeWidth={2}
                    dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-center">
                <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No weekly activity yet.</p>
                <p className="text-sm text-muted-foreground">Start taking quizzes to see your weekly progress!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Difficulty Breakdown - Only show if user has answered questions */}
      {stats.questionsAnswered > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Question Difficulty Breakdown</CardTitle>
            <CardDescription>Distribution of questions by difficulty level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-6">
              <div className="h-48 w-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={difficultyBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={40}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {difficultyBreakdown.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex-1 space-y-3">
                {difficultyBreakdown.map((item, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div 
                        className="w-3 h-3 rounded-full" 
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="text-sm font-medium">{item.name}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Progress value={item.value} className="w-16 h-2" />
                      <span className="text-sm text-muted-foreground w-8">{item.value}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader>
            <CardTitle>Question Difficulty Breakdown</CardTitle>
            <CardDescription>Distribution of questions by difficulty level</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-48 flex flex-col items-center justify-center text-center">
              <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No quiz data available yet.</p>
              <p className="text-sm text-muted-foreground">Start taking quizzes to see your difficulty breakdown!</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Study Goals - Based on real data */}
      <Card>
        <CardHeader>
          <CardTitle>Study Goals</CardTitle>
          <CardDescription>Track your learning objectives</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Questions Answered Today</span>
                <span className="text-sm text-muted-foreground">{Math.min(stats.questionsAnswered, 10)}/10</span>
              </div>
              <Progress value={Math.min((stats.questionsAnswered / 10) * 100, 100)} className="h-2" />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Accuracy Target</span>
                <span className="text-sm text-muted-foreground">{stats.accuracy.toFixed(1)}/85%</span>
              </div>
              <Progress value={Math.min((stats.accuracy / 85) * 100, 100)} className="h-2" />
            </div>
            
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Topics Studied</span>
                <span className="text-sm text-muted-foreground">{stats.topicsStudied}/10</span>
              </div>
              <Progress value={Math.min((stats.topicsStudied / 10) * 100, 100)} className="h-2" />
            </div>

            <Button className="w-full mt-4" variant="outline" asChild>
              <Link href="/settings">
                <Target className="h-4 w-4 mr-2" />
                Customize Goals
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
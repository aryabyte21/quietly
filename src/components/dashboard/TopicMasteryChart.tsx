'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  Radar, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell
} from 'recharts';
import { Brain, Target, BookOpen, RefreshCw } from "lucide-react";
import { getTopicPerformanceData } from '@/app/actions/user';

interface TopicData {
  topic: string;
  accuracy: number;
  questions: number;
  mastery: number;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff', '#00ffff'];

export default function TopicMasteryChart() {
  const [topicData, setTopicData] = useState<TopicData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadTopicData();
  }, []);

  const loadTopicData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      console.log('🔄 Loading topic performance data...');
      const data = await getTopicPerformanceData();
      console.log('📊 Received topic data:', data);
      
      if (data.length === 0) {
        console.log('📝 No real data found, using mock data for demonstration');
        // Use mock data when no real data is available
        const mockData = [
          { topic: 'Mathematics', accuracy: 85, questions: 45, mastery: 78 },
          { topic: 'Science', accuracy: 92, questions: 30, mastery: 85 },
          { topic: 'History', accuracy: 76, questions: 25, mastery: 65 },
          { topic: 'Literature', accuracy: 88, questions: 35, mastery: 80 },
          { topic: 'Geography', accuracy: 71, questions: 20, mastery: 58 }
        ];
        setTopicData(mockData);
      } else {
        setTopicData(data);
      }
    } catch (error) {
      console.error('❌ Failed to load topic data:', error);
      setError('Failed to load topic data');
      
      // Use mock data as fallback
      const mockData = [
        { topic: 'Mathematics', accuracy: 85, questions: 45, mastery: 78 },
        { topic: 'Science', accuracy: 92, questions: 30, mastery: 85 },
        { topic: 'History', accuracy: 76, questions: 25, mastery: 65 },
        { topic: 'Literature', accuracy: 88, questions: 35, mastery: 80 },
        { topic: 'Geography', accuracy: 71, questions: 20, mastery: 58 }
      ];
      setTopicData(mockData);
    } finally {
      setLoading(false);
    }
  };

  const CustomTooltip = ({ active, payload, label }: { 
    active?: boolean; 
    payload?: Array<{ payload: TopicData }>; 
    label?: string 
  }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-background border rounded-lg p-3 shadow-lg">
          <p className="font-medium mb-2">{label}</p>
          <div className="space-y-1">
            <p className="text-sm text-blue-600">Mastery: {data.mastery}%</p>
            <p className="text-sm text-green-600">Accuracy: {data.accuracy}%</p>
            <p className="text-sm text-orange-600">Questions: {data.questions}</p>
          </div>
        </div>
      );
    }
    return null;
  };

  const getStrengthLevel = (mastery: number) => {
    if (mastery >= 80) return { level: 'Strong', color: 'default' as const };
    if (mastery >= 60) return { level: 'Average', color: 'secondary' as const };
    return { level: 'Needs Work', color: 'destructive' as const };
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>Topic Mastery</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center">
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-5 w-5 border-2 border-blue-600 border-t-transparent"></div>
              <span className="text-muted-foreground">Loading topic data...</span>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>Topic Mastery</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex flex-col items-center justify-center text-center space-y-4">
            <BookOpen className="h-12 w-12 text-muted-foreground" />
            <div>
              <p className="text-muted-foreground mb-2">{error}</p>
              <Button variant="outline" onClick={loadTopicData} className="flex items-center space-x-2">
                <RefreshCw className="h-4 w-4" />
                <span>Retry</span>
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  console.log('🎨 Rendering charts with data:', topicData);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Radar Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Brain className="h-5 w-5" />
            <span>Topic Mastery Overview</span>
          </CardTitle>
          <CardDescription>Visual representation of your strengths</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {topicData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={topicData}>
                  <PolarGrid />
                  <PolarAngleAxis 
                    dataKey="topic" 
                    className="text-xs"
                    tick={{ fontSize: 10 }}
                  />
                  <PolarRadiusAxis 
                    angle={90} 
                    domain={[0, 100]} 
                    className="text-xs"
                    tick={{ fontSize: 10 }}
                  />
                  <Radar
                    name="Mastery"
                    dataKey="mastery"
                    stroke="#8884d8"
                    fill="#8884d8"
                    fillOpacity={0.3}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Accuracy"
                    dataKey="accuracy"
                    stroke="#82ca9d"
                    fill="#82ca9d"
                    fillOpacity={0.2}
                    strokeWidth={2}
                  />
                  <Tooltip content={<CustomTooltip />} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <BookOpen className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No data to display</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Enhanced Bar Chart - Vertical Layout */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="h-5 w-5" />
            <span>Topic Performance</span>
          </CardTitle>
          <CardDescription>Detailed breakdown by topic</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            {topicData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart 
                  data={topicData}
                  margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
                >
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="topic" 
                    className="text-xs"
                    tick={{ fontSize: 9, textAnchor: 'end' }}
                    angle={-45}
                    height={80}
                    interval={0}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    className="text-xs"
                    tick={{ fontSize: 10 }}
                    label={{ value: 'Mastery %', angle: -90, position: 'insideLeft' }}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar 
                    dataKey="mastery" 
                    radius={[4, 4, 0, 0]}
                    fill="#8884d8"
                  >
                    {topicData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-muted-foreground">
                <div className="text-center">
                  <Target className="h-12 w-12 mx-auto mb-2 opacity-50" />
                  <p>No data to display</p>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Topic List - Enhanced */}
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Detailed Topic Analysis</CardTitle>
          <CardDescription>Your performance metrics for each topic</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {topicData.length > 0 ? (
              topicData
                .sort((a, b) => b.mastery - a.mastery)
                .map((topic, index) => {
                  const strength = getStrengthLevel(topic.mastery);
                  return (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex-1">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium">{topic.topic}</h4>
                          <div className="flex items-center space-x-2">
                            <Badge variant={strength.color}>
                              {strength.level}
                            </Badge>
                            <span className="text-sm font-medium">{topic.mastery}%</span>
                          </div>
                        </div>
                        <Progress value={topic.mastery} className="h-2 mb-2" />
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <span>{topic.questions} questions answered</span>
                          <span>{topic.accuracy}% accuracy</span>
                        </div>
                      </div>
                    </div>
                  );
                })
            ) : (
              <div className="text-center py-8">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-muted-foreground">No topic data available yet.</p>
                <p className="text-sm text-muted-foreground">Start taking quizzes to see your progress!</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
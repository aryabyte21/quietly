import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Brain, 
  MessageSquare, 
  BarChart3, 
  Zap, 
  Trophy, 
  Users, 
  Star, 
  ArrowRight,
  Play,
  Sparkles,
  Target,
  TrendingUp,
  BookOpen,
  Heart,
  Shield,
  Clock
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-900 dark:via-slate-800 dark:to-slate-900">
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/10 via-blue-500/5 to-purple-500/10 animate-pulse"></div>
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-blue-400/10 rounded-full mix-blend-multiply filter blur-xl animate-float"></div>
          <div className="absolute top-0 right-1/4 w-72 h-72 bg-purple-400/10 rounded-full mix-blend-multiply filter blur-xl animate-float animation-delay-2000"></div>
          <div className="absolute -bottom-8 left-1/3 w-72 h-72 bg-pink-400/10 rounded-full mix-blend-multiply filter blur-xl animate-float animation-delay-4000"></div>
        </div>

        <div className="container mx-auto px-4 py-16 md:py-24 relative z-10">
          <div className="max-w-5xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <Badge
                variant="secondary"
                className="px-4 py-2 text-sm font-medium bg-gradient-to-r from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 border-blue-200 dark:border-blue-800 animate-fade-in-up animation-delay-100 hover:scale-105 transition-transform duration-300"
              >
                <Sparkles className="w-4 h-4 mr-2" />
                AI-Powered Learning Platform
              </Badge>
            </div>

            <h1 className="text-5xl md:text-7xl font-black tracking-tight mb-8 animate-fade-in-up animation-delay-200">
              Master Any Subject with{" "}
              <span className="relative">
                <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-pulse">
                  Interactive Quizzes
                </span>
                <div className="absolute -bottom-2 left-0 right-0 h-2 bg-gradient-to-r from-blue-600/20 via-purple-600/20 to-pink-600/20 rounded-full"></div>
              </span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-300">
              Experience the future of learning with our{" "}
              <span className="font-semibold text-blue-600 dark:text-blue-400">AI-powered platform</span>{" "}
              featuring intelligent explanations, real-time chat assistance, and
              comprehensive progress analytics.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-fade-in-up animation-delay-400">
              <Button
                asChild
                size="lg"
                className="text-lg px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl shadow-lg group"
              >
                <Link href="/quiz-enhanced" className="flex items-center">
                  <Play className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                  Start Learning Now
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="text-lg px-8 py-4 border-2 border-blue-200 dark:border-blue-800 hover:border-blue-300 dark:hover:border-blue-700 transform hover:scale-105 transition-all duration-300 hover:shadow-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
              >
                <Link href="/dashboard" className="flex items-center">
                  <BarChart3 className="w-5 h-5 mr-2" />
                  View Dashboard
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-8 max-w-2xl mx-auto animate-fade-in-up animation-delay-500">
              <div className="text-center group">
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  10K+
                </div>
                <div className="text-sm font-medium text-muted-foreground">Questions Available</div>
              </div>
              <div className="text-center group">
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  95%
                </div>
                <div className="text-sm font-medium text-muted-foreground">Success Rate</div>
              </div>
              <div className="text-center group">
                <div className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent group-hover:scale-110 transition-transform duration-300">
                  24/7
                </div>
                <div className="text-sm font-medium text-muted-foreground">AI Support</div>
              </div>
            </div>
          </div>
        </div>

        <div className="absolute top-1/4 left-8 w-20 h-20 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-2xl animate-float blur-sm"></div>
        <div className="absolute top-1/3 right-8 w-16 h-16 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full animate-float animation-delay-2000 blur-sm"></div>
        <div className="absolute bottom-1/4 left-1/4 w-12 h-12 bg-gradient-to-r from-pink-400/20 to-red-400/20 rounded-lg animate-float animation-delay-1500 blur-sm"></div>
      </section>

      <section className="py-24 relative">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16 animate-fade-in-up">
            <Badge variant="outline" className="mb-4 px-4 py-2">
              <Star className="w-4 h-4 mr-2" />
              Premium Features
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Why Choose Quizly?
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Our platform combines cutting-edge AI technology with proven
              learning methodologies to create an unparalleled educational
              experience that adapts to your unique learning style.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in-up animation-delay-100 border-0 bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                  <Brain className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl font-bold group-hover:text-blue-600 transition-colors duration-300">
                  🧠 AI-Powered Explanations
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Get instant, detailed explanations for every question with our
                  advanced AI system that understands your learning style.
                </CardDescription>
              </CardHeader>
              <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-blue-500/10 rounded-full blur-xl group-hover:bg-blue-500/20 transition-colors duration-500"></div>
            </Card>

            <Card className="group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in-up animation-delay-200 border-0 bg-gradient-to-br from-white to-purple-50 dark:from-slate-800 dark:to-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                  <MessageSquare className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl font-bold group-hover:text-purple-600 transition-colors duration-300">
                  💬 Real-time Chat Assistant
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Chat with our AI assistant anytime for help, clarifications, and
                  personalized learning guidance tailored to your needs.
                </CardDescription>
              </CardHeader>
              <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-purple-500/10 rounded-full blur-xl group-hover:bg-purple-500/20 transition-colors duration-500"></div>
            </Card>

            <Card className="group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in-up animation-delay-300 border-0 bg-gradient-to-br from-white to-green-50 dark:from-slate-800 dark:to-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-green-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                  <BarChart3 className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl font-bold group-hover:text-green-600 transition-colors duration-300">
                  📊 Progress Analytics
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Track your learning journey with detailed analytics,
                  personalized insights, and comprehensive progress reports.
                </CardDescription>
              </CardHeader>
              <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-green-500/10 rounded-full blur-xl group-hover:bg-green-500/20 transition-colors duration-500"></div>
            </Card>

            <Card className="group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in-up animation-delay-400 border-0 bg-gradient-to-br from-white to-orange-50 dark:from-slate-800 dark:to-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                  <Zap className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl font-bold group-hover:text-orange-600 transition-colors duration-300">
                  ⚡ Adaptive Learning
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Experience personalized learning paths that intelligently adapt
                  to your progress, strengths, and learning preferences.
                </CardDescription>
              </CardHeader>
              <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-orange-500/10 rounded-full blur-xl group-hover:bg-orange-500/20 transition-colors duration-500"></div>
            </Card>

            <Card className="group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in-up animation-delay-500 border-0 bg-gradient-to-br from-white to-pink-50 dark:from-slate-800 dark:to-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-pink-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-pink-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                  <Trophy className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl font-bold group-hover:text-pink-600 transition-colors duration-300">
                  🎮 Gamification & Rewards
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Earn points, unlock achievements, and celebrate your progress
                  with engaging rewards and milestone celebrations.
                </CardDescription>
              </CardHeader>
              <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-pink-500/10 rounded-full blur-xl group-hover:bg-pink-500/20 transition-colors duration-500"></div>
            </Card>

            <Card className="group relative overflow-hidden transition-all duration-500 hover:shadow-2xl hover:-translate-y-2 animate-fade-in-up animation-delay-600 border-0 bg-gradient-to-br from-white to-indigo-50 dark:from-slate-800 dark:to-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <CardHeader className="relative">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-600 flex items-center justify-center mb-4 group-hover:scale-110 group-hover:rotate-3 transition-all duration-500 shadow-lg">
                  <Users className="w-7 h-7 text-white" />
                </div>
                <CardTitle className="text-xl font-bold group-hover:text-indigo-600 transition-colors duration-300">
                  👥 Collaborative Learning
                </CardTitle>
                <CardDescription className="text-base leading-relaxed">
                  Join study groups, share insights, and learn together with
                  fellow students in a supportive community environment.
                </CardDescription>
              </CardHeader>
              <div className="absolute -bottom-2 -right-2 w-20 h-20 bg-indigo-500/10 rounded-full blur-xl group-hover:bg-indigo-500/20 transition-colors duration-500"></div>
            </Card>
          </div>
        </div>
      </section>

      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900/5 via-blue-900/5 to-purple-900/5 dark:from-slate-100/5 dark:via-blue-100/5 dark:to-purple-100/5"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <div className="text-center mb-16 animate-fade-in-up">
            <Badge variant="outline" className="mb-4 px-4 py-2">
              <TrendingUp className="w-4 h-4 mr-2" />
              Proven Results
            </Badge>
            <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
              Trusted by Learners Worldwide
            </h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto">
            <div className="text-center group animate-fade-in-up animation-delay-100">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <BookOpen className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-blue-600 mb-2">50K+</div>
              <div className="text-sm font-medium text-muted-foreground">Active Learners</div>
            </div>

            <div className="text-center group animate-fade-in-up animation-delay-200">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-green-500 to-green-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Target className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-green-600 mb-2">98%</div>
              <div className="text-sm font-medium text-muted-foreground">Accuracy Rate</div>
            </div>

            <div className="text-center group animate-fade-in-up animation-delay-300">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Heart className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-purple-600 mb-2">4.9★</div>
              <div className="text-sm font-medium text-muted-foreground">User Rating</div>
            </div>

            <div className="text-center group animate-fade-in-up animation-delay-400">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-600 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                <Clock className="w-8 h-8 text-white" />
              </div>
              <div className="text-3xl font-bold text-orange-600 mb-2">24/7</div>
              <div className="text-sm font-medium text-muted-foreground">Support</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 via-purple-600/10 to-pink-600/10"></div>
        
        <div className="container mx-auto px-4 relative z-10">
          <Card className="max-w-4xl mx-auto relative overflow-hidden animate-fade-in-up border-0 shadow-2xl bg-gradient-to-br from-white to-blue-50 dark:from-slate-800 dark:to-slate-900">
            <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-purple-500/5 to-pink-500/5"></div>
            
            <CardHeader className="text-center pb-6 relative">
              <div className="flex justify-center mb-6">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shadow-2xl">
                  <Sparkles className="w-10 h-10 text-white" />
                </div>
              </div>
              <CardTitle className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
                🚀 Ready to Transform Your Learning?
              </CardTitle>
              <CardDescription className="text-xl leading-relaxed max-w-2xl mx-auto">
                Join thousands of learners who are already experiencing the future
                of education. Start your journey today and unlock your full potential.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="text-center relative">
              <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
                <Button
                  asChild
                  size="lg"
                  className="text-lg px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 hover:shadow-2xl shadow-lg group"
                >
                  <Link href="/quiz-enhanced" className="flex items-center">
                    <Target className="w-5 h-5 mr-2 group-hover:scale-110 transition-transform" />
                    Take Your First Quiz
                    <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  size="lg"
                  className="text-lg px-8 py-4 border-2 border-purple-200 dark:border-purple-800 hover:border-purple-300 dark:hover:border-purple-700 transform hover:scale-105 transition-all duration-300 hover:shadow-xl bg-white/50 dark:bg-slate-800/50 backdrop-blur-sm"
                >
                  <Link href="/chat" className="flex items-center">
                    <MessageSquare className="w-5 h-5 mr-2" />
                    Chat with AI Assistant
                  </Link>
                </Button>
              </div>

              <div className="flex items-center justify-center space-x-4 text-sm text-muted-foreground">
                <div className="flex items-center">
                  <Shield className="w-4 h-4 mr-1 text-green-600" />
                  Secure & Private
                </div>
                <div className="w-1 h-4 bg-border rounded-full"></div>
                <div className="flex items-center">
                  <Star className="w-4 h-4 mr-1 text-yellow-500" />
                  No Credit Card Required
                </div>
                <div className="w-1 h-4 bg-border rounded-full"></div>
                <div className="flex items-center">
                  <Heart className="w-4 h-4 mr-1 text-red-500" />
                  Free to Start
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="absolute top-1/4 left-8 w-16 h-16 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-2xl animate-float blur-sm"></div>
        <div className="absolute bottom-1/4 right-8 w-20 h-20 bg-gradient-to-r from-purple-400/20 to-pink-400/20 rounded-full animate-float animation-delay-2000 blur-sm"></div>
      </section>
    </div>
  );
}

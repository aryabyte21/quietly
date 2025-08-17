'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Server, Heart, Mail, Github, Linkedin } from "lucide-react";

interface BackendOfflineFallbackProps {
  title?: string;
  description?: string;
  showContactInfo?: boolean;
}

export default function BackendOfflineFallback({ 
  title = "Backend Server Offline",
  description = "The backend server is currently unavailable due to AWS free tier limits.",
  showContactInfo = true
}: BackendOfflineFallbackProps) {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <Card className="border-orange-200 bg-orange-50 dark:bg-orange-950/20">
          <CardHeader className="text-center">
            <div className="mx-auto mb-4 p-3 bg-orange-100 dark:bg-orange-900 rounded-full w-fit">
              <Server className="h-8 w-8 text-orange-600" />
            </div>
            <CardTitle className="text-orange-800 dark:text-orange-200">
              {title}
            </CardTitle>
            <CardDescription className="text-orange-700 dark:text-orange-300">
              {description}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="space-y-4">
            <Alert className="border-red-200 bg-red-50 dark:bg-red-950/20">
              <Heart className="h-4 w-4 text-red-600" />
              <AlertDescription className="text-red-800 dark:text-red-200">
                <div className="font-medium mb-2">
                  🥹 Please hire me!
                </div>
                <div className="text-sm">
                  This is a demonstration project showcasing full-stack development skills. 
                  The backend is temporarily offline due to cloud hosting costs, but the 
                  frontend architecture and database integration are fully functional.
                </div>
              </AlertDescription>
            </Alert>

            {showContactInfo && (
              <div className="space-y-3">
                <h4 className="font-medium text-gray-900 dark:text-gray-100">
                  Get in touch:
                </h4>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => {
                      const { CONTACT_INFO } = require('@/lib/contact-info');
                      window.open(`mailto:${CONTACT_INFO.email}`, '_blank');
                    }}
                  >
                    <Mail className="h-4 w-4 mr-2" />
                    Email
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => {
                      const { CONTACT_INFO } = require('@/lib/contact-info');
                      window.open(CONTACT_INFO.github, '_blank');
                    }}
                  >
                    <Github className="h-4 w-4 mr-2" />
                    GitHub
                  </Button>
                  
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => {
                      const { CONTACT_INFO } = require('@/lib/contact-info');
                      window.open(CONTACT_INFO.linkedin, '_blank');
                    }}
                  >
                    <Linkedin className="h-4 w-4 mr-2" />
                    LinkedIn
                  </Button>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-orange-200">
              <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-2">
                What you can still explore:
              </h4>
              <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-1">
                <li>• Frontend React/Next.js architecture</li>
                <li>• Database schema and migrations (Drizzle ORM)</li>
                <li>• UI/UX design and responsive layouts</li>
                <li>• TypeScript implementation</li>
                <li>• Component architecture and state management</li>
              </ul>
            </div>

            <div className="text-center pt-4">
              <Button 
                onClick={() => window.location.href = '/'}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                Return to Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
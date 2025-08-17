'use client';

import { useState } from 'react';
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { X, Server, Heart } from "lucide-react";

export default function ServerStatusBanner() {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <Alert className="border-orange-200 bg-orange-50 dark:bg-orange-950/20 mb-4">
      <Server className="h-4 w-4 text-orange-600" />
      <AlertDescription className="flex items-center justify-between w-full">
        <div className="flex-1">
          <div className="font-medium text-orange-800 dark:text-orange-200 mb-1">
            ⚠️ Backend Server Temporarily Offline
          </div>
          <div className="text-sm text-orange-700 dark:text-orange-300">
            The backend server has been shutdown due to AWS free tier limits. 
            Some features may not work as expected. 
            <span className="inline-flex items-center ml-2 font-medium">
              <Heart className="h-3 w-3 mr-1 text-red-500" />
              Please hire me 🥹
            </span>
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsVisible(false)}
          className="text-orange-600 hover:text-orange-800 ml-4"
        >
          <X className="h-4 w-4" />
        </Button>
      </AlertDescription>
    </Alert>
  );
}
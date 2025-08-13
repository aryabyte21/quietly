"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    name: "Home",
    href: "/",
    description: "Welcome to the learning platform"
  },
  {
    name: "Quiz",
    href: "/quiz",
    description: "Take interactive quizzes"
  },
  {
    name: "Dashboard",
    href: "/dashboard",
    description: "View your progress and analytics"
  },
  {
    name: "Chat",
    href: "/chat",
    description: "AI-powered learning assistant"
  }
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex h-16 items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link href="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-lg">Q</span>
              </div>
              <span className="font-bold text-xl">Quizly</span>
            </Link>
            <Badge variant="secondary" className="hidden sm:inline-flex">
              Enhanced Learning Platform
            </Badge>
          </div>
          <div className="hidden md:flex items-center space-x-1">
            {navigationItems.map((item) => (
              <Button
                key={item.href}
                variant={pathname === item.href ? "default" : "ghost"}
                asChild
                className={cn(
                  "transition-colors",
                  pathname === item.href && "bg-primary text-primary-foreground"
                )}
              >
                <Link href={item.href}>
                  {item.name}
                </Link>
              </Button>
            ))}
          </div>
          <div className="md:hidden">
            <Button variant="ghost" size="sm">
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            </Button>
          </div>
        </div>
        <div className="md:hidden border-t py-4">
          <div className="flex flex-col space-y-2">
            {navigationItems.map((item) => (
              <Button
                key={item.href}
                variant={pathname === item.href ? "default" : "ghost"}
                asChild
                className={cn(
                  "justify-start transition-colors",
                  pathname === item.href && "bg-primary text-primary-foreground"
                )}
              >
                <Link href={item.href} className="flex flex-col items-start">
                  <span className="font-medium">{item.name}</span>
                  <span className="text-sm text-muted-foreground">
                    {item.description}
                  </span>
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </div>
    </nav>
  );
}
"use client";

import { Check, Sparkles, Heart } from "lucide-react";
import type { Subscription } from "@/types/database";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface BillingContentProps {
  subscription: Subscription | null;
}

const allFeatures = [
  "Unlimited landing pages",
  "Unlimited contacts & deals",
  "Unlimited code vault items",
  "Unlimited team members",
  "Full CRM access",
  "Content Engine",
  "Project management",
  "AI Advisor",
  "Analytics dashboard",
  "Feedback widgets",
  "Command Center",
  "API access",
  "All future updates",
];

export function BillingContent({ subscription }: BillingContentProps) {
  return (
    <div className="space-y-6">
      {/* Full Access Card */}
      <Card className="border-2 border-green-500/50 bg-gradient-to-br from-green-500/5 to-emerald-500/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-green-500" />
            Full Access
            <Badge className="bg-gradient-to-r from-green-500 to-emerald-500">
              Open Source
            </Badge>
          </CardTitle>
          <CardDescription>
            You have unlimited access to all features
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold text-green-500">$0</div>
            <div className="text-sm text-muted-foreground">
              Free forever.<br />
              No credit card required.
            </div>
          </div>

          <div className="grid gap-2 sm:grid-cols-2">
            {allFeatures.map((feature) => (
              <div key={feature} className="flex items-center gap-2 text-sm">
                <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                {feature}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Open Source Info */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Open Source Project
          </CardTitle>
          <CardDescription>
            Solo Founder OS is free and open source software
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            This project is built by solo founders, for solo founders. We believe 
            everyone should have access to great business tools without breaking the bank.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button variant="outline" asChild>
              <a
                href="https://github.com/cja86104-Solo-Founder-OS/Solo-Founder-OS"
                target="_blank"
                rel="noopener noreferrer"
              >
                ⭐ Star on GitHub
              </a>
            </Button>
            <Button variant="outline" asChild>
              <a
                href="https://github.com/cja86104-Solo-Founder-OS/Solo-Founder-OS/issues"
                target="_blank"
                rel="noopener noreferrer"
              >
                Report an Issue
              </a>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

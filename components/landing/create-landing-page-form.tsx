"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Check } from "lucide-react";
import { toast } from "sonner";

import { createClient } from "@/lib/supabase/client";
import { landingPageSchema, type LandingPageInput } from "@/lib/validations/landing";
import { PAGE_TEMPLATES } from "@/types/landing";
import { slugify, cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function CreateLandingPageForm() {
  const router = useRouter();
  const supabase = createClient();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState("blank");

  const form = useForm<LandingPageInput>({
    resolver: zodResolver(landingPageSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      template: "blank",
    },
  });

  const watchTitle = form.watch("title");

  // Auto-generate slug from title
  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    form.setValue("title", title);
    if (!form.getValues("slug") || form.getValues("slug") === slugify(watchTitle)) {
      form.setValue("slug", slugify(title));
    }
  };

  async function onSubmit(data: LandingPageInput) {
    setIsLoading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        toast.error("You must be logged in");
        return;
      }

      // Get user's workspace
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: workspaceMember, error: workspaceError } = await (supabase as any)
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", user.id)
        .limit(1)
        .single();

      if (workspaceError || !workspaceMember) {
        console.error("Workspace error:", workspaceError);
        toast.error("No workspace found. Please refresh and try again.");
        return;
      }

      const workspaceId = workspaceMember.workspace_id;

      // Check if slug is already taken in this workspace
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: existing } = await (supabase as any)
        .from("landing_pages")
        .select("id")
        .eq("workspace_id", workspaceId)
        .eq("slug", data.slug)
        .single();

      if (existing) {
        form.setError("slug", { message: "This slug is already taken" });
        setIsLoading(false);
        return;
      }

      // Create page with template content
      const templateContent = getTemplateContent(selectedTemplate);

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { data: newPage, error } = await (supabase as any)
        .from("landing_pages")
        .insert({
          workspace_id: workspaceId,
          user_id: user.id,
          title: data.title,
          slug: data.slug,
          description: data.description || null,
          template: selectedTemplate,
          content: templateContent,
          status: "draft",
        })
        .select()
        .single();

      if (error) {
        console.error("Supabase error:", error.message, error.details, error.hint);
        throw new Error(error.message || "Database error");
      }

      toast.success("Landing page created!");
      router.push(`/landing/${newPage.id}`);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Failed to create landing page";
      toast.error(message);
      console.error("Create page error:", error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Template Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Choose a Template</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {PAGE_TEMPLATES.map((template) => (
              <button
                key={template.id}
                type="button"
                onClick={() => {
                  setSelectedTemplate(template.id);
                  form.setValue("template", template.id);
                }}
                className={cn(
                  "relative p-4 border rounded-lg text-left transition-all hover:border-primary",
                  selectedTemplate === template.id
                    ? "border-primary bg-primary/5 ring-2 ring-primary"
                    : "border-border"
                )}
              >
                {selectedTemplate === template.id && (
                  <div className="absolute top-2 right-2 h-5 w-5 bg-primary rounded-full flex items-center justify-center">
                    <Check className="h-3 w-3 text-primary-foreground" />
                  </div>
                )}
                <div className="h-20 bg-muted rounded-md mb-3 flex items-center justify-center text-muted-foreground text-xs">
                  Preview
                </div>
                <h4 className="font-medium text-sm">{template.name}</h4>
                <p className="text-xs text-muted-foreground">{template.description}</p>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Page Details */}
      <Card>
        <CardHeader>
          <CardTitle>Page Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Page Title</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="My Awesome Product"
                        disabled={isLoading}
                        {...field}
                        onChange={handleTitleChange}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="slug"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>URL Slug</FormLabel>
                    <div className="flex items-center gap-1">
                      <span className="text-sm text-muted-foreground shrink-0">
                        /p/
                      </span>
                      <FormControl>
                        <Input
                          placeholder="my-awesome-product"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                    </div>
                    <FormDescription>
                      This will be your page&apos;s URL. Use lowercase letters, numbers, and hyphens.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="A brief description of this landing page..."
                        className="min-h-[80px]"
                        disabled={isLoading}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex gap-4 pt-4">
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Page
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => router.back()}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}

// Helper function to get template content
function getTemplateContent(template: string) {
  const defaultContent = { sections: [], theme: getDefaultTheme() };

  switch (template) {
    case "saas":
      return {
        ...defaultContent,
        sections: [
          {
            id: "hero-1",
            type: "hero",
            order: 0,
            props: {
              headline: "Your SaaS Product Name",
              subheadline: "The perfect solution for your business needs. Save time, increase productivity, and grow faster.",
              primaryCta: {
                text: "Start Free Trial",
                url: "#pricing",
              },
              secondaryCta: {
                text: "Learn More",
                url: "#features",
              },
            },
          },
          {
            id: "features-1",
            type: "features",
            order: 1,
            props: {
              headline: "Why Choose Us",
              subheadline: "Everything you need to succeed",
              features: [
                { icon: "Zap", title: "Lightning Fast", description: "Optimized for speed and performance" },
                { icon: "Shield", title: "Secure", description: "Enterprise-grade security built-in" },
                { icon: "BarChart", title: "Analytics", description: "Detailed insights and reports" },
              ],
            },
          },
          {
            id: "pricing-1",
            type: "pricing",
            order: 2,
            props: {
              headline: "Simple, Transparent Pricing",
              subheadline: "Choose the plan that's right for you",
              plans: [
                { 
                  name: "Starter", 
                  price: "$9", 
                  period: "/month", 
                  description: "Perfect for getting started",
                  features: ["Feature 1", "Feature 2", "Feature 3"], 
                  cta: { text: "Get Started", url: "#" }
                },
                { 
                  name: "Pro", 
                  price: "$29", 
                  period: "/month", 
                  description: "For growing businesses",
                  features: ["Everything in Starter", "Feature 4", "Feature 5", "Priority Support"], 
                  cta: { text: "Start Trial", url: "#" },
                  highlighted: true 
                },
              ],
            },
          },
          {
            id: "cta-1",
            type: "cta",
            order: 3,
            props: {
              headline: "Ready to Get Started?",
              subheadline: "Join thousands of satisfied customers today.",
              primaryCta: {
                text: "Start Your Free Trial",
                url: "#capture",
              },
            },
          },
        ],
      };

    case "waitlist":
      return {
        ...defaultContent,
        sections: [
          {
            id: "hero-1",
            type: "hero",
            order: 0,
            props: {
              badge: "Coming Soon",
              headline: "Something Amazing is Coming",
              subheadline: "Be the first to know when we launch. Join our exclusive waitlist.",
              primaryCta: {
                text: "Join Waitlist",
                url: "#capture",
              },
            },
          },
          {
            id: "newsletter-1",
            type: "newsletter",
            order: 1,
            props: {
              headline: "Join the Waitlist",
              subheadline: "Get early access and exclusive updates.",
              buttonText: "Join Waitlist",
              placeholder: "Enter your email",
            },
          },
        ],
      };

    default:
      return defaultContent;
  }
}

function getDefaultTheme() {
  return {
    primaryColor: "#6366f1",
    secondaryColor: "#8b5cf6",
    backgroundColor: "#ffffff",
    textColor: "#1f2937",
    fontFamily: "Inter",
    borderRadius: "0.5rem",
  };
}

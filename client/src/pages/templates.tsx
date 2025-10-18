import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { BookTemplate, Sparkles } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import type { Template } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";

export default function Templates() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, authLoading, toast]);

  const { data: templates, isLoading } = useQuery<Template[]>({
    queryKey: ["/api/templates"],
    enabled: isAuthenticated,
  });

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64" />
          ))}
        </div>
      </div>
    );
  }

  const getCategoryBadge = (category: string) => {
    const colors: Record<string, "default" | "secondary" | "outline"> = {
      saas: "default",
      consulting: "secondary",
      product: "outline",
    };
    return (
      <Badge variant={colors[category] || "outline"}>
        {category.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-semibold">Templates</h1>
        <p className="text-muted-foreground">
          Professional templates for different business types
        </p>
      </div>

      {/* Templates Grid */}
      {!templates || templates.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <BookTemplate className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <h3 className="mb-2 text-lg font-semibold">No templates available</h3>
            <p className="text-sm text-muted-foreground">
              Templates will appear here once they're created
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {templates.map((template) => (
            <Card 
              key={template.id} 
              className="hover-elevate"
              data-testid={`card-template-${template.id}`}
            >
              <CardHeader>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <BookTemplate className="h-5 w-5 text-primary" />
                  {getCategoryBadge(template.category)}
                </div>
                <CardTitle>{template.name}</CardTitle>
                <CardDescription className="line-clamp-2">
                  {template.description || "No description provided"}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  className="w-full gap-2"
                  onClick={() => setLocation("/proposals/new")}
                  data-testid={`button-use-template-${template.id}`}
                >
                  <Sparkles className="h-4 w-4" />
                  Use Template
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileText, Plus, Search } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import type { Proposal } from "@shared/schema";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { useState } from "react";

export default function Proposals() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [searchTerm, setSearchTerm] = useState("");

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

  const { data: proposals, isLoading } = useQuery<Proposal[]>({
    queryKey: ["/api/proposals"],
    enabled: isAuthenticated,
  });

  const filteredProposals = proposals?.filter((p) =>
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (p.clientName?.toLowerCase().includes(searchTerm.toLowerCase()))
  ) || [];

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "destructive" | "outline", label: string }> = {
      draft: { variant: "secondary", label: "Draft" },
      sent: { variant: "default", label: "Sent" },
      accepted: { variant: "default", label: "Accepted" },
      rejected: { variant: "destructive", label: "Rejected" },
    };
    const config = variants[status] || { variant: "outline", label: status };
    return <Badge variant={config.variant}>{config.label}</Badge>;
  };

  const formatDate = (date: Date | null | undefined) => {
    if (!date) return "—";
    return new Date(date).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-96" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Proposals</h1>
          <p className="text-muted-foreground">
            Manage all your business proposals
          </p>
        </div>
        <Button
          onClick={() => setLocation("/proposals/new")}
          className="gap-2"
          data-testid="button-new-proposal"
        >
          <Plus className="h-4 w-4" />
          New Proposal
        </Button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search proposals by title or client..."
          className="pl-10"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          data-testid="input-search"
        />
      </div>

      {/* Proposals List */}
      <Card>
        <CardHeader>
          <CardTitle>All Proposals ({filteredProposals.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProposals.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <FileText className="mb-4 h-12 w-12 text-muted-foreground/50" />
              <h3 className="mb-2 text-lg font-semibold">
                {searchTerm ? "No proposals found" : "No proposals yet"}
              </h3>
              <p className="mb-6 text-sm text-muted-foreground">
                {searchTerm 
                  ? "Try adjusting your search terms" 
                  : "Get started by creating your first business proposal"}
              </p>
              {!searchTerm && (
                <Button
                  onClick={() => setLocation("/proposals/new")}
                  data-testid="button-create-first"
                >
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Proposal
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {filteredProposals.map((proposal) => (
                <div
                  key={proposal.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-md border p-4 hover-elevate active-elevate-2 cursor-pointer"
                  onClick={() => setLocation(`/proposals/${proposal.id}`)}
                  data-testid={`card-proposal-${proposal.id}`}
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{proposal.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {proposal.clientName || "No client specified"} • Updated {formatDate(proposal.updatedAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    {getStatusBadge(proposal.status)}
                    <span className="text-xs text-muted-foreground">
                      {formatDate(proposal.createdAt)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

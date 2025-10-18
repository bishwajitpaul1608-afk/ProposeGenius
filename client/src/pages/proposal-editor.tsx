import { useEffect, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Save, Download, Sparkles, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { Proposal } from "@shared/schema";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ProposalEditorProps {
  proposalId: string;
}

export default function ProposalEditor({ proposalId }: ProposalEditorProps) {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  
  const [title, setTitle] = useState("");
  const [clientName, setClientName] = useState("");
  const [status, setStatus] = useState("draft");
  const [content, setContent] = useState<any>({});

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

  const { data: proposal, isLoading } = useQuery<Proposal>({
    queryKey: ["/api/proposals", proposalId],
    enabled: isAuthenticated && !!proposalId,
  });

  useEffect(() => {
    if (proposal) {
      setTitle(proposal.title);
      setClientName(proposal.clientName || "");
      setStatus(proposal.status);
      setContent(proposal.content || {});
    }
  }, [proposal]);

  const updateMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("PATCH", `/api/proposals/${proposalId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/proposals", proposalId] });
      queryClient.invalidateQueries({ queryKey: ["/api/proposals"] });
      toast({
        title: "Success",
        description: "Proposal saved successfully!",
      });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: "Failed to save proposal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSave = () => {
    if (!title.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a proposal title",
        variant: "destructive",
      });
      return;
    }
    
    updateMutation.mutate({
      title: title.trim(),
      clientName: clientName.trim(),
      status,
      content,
    });
  };

  const handleExport = async () => {
    try {
      const response = await fetch(`/api/proposals/${proposalId}/export`, {
        credentials: 'include',
      });
      
      if (!response.ok) {
        throw new Error('Export failed');
      }
      
      const data = await response.json();
      
      // Generate simple text-based PDF export
      const exportContent = `
BUSINESS PROPOSAL
${data.title}
${data.clientName ? `\nClient: ${data.clientName}` : ''}
${data.createdAt ? `\nDate: ${new Date(data.createdAt).toLocaleDateString()}` : ''}
${data.status ? `\nStatus: ${data.status.toUpperCase()}` : ''}

${Object.entries(data.content || {}).map(([key, value]) => {
  const label = key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
  return `\n${label.toUpperCase()}\n${'-'.repeat(50)}\n${value}\n`;
}).join('\n')}
      `.trim();
      
      // Create downloadable file
      const blob = new Blob([exportContent], { type: 'text/plain' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Success",
        description: "Proposal exported successfully!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to export proposal. Please try again.",
        variant: "destructive",
      });
    }
  };

  const updateSection = (section: string, value: string) => {
    setContent((prev: any) => ({
      ...prev,
      [section]: value,
    }));
  };

  if (authLoading || isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-64" />
        <div className="grid gap-6 lg:grid-cols-2">
          <Skeleton className="h-96" />
          <Skeleton className="h-96" />
        </div>
      </div>
    );
  }

  if (!proposal) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="mb-4 text-muted-foreground">Proposal not found</p>
        <Button onClick={() => setLocation("/proposals")}>
          Back to Proposals
        </Button>
      </div>
    );
  }

  const sections = [
    { key: "executiveSummary", label: "Executive Summary", placeholder: "High-level overview of the proposal..." },
    { key: "problemStatement", label: "Problem Statement", placeholder: "What problem are you solving..." },
    { key: "solution", label: "Proposed Solution", placeholder: "How will you solve the problem..." },
    { key: "marketAnalysis", label: "Market Analysis", placeholder: "Market opportunity and competitive landscape..." },
    { key: "pricing", label: "Pricing & Timeline", placeholder: "Investment details and project timeline..." },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/proposals")}
            className="mb-2 gap-2"
            data-testid="button-back"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
          <h1 className="text-3xl font-semibold">Edit Proposal</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={handleExport}
            className="gap-2"
            data-testid="button-export"
          >
            <Download className="h-4 w-4" />
            Export PDF
          </Button>
          <Button
            onClick={handleSave}
            disabled={updateMutation.isPending}
            className="gap-2"
            data-testid="button-save"
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Metadata */}
      <Card>
        <CardHeader>
          <CardTitle>Proposal Information</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="edit-title">Title</Label>
            <Input
              id="edit-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              data-testid="input-edit-title"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-client">Client Name</Label>
            <Input
              id="edit-client"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              data-testid="input-edit-client"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-status">Status</Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger id="edit-status" data-testid="select-status">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="sent">Sent</SelectItem>
                <SelectItem value="accepted">Accepted</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Content Sections */}
      <div className="space-y-4">
        {sections.map((section) => (
          <Card key={section.key}>
            <CardHeader>
              <CardTitle className="text-lg">{section.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder={section.placeholder}
                className="min-h-32"
                value={content[section.key] || ""}
                onChange={(e) => updateSection(section.key, e.target.value)}
                data-testid={`textarea-${section.key}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

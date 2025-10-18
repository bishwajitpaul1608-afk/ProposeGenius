// Following javascript_log_in_with_replit blueprint
import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { generateProposalContent } from "./openai";
import { insertProposalSchema, insertTemplateSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Proposal routes
  app.get('/api/proposals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const proposals = await storage.getProposalsByUser(userId);
      res.json(proposals);
    } catch (error) {
      console.error("Error fetching proposals:", error);
      res.status(500).json({ message: "Failed to fetch proposals" });
    }
  });

  app.get('/api/proposals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const proposal = await storage.getProposal(req.params.id);
      
      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }
      
      if (proposal.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      res.json(proposal);
    } catch (error) {
      console.error("Error fetching proposal:", error);
      res.status(500).json({ message: "Failed to fetch proposal" });
    }
  });

  app.post('/api/proposals', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate input data first
      const { title, clientName, templateId, businessContext } = req.body;
      
      if (!title || typeof title !== 'string' || !title.trim()) {
        return res.status(400).json({ message: "Title is required" });
      }
      
      if (!templateId || typeof templateId !== 'string') {
        return res.status(400).json({ message: "Template ID is required" });
      }

      // Get template
      const template = await storage.getTemplate(templateId);
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }

      // Generate AI content
      let generatedContent = {};
      try {
        generatedContent = await generateProposalContent({
          templateStructure: template.structure,
          title: title.trim(),
          clientName: clientName?.trim(),
          businessContext: businessContext?.trim(),
        });
      } catch (error) {
        console.error("AI generation error:", error);
        // Continue with empty content if AI fails
        generatedContent = {};
      }

      // Create proposal with validated data
      const proposalData = {
        userId,
        templateId,
        title: title.trim(),
        clientName: clientName?.trim() || null,
        status: "draft",
        content: generatedContent,
      };

      // Validate against schema
      const validated = insertProposalSchema.parse(proposalData);
      const proposal = await storage.createProposal(validated);
      
      res.json(proposal);
    } catch (error: any) {
      console.error("Error creating proposal:", error);
      if (error.name === 'ZodError') {
        return res.status(400).json({ message: "Invalid proposal data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create proposal" });
    }
  });

  app.patch('/api/proposals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const proposal = await storage.getProposal(req.params.id);
      
      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }
      
      if (proposal.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      const { title, clientName, status, content } = req.body;
      const updates: any = {};
      
      if (title !== undefined) updates.title = title;
      if (clientName !== undefined) updates.clientName = clientName;
      if (status !== undefined) updates.status = status;
      if (content !== undefined) updates.content = content;

      const updated = await storage.updateProposal(req.params.id, updates);
      res.json(updated);
    } catch (error) {
      console.error("Error updating proposal:", error);
      res.status(500).json({ message: "Failed to update proposal" });
    }
  });

  app.delete('/api/proposals/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const proposal = await storage.getProposal(req.params.id);
      
      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }
      
      if (proposal.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      await storage.deleteProposal(req.params.id);
      res.json({ message: "Proposal deleted successfully" });
    } catch (error) {
      console.error("Error deleting proposal:", error);
      res.status(500).json({ message: "Failed to delete proposal" });
    }
  });

  // Template routes
  app.get('/api/templates', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Get default templates (isDefault = 1) plus user's own templates
      const allTemplates = await storage.getAllTemplates();
      const userTemplates = await storage.getTemplatesByUser(userId);
      
      // Combine and deduplicate
      const templateMap = new Map();
      allTemplates.forEach(t => {
        if (t.isDefault === 1) {
          templateMap.set(t.id, t);
        }
      });
      userTemplates.forEach(t => templateMap.set(t.id, t));
      
      const templates = Array.from(templateMap.values());
      res.json(templates);
    } catch (error) {
      console.error("Error fetching templates:", error);
      res.status(500).json({ message: "Failed to fetch templates" });
    }
  });

  app.get('/api/templates/:id', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const template = await storage.getTemplate(req.params.id);
      
      if (!template) {
        return res.status(404).json({ message: "Template not found" });
      }
      
      // Only allow access to default templates or user's own templates
      if (template.isDefault !== 1 && template.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }
      
      res.json(template);
    } catch (error) {
      console.error("Error fetching template:", error);
      res.status(500).json({ message: "Failed to fetch template" });
    }
  });

  // PDF Export route
  app.get('/api/proposals/:id/export', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const proposal = await storage.getProposal(req.params.id);
      
      if (!proposal) {
        return res.status(404).json({ message: "Proposal not found" });
      }
      
      if (proposal.userId !== userId) {
        return res.status(403).json({ message: "Forbidden" });
      }

      // Return proposal data for client-side PDF generation
      // The client will handle the PDF generation using a library like jsPDF
      res.json({
        title: proposal.title,
        clientName: proposal.clientName,
        content: proposal.content,
        status: proposal.status,
        createdAt: proposal.createdAt,
      });
    } catch (error) {
      console.error("Error exporting proposal:", error);
      res.status(500).json({ message: "Failed to export proposal" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

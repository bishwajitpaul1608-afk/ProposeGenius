import { db } from "./db";
import { templates } from "@shared/schema";
import { eq } from "drizzle-orm";

const defaultTemplates = [
  {
    name: "SaaS Product Proposal",
    description: "Perfect for software-as-a-service companies pitching to clients",
    category: "saas",
    isDefault: 1,
    structure: {
      sections: ["executiveSummary", "problemStatement", "solution", "marketAnalysis", "pricing"]
    },
  },
  {
    name: "Consulting Services Proposal",
    description: "Ideal for consulting firms offering professional services",
    category: "consulting",
    isDefault: 1,
    structure: {
      sections: ["executiveSummary", "problemStatement", "solution", "marketAnalysis", "pricing"]
    },
  },
  {
    name: "Product Development Proposal",
    description: "Great for product-based businesses pitching new offerings",
    category: "product",
    isDefault: 1,
    structure: {
      sections: ["executiveSummary", "problemStatement", "solution", "marketAnalysis", "pricing"]
    },
  },
];

async function seed() {
  try {
    console.log("Seeding default templates...");
    
    for (const template of defaultTemplates) {
      // Check if template already exists
      const existing = await db
        .select()
        .from(templates)
        .where(eq(templates.name, template.name));
      
      if (existing.length === 0) {
        await db.insert(templates).values(template as any);
        console.log(`✓ Created template: ${template.name}`);
      } else {
        console.log(`- Template already exists: ${template.name}`);
      }
    }
    
    console.log("Seeding completed!");
    process.exit(0);
  } catch (error) {
    console.error("Seeding failed:", error);
    process.exit(1);
  }
}

seed();

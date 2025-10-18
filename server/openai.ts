// Following javascript_openai blueprint
import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

interface GenerateProposalParams {
  templateStructure: any;
  title: string;
  clientName?: string;
  businessContext?: string;
}

export async function generateProposalContent(params: GenerateProposalParams): Promise<any> {
  const { templateStructure, title, clientName, businessContext } = params;

  const prompt = `You are an expert business proposal writer. Generate compelling, professional content for a business proposal.

Proposal Title: ${title}
Client Name: ${clientName || "Not specified"}
Business Context: ${businessContext || "Not provided"}

Template Structure: ${JSON.stringify(templateStructure)}

Generate content for each section in the template structure. The content should be:
- Professional and persuasive
- Tailored to the business context if provided
- Well-structured and detailed
- Ready to use in a business proposal

Return a JSON object where each key matches a section from the template structure, and the value is the generated content for that section. Use proper formatting with paragraphs.

Example format:
{
  "executiveSummary": "This proposal outlines...",
  "problemStatement": "The current challenge...",
  "solution": "Our approach involves...",
  "marketAnalysis": "The market opportunity...",
  "pricing": "Investment and timeline details..."
}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [
        {
          role: "system",
          content: "You are an expert business proposal writer. Generate professional, compelling proposal content in JSON format."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 8192,
    });

    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error("No content generated");
    }

    return JSON.parse(content);
  } catch (error: any) {
    console.error("OpenAI generation error:", error);
    throw new Error(`Failed to generate proposal content: ${error.message}`);
  }
}

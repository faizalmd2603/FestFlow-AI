import { GoogleGenAI, ThinkingLevel } from "@google/genai";

// Initialize the Gemini API client
const getAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY || import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY is not set. AI features will not work.");
  }
  return new GoogleGenAI({ apiKey: apiKey || "dummy-key" });
};

// Model Definitions
const MODEL_COMPLEX = "gemini-3.1-pro-preview";
const MODEL_GENERAL = "gemini-3-flash-preview";
const MODEL_FAST = "gemini-3.1-flash-lite-preview";

export async function generateContent(prompt: string, systemInstruction?: string, useFast = false): Promise<string> {
  try {
    const ai = getAIClient();
    const response = await ai.models.generateContent({
      model: useFast ? MODEL_FAST : MODEL_GENERAL,
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        tools: useFast ? undefined : [{ googleSearch: {} }],
      },
    });
    return response.text || "No response generated.";
  } catch (error) {
    console.error("Error generating content:", error);
    return `Error: ${error instanceof Error ? error.message : "Failed to generate content. Please check your API key."}`;
  }
}

// Specific AI Feature Helpers

export async function generatePosterContent(eventName: string, theme: string, audience: string) {
  const prompt = `Generate poster content for a college event.
Event Name: ${eventName}
Theme: ${theme}
Target Audience: ${audience}

Please provide:
1. A catchy headline
2. 3-4 bullet points of what to expect
3. A short, engaging Instagram caption
4. 5-7 relevant hashtags
5. 2 brief design/visual suggestions for the poster

Format as clean Markdown.`;
  
  return generateContent(prompt, "You are an expert event marketer and copywriter for college festivals.", true); // Use fast model
}

export async function generateSmartInvites(eventName: string, theme: string, details: string) {
  const prompt = `Generate 3 types of invitations for this college event:
Event Name: ${eventName}
Theme: ${theme}
Details: ${details}

Please provide:
1. **Formal Email Invite** (for professors, HODs, and sponsors)
2. **WhatsApp Broadcast Message** (casual, energetic, with emojis, for students)
3. **Short Social Media Teaser** (for Instagram/Twitter)

Format as clean Markdown with clear headings.`;

  return generateContent(prompt, "You are a professional college event coordinator skilled in public relations.", true); // Use fast model
}

export async function generatePromoStrategy(eventName: string, theme: string, duration: string = "7 days") {
  const prompt = `Create a ${duration} promotional strategy for a college event.
Event Name: ${eventName}
Theme: ${theme}

Please provide:
1. A day-by-day timeline (Day 1 to Day 7)
2. Platform-specific strategies (Instagram, WhatsApp groups, Campus Notice Boards)
3. 2 creative guerrilla marketing ideas for the campus

Format as clean Markdown.`;

  return generateContent(prompt, "You are a creative marketing strategist specializing in zero-budget college event promotions."); // Uses general model with search
}

export async function chatWithMentor(history: { role: "user" | "model"; parts: { text: string }[] }[], newMessage: string) {
  try {
    const ai = getAIClient();
    
    // Replay history
    let fullPrompt = history.map(h => `${h.role === 'user' ? 'Student' : 'Mentor'}: ${h.parts[0].text}`).join('\n\n');
    fullPrompt += `\n\nStudent: ${newMessage}\nMentor:`;

    const response = await ai.models.generateContent({
      model: MODEL_GENERAL,
      contents: fullPrompt,
      config: {
        systemInstruction: "You are FestFlow AI, an expert mentor for college students organizing events, symposiums, and cultural fests. Provide practical, actionable, and encouraging advice on budgeting, sponsorships, crowd management, and marketing. You have access to Google Search to provide up-to-date information.",
        tools: [{ googleSearch: {} }],
      }
    });
    
    return response.text || "I'm sorry, I couldn't process that.";
  } catch (error) {
    console.error("Chat error:", error);
    return "Sorry, I encountered an error connecting to the AI. Please try again.";
  }
}

export async function analyzeBudget(event: any, expenses: any[]) {
  try {
    const ai = getAIClient();
    const prompt = `Analyze this event budget for a college event:
Event Name: ${event.name}
Total Budget: ₹${event.budget}
Current Expenses: ${JSON.stringify(expenses.map(e => ({ category: e.category, amount: e.amount, desc: e.description })))}

Please provide:
1. A brief summary of the financial health.
2. Are they overspending in any specific category?
3. 2-3 actionable tips on where they can save money or reallocate funds.
Format as clean Markdown.`;

    const response = await ai.models.generateContent({
      model: MODEL_COMPLEX,
      contents: prompt,
      config: {
        systemInstruction: "You are an expert financial advisor and auditor for college event management. Think deeply about the budget.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      }
    });
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Error analyzing budget:", error);
    return "Failed to analyze budget.";
  }
}

export async function summarizeEvent(event: any, expenses: any[], schedules: any[]) {
  try {
    const ai = getAIClient();
    const prompt = `Generate a comprehensive post-event summary report for this college event:
Event Name: ${event.name}
Theme: ${event.theme}
Total Attendees: ${event.attendees}
Total Budget: ₹${event.budget}
Expenses: ${JSON.stringify(expenses)}
Schedule: ${JSON.stringify(schedules)}

Please provide a detailed report including:
1. Executive Summary: A brief overview of the event's success and key highlights.
2. Financial & Budget Report: Analyze the expenses vs. budget. Was the money used effectively? What were the major costs?
3. Pro Tips for Cost Reduction: Actionable advice on how to lower expenses for future events based on this spending pattern.
4. Areas for Improvement & Professionalism: Highlight what could be improved in terms of schedule management, budget allocation, or overall event execution.

Format as clean, professional Markdown.`;

    const response = await ai.models.generateContent({
      model: MODEL_COMPLEX,
      contents: prompt,
      config: {
        systemInstruction: "You are a professional event auditor and financial analyst. Provide a thorough, objective, and insightful post-event report.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      }
    });
    return response.text || "No summary generated.";
  } catch (error) {
    console.error("Error summarizing event:", error);
    return "Failed to summarize event.";
  }
}
export async function consultEvent(event: any, schedules: any[]) {
  try {
    const ai = getAIClient();
    const prompt = `Provide an AI consultation for this upcoming college event:
Event Name: ${event.name}
Theme: ${event.theme}
Description: ${event.description}
Current Attendees: ${event.attendees}
Schedule: ${JSON.stringify(schedules)}

Please provide:
1. An overall assessment of the event plan.
2. 3 actionable tips to make this event more successful, engaging, and smooth.
3. 1 potential risk or bottleneck they should watch out for based on the schedule or details.
Format as clean Markdown.`;

    const response = await ai.models.generateContent({
      model: MODEL_COMPLEX,
      contents: prompt,
      config: {
        systemInstruction: "You are a senior event consultant and logistics expert. Think deeply about the event plan.",
        thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH },
      }
    });
    return response.text || "No consultation generated.";
  } catch (error) {
    console.error("Error consulting event:", error);
    return "Failed to consult event.";
  }
}

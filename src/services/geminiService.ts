// Gemini AI Service for CampusResolve

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY;
const API_URL = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent";

// Helper function to call Gemini API
async function callGemini(prompt: string) {
  try {
    const response = await fetch(`${API_URL}?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: prompt }]
        }]
      })
    });

    if (!response.ok) {
      throw new Error(`API call failed: ${response.status}`);
    }

    const data = await response.json();
    return data.candidates[0]?.content?.parts[0]?.text || null;
  } catch (error) {
    console.error('Gemini API error:', error);
    return null;
  }
}

// Analyze issue sentiment, priority, and urgency
export async function analyzeIssue(title: string, description: string) {
  const prompt = `Analyze this campus issue and return JSON only:
Title: ${title}
Description: ${description}

Return a JSON object with:
- priority: "Low", "Medium", "High", or "Urgent"
- sentiment: "Positive", "Neutral", or "Negative"
- urgency_score: number from 0-100
- category: suggest one category from: Infrastructure, Academic, Safety, Health, IT Services, Other

Example: {"priority":"High","sentiment":"Negative","urgency_score":85,"category":"Infrastructure"}`;

  const result = await callGemini(prompt);
  try {
    return result ? JSON.parse(result) : {
      priority: "Medium",
      sentiment: "Neutral",
      urgency_score: 50,
      category: "Other"
    };
  } catch {
    return {
      priority: "Medium",
      sentiment: "Neutral",
      urgency_score: 50,
      category: "Other"
    };
  }
}

// Get chat response from AI assistant
export async function getChatResponse(message: string, context: string) {
  const prompt = `You are a helpful campus assistant. Current campus issues: ${context}
User message: ${message}
Provide a helpful, concise response (max 2 sentences).`;

  return await callGemini(prompt);
}

// Summarize an issue and its comments
export async function summarizeIssue(issue: any, comments: any[]) {
  const commentsText = comments.map(c => `${c.author_name}: ${c.text}`).join('\n');
  const prompt = `Summarize this campus issue and discussion in 2-3 sentences:
Issue: ${issue.title}
Description: ${issue.description}
Comments: ${commentsText || 'No comments yet'}

Provide a brief summary for staff:`;

  return await callGemini(prompt);
}

// Detect duplicate issues
export async function detectDuplicates(title: string, existingIssues: any[]) {
  if (existingIssues.length === 0) {
    return { duplicateId: null, confidence: 0 };
  }

  const issuesList = existingIssues.map(i => `${i.id}: ${i.title}`).join('\n');
  const prompt = `Check if this new issue is a duplicate of any existing issue:
New issue: ${title}
Existing issues:
${issuesList}

Return JSON only: {"duplicateId": id or null, "confidence": 0-100}`;

  const result = await callGemini(prompt);
  try {
    return result ? JSON.parse(result) : { duplicateId: null, confidence: 0 };
  } catch {
    return { duplicateId: null, confidence: 0 };
  }
}

// Rewrite complaint to be more clear/professional
export async function rewriteComplaint(text: string) {
  const prompt = `Rewrite this campus complaint to be clear and professional while preserving all details:
"${text}"

Provide only the rewritten version, no explanations:`;

  return await callGemini(prompt);
}

// Analyze image (placeholder - would need image upload support)
export async function analyzeImage(base64Image: string) {
  // This would need Gemini Vision API
  // For now, return mock data
  return {
    category: "Infrastructure",
    description: "Image shows infrastructure issue"
  };
}
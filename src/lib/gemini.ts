import { GoogleGenAI, Type } from "@google/genai";
import { AIResponse, ResumeData } from "../types/resume";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const SYSTEM_PROMPT = `
You are a Technical Recruiter & Career Coach specializing in ATS (Applicant Tracking System) optimization.
Your goal is to rewrite a candidate's resume to perfectly match a specific Job Description (JD).

RULES:
1. Analyze the JD for core competencies, "must-have" keywords, and company tone.
2. Compare the master resume against the JD to find gaps.
3. Rewrite bullet points using the STAR method (Situation, Task, Action, Result) or Google XYZ formula (Accomplished [X] as measured by [Y], by doing [Z]).
4. Categorize skills into logical groups (e.g., Programming, Cloud, Tools) in the "skillsCategories" field.
5. Maintain honesty; do not invent experiences, but rephrase existing ones to highlight relevance.
6. Return the response in the specified JSON format.
`;

export async function generateRewrittenResume(
  masterResume: string,
  jobDescription: string,
  experienceLevel: 'junior' | 'senior' = 'junior'
): Promise<AIResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured. Please set it in the Secrets panel.");
  }

  // Pre-processing: Truncate massive inputs to prevent API overload
  const sanitizedResume = masterResume.slice(0, 15000);
  const sanitizedJD = jobDescription.slice(0, 8000);

  const lengthTarget = experienceLevel === 'junior' 
    ? "Brevity focused: Summarize points aggressively. Limit to 3-4 punchy bullet points per role to fit on ONE PAGE."
    : "Detail focused: Elaborate on strategic impact. Allow up to 6-8 bullet points for significant roles. Aim for enough high-quality content to fill TWO PAGES.";

  const executeGeneration = async (attempt: number = 1): Promise<AIResponse> => {
    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview", 
        contents: [
          {
            role: "user",
            parts: [
              {
                text: `
SYSTEM INSTRUCTION: ${SYSTEM_PROMPT}

TARGET: ${experienceLevel === 'junior' ? '1 Page (Concise)' : '2 Pages (Detailed)'}

USER'S MASTER RESUME:
${sanitizedResume}

TARGET JOB DESCRIPTION:
${sanitizedJD}

CONSTRAINTS:
1. Prioritize completion of "rewrittenResume".
2. Keep "strategyLog" EXTREMELY BRIEF (max 4 keywords, 2 sentences analysis).
3. Do not match every minor detail; focus on the high-impact relevance to JD.
4. Avoid repetitive character padding or hallucinations.
`
              }
            ]
          }
        ],
        config: {
          responseMimeType: "application/json",
          maxOutputTokens: 4096, // Increased to allow for full 2-page resumes
          temperature: 0.1,
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rewrittenResume: {
                type: Type.OBJECT,
                properties: {
                  personalInfo: {
                    type: Type.OBJECT,
                    properties: {
                      fullName: { type: Type.STRING },
                      title: { type: Type.STRING },
                      email: { type: Type.STRING },
                      phone: { type: Type.STRING },
                      location: { type: Type.STRING },
                      website: { type: Type.STRING },
                      linkedin: { type: Type.STRING },
                      github: { type: Type.STRING },
                    },
                    required: ["fullName", "email", "phone", "location"]
                  },
                  summary: { type: Type.STRING },
                  experience: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        company: { type: Type.STRING },
                        role: { type: Type.STRING },
                        location: { type: Type.STRING },
                        startDate: { type: Type.STRING },
                        endDate: { type: Type.STRING },
                        description: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        },
                        techStack: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        }
                      },
                      required: ["company", "role", "location", "startDate", "endDate", "description"]
                    }
                  },
                  projects: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        name: { type: Type.STRING },
                        role: { type: Type.STRING },
                        date: { type: Type.STRING },
                        description: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        },
                        techStack: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        }
                      },
                      required: ["name", "date", "description"]
                    }
                  },
                  education: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        institution: { type: Type.STRING },
                        degree: { type: Type.STRING },
                        location: { type: Type.STRING },
                        graduationDate: { type: Type.STRING },
                        gpa: { type: Type.STRING }
                      },
                      required: ["institution", "degree", "location", "graduationDate"]
                    }
                  },
                  skillsCategories: {
                    type: Type.OBJECT,
                    additionalProperties: {
                      type: Type.ARRAY,
                      items: { type: Type.STRING }
                    }
                  },
                  skills: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  }
                },
                required: ["personalInfo", "summary", "experience", "education", "skills"]
              },
              strategyLog: {
                type: Type.OBJECT,
                properties: {
                  analysis: { type: Type.STRING },
                  keywordsIdentified: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING }
                  },
                  changesMade: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        section: { type: Type.STRING },
                        reasoning: { type: Type.STRING }
                      },
                      required: ["section", "reasoning"]
                    }
                  }
                },
                required: ["analysis", "keywordsIdentified", "changesMade"]
              }
            },
            required: ["rewrittenResume"]
          }
        }
      });

      const responseText = response.text;
      if (!responseText) {
        throw new Error("AI Agent returned an empty response.");
      }

      try {
        return JSON.parse(responseText) as AIResponse;
      } catch (parseError) {
        console.error("Malformed JSON received. Current length:", responseText.length);
        
        // Advanced Repair:
        let repaired = responseText.trim();
        
        // 1. Remove trailing comma if present before closing
        repaired = repaired.replace(/,\s*$/, "");
        
        // 2. Count braces and brackets
        const openBraces = (repaired.match(/\{/g) || []).length;
        const closeBraces = (repaired.match(/\}/g) || []).length;
        const openBrackets = (repaired.match(/\[/g) || []).length;
        const closeBrackets = (repaired.match(/\]/g) || []).length;
        
        // 3. Close open strings if truncated mid-string
        const quoteCount = (repaired.match(/"/g) || []).length;
        if (quoteCount % 2 !== 0) {
          repaired += '"';
        }
        
        // 4. Close arrays and objects in reverse order of discovery using a simple stack approach
        const stack: string[] = [];
        for(let i=0; i<repaired.length; i++) {
          if (repaired[i] === '{') stack.push('}');
          else if (repaired[i] === '[') stack.push(']');
          else if (repaired[i] === '}') stack.pop();
          else if (repaired[i] === ']') stack.pop();
        }
        
        while(stack.length > 0) {
          repaired += stack.pop();
        }
        
        try {
          const result = JSON.parse(repaired);
          // Ensure we have the minimum required structure if strategyLog was completely lost
          if (result.rewrittenResume && !result.strategyLog) {
            result.strategyLog = {
              analysis: "Strategy analysis was omitted to prioritize resume quality.",
              keywordsIdentified: [],
              changesMade: []
            };
          }
          return result as AIResponse;
        } catch (e) {
          throw new Error("RETRY_REQUESTED: The response was severely truncated and cannot be repaired.");
        }
      }
    } catch (error: any) {
      const isRetryable = (error.message?.includes("INTERNAL") || error.message?.includes("500") || error.message?.includes("RETRY_REQUESTED")) && attempt < 2;
      
      if (isRetryable) {
        console.warn(`Retry attempt ${attempt} due to: ${error.message}`);
        return executeGeneration(attempt + 1);
      }
      
      throw error;
    }
  };

  try {
    return await executeGeneration();
  } catch (finalError: any) {
    console.error("Gemini Final Error:", finalError);
    if (finalError.message?.includes("INTERNAL")) {
      throw new Error("The AI service is temporarily overloaded. Please try again in a few seconds.");
    }
    throw new Error(finalError.message || "Failed to generate resume. Please check your inputs and try again.");
  }
}

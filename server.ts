import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable large request sizes for textbook text/pdf upload
app.use(express.json({ limit: "15mb" }));
app.use(express.urlencoded({ limit: "15mb", extended: true }));

// API route to generate plan
app.post("/api/generate-plan", async (req, res) => {
  try {
    const { sourceText, pdfBase64, pdfMimeType, grade, englishLevel, userApiKey, customVocabText } = req.body;

    if ((!sourceText || !sourceText.trim()) && (!pdfBase64 || !pdfBase64.trim())) {
      return res.status(400).json({ error: "Nội dung học liệu trống! Vui lòng nhập nội dung bài học hoặc upload file PDF/DOCX." });
    }

    // Determine API Key strategy: use user-entered one or server environment one
    const activeApiKey = userApiKey && userApiKey.trim() ? userApiKey.trim() : process.env.GEMINI_API_KEY;

    if (!activeApiKey) {
      return res.status(401).json({
        error: "Chưa cấu hình Gemini API Key! Vui lòng nhập API Key trong thiết lập bên trái hoặc liên hệ quản trị viên."
      });
    }

    // Initialize Gemini API client on server with metadata User-Agent
    const ai = new GoogleGenAI({
      apiKey: activeApiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });

    const systemInstruction = `You are an elite Bilingual Mathematics Education Designer (Vietnamese-English), expert in Vietnam's Ministry of Education (MOET) Dispatch No. 5512 (Công văn 5512).
Your task is to analyze Vietnamese textbook excerpts (or math notes, diagrams, text formats) and write a highly professional, pristine bilingual/English-based Mathematics Lesson Plan adhering strictly to Dispatch 5512.

CRITICAL RULES:
1. THE PLAN MUST START WITH "A. VOCABULARY PREPARATION". This section contains a comprehensive bilingual table of all math terms discovered. Each entry needs English term, Vietnamese translation, exact phonetic IPA transcription, a clear textbook example, and a suggested explanation in simple English/Vietnamese for Vietnamese kids.
2. The entire plan (objectives, activities, assessments) must be in clear, easy-to-understand, academic English tailored for Vietnamese pupils at the chosen level (${englishLevel}).
3. English language selection guidelines:
   - "Basic": super clean, slow vocabulary introduction, extremely visual steps.
   - "Intermediate": standard academic vocabulary, basic full explanations.
   - "Advanced": deep conceptual discussions, rich vocabulary, English-based classroom questions.
4. Keep activities pedagogical but easy to run in large Vietnamese classrooms (35-45 pupils) with limited devices. Use standard board-work, flashcards, pair discussions, and simple worksheets. No overly high-tech requirements.
5. FAMILIAR GLOSSARY ALIGNMENT: If any reference vocabulary database or list is supplied by the user below, you MUST prioritize and embed those familiar terms (with their specified English translations and phonetic/Vietnamese meanings if provided) in the lesson plan's Vocabulary section and steps instead of generating different or generic academic translations, to fit what the students already know.`;

    const modelName = "gemini-3.5-flash";

    // Prepare contents array for Gemini API
    const contents: any[] = [];
    
    // Add PDF inline data if present
    if (pdfBase64 && pdfBase64.trim() && pdfMimeType === "application/pdf") {
      contents.push({
        inlineData: {
          data: pdfBase64.replace(/^data:application\/pdf;base64,/, ""),
          mimeType: "application/pdf"
        }
      });
    }

    // Add textual instruction and textbook excerpts
    let promptText = `Draft a Lesson Plan in grade "${grade}" using English level "${englishLevel}" based on the attached Vietnamese textbook materials. Make sure to map out proper English terms, standard phonetic symbols (IPA), equivalent classroom exercises, and detail all 5512 procedures with distinct math objectives, student output products, teacher scripts, and reflection activities.`;
    
    if (customVocabText && customVocabText.trim()) {
      promptText += `\n\n[CRITICAL DECORATOR: SPECIFIED FAMILIAR VOCABULARY LIST TO PREFER / MERGE / PRIORITIZE OR HARMONIZE WITH]:\n${customVocabText}\n(Please respect the terms, spellings, or meanings in this list whenever those math concepts or keywords are found in the source textbook lesson content.)`;
    }

    if (sourceText && sourceText.trim()) {
      promptText += `\n\nEXCERPT FROM TEXTBOOK:\n${sourceText}`;
    }
    
    contents.push({
      text: promptText
    });

    // Call Gemini API with precise structured output schema
    const response = await ai.models.generateContent({
      model: modelName,
      contents,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            lessonTitle: { type: Type.STRING, description: "Name of the lesson, e.g. Fractions (Phân số)" },
            grade: { type: Type.STRING, description: "Grade level of the plan" },
            subject: { type: Type.STRING, description: "Subject, always math" },
            duration: { type: Type.STRING, description: "Duration, e.g. 90 minutes (2 periods)" },
            englishLevel: { type: Type.STRING, description: "English level, e.g. Basic" },
            topic: { type: Type.STRING, description: "Thematic chapter topic" },
            keyConcepts: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Key math concepts from the lesson"
            },
            coreMathExercises: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Core problem types, e.g., identifying equivalent fractions, simplification"
            },
            vocabularies: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  englishTerm: { type: Type.STRING, description: "Math term in English" },
                  vietnameseMeaning: { type: Type.STRING, description: "Sự dịch sang tiếng Việt chính xác" },
                  pronunciation: { type: Type.STRING, description: "IPA pronunciation guide, e.g. /ˈfræk.ʃən/" },
                  exampleSentence: { type: Type.STRING, description: "An example sentence using the English term" },
                  suggestedTeacherExplanation: { type: Type.STRING, description: "Teacher's simple bilingual explanation for kids" }
                },
                required: ["englishTerm", "vietnameseMeaning", "pronunciation", "exampleSentence", "suggestedTeacherExplanation"]
              },
              description: "Comprehensive bilingual vocabularies that start the lesson. MUST NOT BE EMPTY."
            },
            mathObjectives: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Sản phẩm cụ thể về kiến thức toán cần đạt theo chuẩn Bộ GD"
            },
            englishObjectives: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Bilingual learning goals (listening, speaking, writing maths vocab)"
            },
            teachingAids: { 
              type: Type.ARRAY, 
              items: { type: Type.STRING },
              description: "Tools needed, e.g. board, chalk, flashcards, printed handouts"
            },
            procedures: {
              type: Type.OBJECT,
              properties: {
                warmUp: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 1. Warm-up'" },
                    objective: { type: Type.STRING, description: "Goal of this part" },
                    content: { type: Type.STRING, description: "What does the group do" },
                    product: { type: Type.STRING, description: "What do the students output/solve" },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Actions taken step-by-step" },
                    teacherNotes: { type: Type.STRING, description: "Pragmatic teacher notes" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                },
                vocabularyIntroduction: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 2. Vocabulary Introduction'" },
                    objective: { type: Type.STRING, description: "Teach spelling, phonetics, and mathematical meanings of key terms" },
                    content: { type: Type.STRING, description: "Bilingual matching drills, listening exercises, repeating terms" },
                    product: { type: Type.STRING, description: "Students pronounce terms correctly and map to Vietnamese equivalents correctly" },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "How vocabulary is modeled, drilled, and matched" },
                    teacherNotes: { type: Type.STRING, description: "Pronunciation tips; common student phonetics errors" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                },
                knowledgeFormation: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 3. Knowledge Formation'" },
                    objective: { type: Type.STRING, description: "Step-by-step conceptual math building" },
                    content: { type: Type.STRING, description: "Eliciting questions, board diagrams, real definitions" },
                    product: { type: Type.STRING, description: "Students discover the math rule or theorem. Must provide target answers." },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Steps including clear dialog prompts and responses" },
                    teacherNotes: { type: Type.STRING, description: "Notes on concept visualization" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                },
                guidedPractice: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 4. Guided Practice'" },
                    objective: { type: Type.STRING, description: "First textbook exercises solved step-by-step together" },
                    content: { type: Type.STRING, description: "Selected simple textbook problems" },
                    product: { type: Type.STRING, description: "Solutions with mathematical English keywords correctly articulated" },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "How students interact (pairs or board work)" },
                    teacherNotes: { type: Type.STRING, description: "Pedagogical hints" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                },
                independentPractice: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 5. Independent Practice'" },
                    objective: { type: Type.STRING, description: "Evaluate level of understanding" },
                    content: { type: Type.STRING, description: "Individual math problems" },
                    product: { type: Type.STRING, description: "Pristine completed exercises in students' notebooks" },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Teacher observes and assists struggling pupils" },
                    teacherNotes: { type: Type.STRING, description: "Notes on helping lagging pupils" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                },
                application: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 6. Application'" },
                    objective: { type: Type.STRING, description: "Apply to real life" },
                    content: { type: Type.STRING, description: "Practical mathematical puzzle or physical measurements" },
                    product: { type: Type.STRING, description: "Real-life correlation answers" },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Action points matching a real problem" },
                    teacherNotes: { type: Type.STRING, description: "Pedagogical tips" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                },
                reflection: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING, description: "Should be 'Activity 7. Reflection'" },
                    objective: { type: Type.STRING, description: "Review and summarize key learnings" },
                    content: { type: Type.STRING, description: "Self-assessment sheet or terminal board review" },
                    product: { type: Type.STRING, description: "Self-assessment records and final core vocab review feedback" },
                    steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    teacherNotes: { type: Type.STRING, description: "Notes on summarizing" }
                  },
                  required: ["title", "objective", "content", "product", "steps"]
                }
              },
              required: ["warmUp", "vocabularyIntroduction", "knowledgeFormation", "guidedPractice", "independentPractice", "application", "reflection"]
            },
            assessment: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Assessment structure" },
            homework: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Recommended homework tasks" }
          },
          required: ["lessonTitle", "grade", "subject", "duration", "englishLevel", "topic", "keyConcepts", "coreMathExercises", "vocabularies", "mathObjectives", "englishObjectives", "teachingAids", "procedures", "assessment", "homework"]
        }
      }
    });

    const parsedJson = JSON.parse(response.text || "{}");
    return res.json(parsedJson);

  } catch (error: any) {
    console.error("Gemini Generation Error:", error);
    return res.status(500).json({ error: error.message || "An error occurred with Gemini processing." });
  }
});

// Configure Vite middleware or static files serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite Development Server middleware mounted.");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving production static assets from /dist");
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bilingual Math Planner backend live at http://localhost:${PORT}`);
  });
}

startServer();

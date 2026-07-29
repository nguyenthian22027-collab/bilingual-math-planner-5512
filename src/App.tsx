import React, { useState, useEffect } from "react";
import { 
  BookOpen, 
  FileText, 
  Settings, 
  UploadCloud, 
  Sparkles, 
  Download, 
  Printer, 
  Copy, 
  Volume2, 
  GraduationCap, 
  Clock, 
  ArrowRight, 
  AlertCircle, 
  CheckCircle2, 
  ChevronDown, 
  ChevronUp, 
  RefreshCw,
  Info,
  Check,
  Eye,
  EyeOff
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import mammoth from "mammoth";
import { LessonPlan } from "./types";
import { TEXTBOOK_EXAMPLES, TextBookExample } from "./utils/textBookExamples";
import { exportLessonPlanToDocx } from "./utils/docxExporter";

export default function App() {
  // Lesson configuration state
  const [selectedGrade, setSelectedGrade] = useState<string>("Lớp 10");
  const [selectedLevel, setSelectedLevel] = useState<"Basic" | "Intermediate" | "Advanced">("Basic");
  const [userApiKey, setUserApiKey] = useState<string>(() => {
    return localStorage.getItem("bilingual_math_planner_api_key") || "";
  });
  const [showApiKey, setShowApiKey] = useState<boolean>(false);
  
    // Textbook text input or base64 PDF
  const [sourceText, setSourceText] = useState<string>("");
  const [pdfBase64, setPdfBase64] = useState<string>("");
  const [pdfMimeType, setPdfMimeType] = useState<string>("");
  
  // Custom vocabulary list state
  const [customVocabText, setCustomVocabText] = useState<string>("");
  const [vocabFileName, setVocabFileName] = useState<string>("");
  const [vocabUploadLoading, setVocabUploadLoading] = useState<boolean>(false);
  
  const [uploadedFileName, setUploadedFileName] = useState<string>("");
  const [uploadLoading, setUploadLoading] = useState<boolean>(false);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStep, setGenerationStep] = useState<number>(0);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Rendered Lesson Plan State
  const [generatedPlan, setGeneratedPlan] = useState<LessonPlan | null>(null);
  const [activeTab, setActiveTab] = useState<string>("specs");
  
  // UI Interactive state
  const [expandedActivity, setExpandedActivity] = useState<Record<string, boolean>>({
    warmUp: true,
    vocabularyIntroduction: true,
    knowledgeFormation: true,
    guidedPractice: false,
    independentPractice: false,
    application: false,
    reflection: false
  });

  const [copied, setCopied] = useState<boolean>(false);

  // Save custom api key to local storage
  const handleSaveApiKey = () => {
    localStorage.setItem("bilingual_math_planner_api_key", userApiKey);
    setSuccessMessage("Đã lưu API Key cá nhân!");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  const handleClearApiKey = () => {
    setUserApiKey("");
    localStorage.removeItem("bilingual_math_planner_api_key");
    setSuccessMessage("Đã xóa API Key cá nhân. Sẽ dùng API Key hệ thống.");
    setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Helper to read file to base64
  const toBase64 = (file: File): Promise<string> => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });

  // Handle uploaded textbook PDF or DOCX
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setUploadLoading(true);
    setError(null);
    try {
      const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (extension === ".docx") {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setSourceText(result.value);
        setPdfBase64("");
        setPdfMimeType("");
        setUploadedFileName(file.name);
      } else if (extension === ".pdf") {
        const base64 = await toBase64(file);
        setPdfBase64(base64);
        setPdfMimeType("application/pdf");
        setSourceText(""); // Rely entirely on Gemini direct PDF analysis
        setUploadedFileName(file.name);
      } else {
        setError("Định dạng file không hỗ tợ! Vui lòng tải các file Word (.docx) hoặc PDF (.pdf).");
      }
    } catch (err: any) {
      console.error(err);
      setError("Lỗi đọc file: " + err.message);
    } finally {
      setUploadLoading(false);
    }
  };

  // Handle uploaded custom vocabulary (.docx or .txt)
  const handleVocabFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    setVocabUploadLoading(true);
    setError(null);
    try {
      const extension = file.name.substring(file.name.lastIndexOf(".")).toLowerCase();
      if (extension === ".docx") {
        const arrayBuffer = await file.arrayBuffer();
        const result = await mammoth.extractRawText({ arrayBuffer });
        setCustomVocabText(result.value);
        setVocabFileName(file.name);
        setSuccessMessage("Đã nạp kho từ vựng từ file Word thành công!");
        setTimeout(() => setSuccessMessage(null), 3000);
      } else if (extension === ".txt") {
        const text = await file.text();
        setCustomVocabText(text);
        setVocabFileName(file.name);
        setSuccessMessage("Đã nạp kho từ vựng từ file văn bản thành công!");
        setTimeout(() => setSuccessMessage(null), 3000);
      } else {
        setError("Định dạng file từ vựng không hỗ trợ! Vui lòng chọn file Word (.docx) hoặc Văn bản (.txt).");
      }
    } catch (err: any) {
      console.error(err);
      setError("Lỗi đọc file từ vựng: " + err.message);
    } finally {
      setVocabUploadLoading(false);
    }
  };

  // Helper to load standard examples
  const loadExample = (example: TextBookExample) => {
    setSourceText(example.content);
    setSelectedGrade(example.grade);
    setPdfBase64("");
    setPdfMimeType("");
    setUploadedFileName(`[Bài mẫu] ${example.title}`);
    setError(null);
  };

  // Trigger web synthesis text to speech for vocabulary drilling
  const speakVocabulary = (word: string) => {
    if (!window.speechSynthesis) {
      alert("Trình duyệt không hỗ trợ tổng hợp giọng nói.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(word);
    utterance.lang = "en-US";
    utterance.rate = 0.9; // Slightly slower for clear classrooms drilling
    window.speechSynthesis.speak(utterance);
  };

  // Sequence loaders for realistic AI process ticks
  useEffect(() => {
    let timer: any;
    if (isGenerating) {
      timer = setInterval(() => {
        setGenerationStep((p) => {
          if (p < 4) return p + 1;
          return p;
        });
      }, 5000);
    } else {
      setGenerationStep(0);
    }
    return () => clearInterval(timer);
  }, [isGenerating]);

  // Request generate lesson plan
  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    setGenerationStep(0);
    setError(null);
    setGeneratedPlan(null);

    try {
      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          sourceText,
          pdfBase64,
          pdfMimeType,
          grade: selectedGrade,
          englishLevel: selectedLevel,
          userApiKey,
          customVocabText
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Có lỗi bất ngờ xảy ra khi xử lý.");
      }

      setGeneratedPlan(data);
      setActiveTab("specs");
      // Set default expanded states for procedures
      setExpandedActivity({
        warmUp: true,
        vocabularyIntroduction: true,
        knowledgeFormation: true,
        guidedPractice: false,
        independentPractice: false,
        application: false,
        reflection: false
      });
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Không thể kết nối đến máy chủ.");
    } finally {
      setIsGenerating(false);
    }
  };

  // EXPORT DOCX DOCUMENT
  const handleExportDocx = async () => {
    if (!generatedPlan) return;
    try {
      const blob = await exportLessonPlanToDocx(generatedPlan);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `MOET_Plan_5512_Math_${generatedPlan.lessonTitle.replace(/\s+/g, "_")}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch (err: any) {
      alert("Có lỗi khi tạo file Word: " + err.message);
    }
  };

  // TRIGGER PRINT AND PDF DOWNLOAD VIA OS
  const handlePrint = () => {
    window.print();
  };

  // COPY PLAIN TEXT PLAN TO CLIPBOARD
  const handleCopyRaw = () => {
    if (!generatedPlan) return;
    
    // Format plan elegantly into markup
    let formattedText = `===========================================
LESSON PLAN: ${generatedPlan.lessonTitle} (${generatedPlan.subject} ${generatedPlan.grade})
COMPLIANT WITH MOET DISPATCH 5512 (CÔN VĂN 5512)
Duration: ${generatedPlan.duration} | Level: ${generatedPlan.englishLevel}
===========================================\n\n`;

    formattedText += `Topic: ${generatedPlan.topic}\n`;
    formattedText += `Key Concepts: ${generatedPlan.keyConcepts.join(", ")}\n`;
    formattedText += `Core Types of Exercises: ${generatedPlan.coreMathExercises.join(", ")}\n\n`;

    formattedText += `A. VOCABULARY PREPARATION\n`;
    formattedText += `-------------------------------------------\n`;
    generatedPlan.vocabularies.forEach((v) => {
      formattedText += `• English Term: ${v.englishTerm}\n  Vietnamese: ${v.vietnameseMeaning}\n  IPA: ${v.pronunciation}\n  Example: ${v.exampleSentence}\n  Teacher Instruction: ${v.suggestedTeacherExplanation}\n\n`;
    });

    formattedText += `B. LEARNING OBJECTIVES\n`;
    formattedText += `-------------------------------------------\n`;
    formattedText += `1. Mathematics Objectives:\n`;
    generatedPlan.mathObjectives.forEach(obj => formattedText += `  - ${obj}\n`);
    formattedText += `\n2. English/Bilingual Objectives:\n`;
    generatedPlan.englishObjectives.forEach(obj => formattedText += `  - ${obj}\n`);

    formattedText += `\nC. TEACHING AIDS\n`;
    generatedPlan.teachingAids.forEach(aid => formattedText += `  - ${aid}\n`);

    formattedText += `\nD. TEACHING PROCEDURES\n`;
    formattedText += `-------------------------------------------\n`;
    
    const acts = Object.entries(generatedPlan.procedures);
    acts.forEach(([key, act]: [string, any]) => {
      formattedText += `\n[${act.title}]\n`;
      formattedText += `- Objective: ${act.objective}\n`;
      formattedText += `- Content: ${act.content}\n`;
      formattedText += `- Expected Student Product: ${act.product}\n`;
      formattedText += `- Steps:\n`;
      act.steps.forEach((step: string, sIdx: number) => {
        formattedText += `  ${sIdx+1}. ${step}\n`;
      });
      if (act.teacherNotes) {
        formattedText += `- Teacher Notes: ${act.teacherNotes}\n`;
      }
    });

    formattedText += `\nE. ASSESSMENT\n`;
    generatedPlan.assessment.forEach(a => formattedText += `  - ${a}\n`);

    formattedText += `\nF. HOMEWORK ASSIGNMENT\n`;
    generatedPlan.homework.forEach(h => formattedText += `  - ${h}\n`);

    navigator.clipboard.writeText(formattedText);
    setCopied(true);
    setTimeout(() => setCopied(false), 3500);
  };

  const toggleActivity = (key: string) => {
    setExpandedActivity((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const stepsInfo = [
    "Phân tích lý thuyết, công thức & nội dung bài học bằng mô hình Gemini...",
    "Trích xuất thuật ngữ Toán học trọng tâm, định vị mẫu luyện tập tương đương...",
    "Dịch thuật ngữ sang tiếng Anh chuẩn, sinh ký tự chuẩn IPA và mẫu đối thoại...",
    "Thiết kế 7 hoạt động sư phạm chi tiết theo thể thức Công văn 5512...",
    "Tập hợp các chỉ số đánh giá, bài tập về nhà và hoàn tất cấu trúc..."
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans antialiased">
      
      {/* GLOBAL BACKGROUND PRINT RULES */}
      <style>{`
        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          .no-print {
            display: none !important;
          }
          .print-full {
            width: 100% !important;
            max-width: 100% !important;
            box-shadow: none !important;
            border: none !important;
            background: white !important;
            color: black !important;
            padding: 0 !important;
          }
          .print-card {
            border: 1px solid #cbd5e1 !important;
            background: white !important;
            color: black !important;
            box-shadow: none !important;
            margin-bottom: 20px !important;
            page-break-inside: avoid;
          }
          .print-header {
            color: black !important;
            border-bottom: 2px solid black !important;
          }
          .print-text {
            color: black !important;
          }
          .print-table {
            border-collapse: collapse !important;
            width: 100% !important;
          }
          .print-table th, .print-table td {
            border: 1px solid #cbd5e1 !important;
            padding: 8px !important;
            color: black !important;
          }
          .print-table th {
            background-color: #f1f5f9 !important;
          }
        }
      `}</style>

      {/* HEADER BAR */}
      <header className="no-print bg-slate-950/80 backdrop-blur border-b border-slate-800 sticky top-0 z-40 py-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-xl flex items-center justify-center shadow-lg shadow-blue-500/10">
            <GraduationCap className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-400 to-indigo-300 bg-clip-text text-transparent">
              AI Bilingual Math Lesson Planner 5512
            </h1>
            <p className="text-xs text-slate-400 font-medium">Công cụ soạn giáo án song ngữ chuẩn Bộ Giáo dục</p>
          </div>
        </div>
        <div className="hidden md:flex items-center gap-2">
          <span className="text-xs bg-slate-800 text-slate-300 font-mono px-2.5 py-1 rounded-md border border-slate-700/60 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Gemini Core Ready
          </span>
        </div>
      </header>

      {/* CORE GRID */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0 bg-slate-900">
        
        {/* LEFT COMPILER ACTIONS COLUMN (Sidebar) */}
        <aside className="no-print w-full lg:w-[420px] bg-slate-950 border-r border-slate-800/80 p-6 flex flex-col gap-6 overflow-y-auto shrink-0 lg:max-h-[calc(100vh-73px)]">
          
          {/* Section: API key config */}
          <div className="bg-slate-900/60 border border-slate-800/60 rounded-xl p-4 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                Cấu hình API Key
              </span>
              <span className="text-[10px] text-slate-500 hover:text-slate-400 select-none">Optional</span>
            </div>

            <div className="relative">
              <input
                type={showApiKey ? "text" : "password"}
                placeholder="Nhập Gemini API Key cá nhân..."
                value={userApiKey}
                onChange={(e) => setUserApiKey(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 rounded-lg px-3.5 py-2 text-xs text-slate-100 placeholder-slate-600 focus:outline-none pr-10 font-mono"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-2.5 top-2.5 text-slate-500 hover:text-slate-300"
              >
                {showApiKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            <p className="text-[10px] text-slate-500 leading-normal flex items-start gap-1">
              <Info className="w-3.5 h-3.5 shrink-0 text-blue-500" />
              <span>
                Mặc định hệ thống sẽ tự động dùng API Key AI Studio có sẵn. Nhập khóa riêng giúp tăng tốc độ phản hồi và giới hạn sử dụng của bạn.
              </span>
            </p>

            <div className="flex gap-2">
              <button
                onClick={handleSaveApiKey}
                disabled={!userApiKey}
                className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-100 font-medium py-1.5 px-3 text-xs rounded-md transition duration-150 disabled:opacity-50 disabled:hover:bg-slate-800"
              >
                Lưu Khóa
              </button>
              {localStorage.getItem("bilingual_math_planner_api_key") && (
                <button
                  onClick={handleClearApiKey}
                  className="bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-rose-400 font-medium py-1.5 px-3 text-xs rounded-md transition duration-150"
                >
                  Xóa
                </button>
              )}
            </div>
          </div>

          {/* Section: Pedagogical config selectors */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              1. Cấu hình bài dạy
            </h3>

            {/* Select Grade */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-medium">Khung lớp giảng dạy (Khối THPT)</label>
              <div className="grid grid-cols-3 gap-1.5">
                {["Lớp 10", "Lớp 11", "Lớp 12"].map((grade) => (
                  <button
                    key={grade}
                    onClick={() => setSelectedGrade(grade)}
                    className={`text-xs py-1.5 rounded-lg border font-medium transition duration-150 ${
                      selectedGrade === grade
                        ? "bg-blue-600/20 border-blue-500 text-blue-400"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-750 text-slate-300"
                    }`}
                  >
                    {grade}
                  </button>
                ))}
              </div>
            </div>

            {/* Select English Level */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-300 font-medium">Mức độ tiếng Anh bài giảng</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { value: "Basic", label: "Cơ Bản (Basic)", desc: "Học sinh mới bắt đầu, từ vựng dễ, đọc mẫu tỉ mỉ, board-work hỗ trợ nhiều" },
                  { value: "Intermediate", label: "Trung Cấp", desc: "Học sinh phổ thông thường, có mẫu câu luyện nói song ngữ, ngữ pháp cơ bản" },
                  { value: "Advanced", label: "Nâng Cao", desc: "Trường chuyên, song ngữ hoàn toàn, học sinh tự giải thích chứng minh bằng Anh học thuật" }
                ].map((lvl) => (
                  <button
                    key={lvl.value}
                    onClick={() => setSelectedLevel(lvl.value as any)}
                    title={lvl.desc}
                    className={`text-xs py-2 px-1 rounded-lg border font-medium flex flex-col items-center justify-center gap-0.5 transition duration-150 ${
                      selectedLevel === lvl.value
                        ? "bg-indigo-600/20 border-indigo-500 text-indigo-400"
                        : "bg-slate-900/60 border-slate-800 hover:border-slate-750 text-slate-300"
                    }`}
                  >
                    <span>{lvl.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Upload core tools */}
          <div className="flex flex-col gap-4">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              2. Tài liệu đầu vào
            </h3>

            {/* Drag & drop upload box */}
            <div className="relative group border-2 border-dashed border-slate-800 hover:border-blue-500/50 bg-slate-950 transition duration-150 rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 cursor-pointer">
              <input
                type="file"
                accept=".docx,.pdf"
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
              />
              <div className="w-11 h-11 bg-slate-900 rounded-full flex items-center justify-center group-hover:scale-105 transition duration-150">
                <UploadCloud className="w-5.5 h-5.5 text-slate-400 group-hover:text-blue-400" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">
                  Tải lên SGK / Sách Giáo khoa (.docx, .pdf)
                </p>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Chọn file từ máy tính hoặc kéo thả vào đây
                </p>
              </div>
              {uploadLoading && (
                <div className="absolute inset-0 bg-slate-950/90 z-20 rounded-xl flex items-center justify-center gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin text-blue-500" />
                  <span className="text-xs text-slate-300 font-medium">Đang giải nén văn bản...</span>
                </div>
              )}
            </div>

            {/* Display current filename upload status */}
            {uploadedFileName && (
              <div className="bg-slate-900/80 border border-slate-800 px-3.5 py-2.5 rounded-lg flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 min-w-0">
                  <FileText className="w-4.5 h-4.5 text-blue-400 shrink-0" />
                  <span className="text-xs truncate text-slate-200 font-medium">
                    {uploadedFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedFileName("");
                    setSourceText("");
                    setPdfBase64("");
                    setPdfMimeType("");
                  }}
                  className="text-slate-500 hover:text-slate-300 text-xs shrink-0 px-1 font-bold"
                >
                  X
                </button>
              </div>
            )}

            {/* Manual text backup area */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-slate-400 font-medium flex items-center justify-between">
                <span>Hoặc dán tay nội dung bài học SGK (Toán tiếng Việt)</span>
                {sourceText && (
                  <button
                    onClick={() => setSourceText("")}
                    className="text-[10px] text-rose-400 hover:underline"
                  >
                    Clear
                  </button>
                )}
              </label>
              <textarea
                placeholder="Nhập nội dung bài học, ví dụ định nghĩa phân số, các từ khóa, công thức, bài tập toán tiếng Việt để AI phân tích dịch..."
                value={sourceText}
                onChange={(e) => {
                  setSourceText(e.target.value);
                  if (pdfBase64) {
                    setPdfBase64("");
                    setPdfMimeType("");
                    setUploadedFileName("");
                  }
                }}
                rows={4}
                className="w-full bg-slate-950 border border-slate-800 focus:border-blue-500 rounded-lg px-3 py-2 text-xs text-slate-200 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-blue-500 font-mono resize-y"
              />
            </div>

            {/* Standard prefilled Math examples of Vietnamese textbook */}
            <div className="bg-slate-900/40 border border-slate-800/40 p-3 rounded-lg flex flex-col gap-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">
                Mẫu thử nghiệm nhanh Toán Việt Nam
              </span>
              <div className="flex flex-col gap-1.5">
                {TEXTBOOK_EXAMPLES.map((example) => (
                  <button
                    key={example.title}
                    onClick={() => loadExample(example)}
                    className="text-left py-1.5 px-2 bg-slate-950 hover:bg-slate-850 hover:border-slate-700 text-[11px] text-slate-300 rounded border border-slate-850 flex items-center justify-between gap-1 transition duration-150"
                  >
                    <span className="truncate">{example.title}</span>
                    <span className="text-[9px] shrink-0 font-medium bg-slate-900 text-slate-500 px-1.5 py-0.5 rounded border border-slate-800">
                      {example.grade}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Section: Custom Vocabulary Store */}
          <div className="flex flex-col gap-4 border-t border-slate-800/80 pt-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-blue-400" />
                3. Kho từ vựng học sinh đã biết
              </h3>
              <span className="text-[10px] text-slate-500 hover:text-slate-400 select-none">Tùy chọn</span>
            </div>

            {/* Custom vocabulary file drag & drop loader */}
            <div className="relative group border border-dashed border-slate-800 hover:border-indigo-500/50 bg-slate-950/60 transition duration-150 rounded-xl p-4 flex flex-col items-center justify-center text-center gap-1 cursor-pointer">
              <input
                type="file"
                accept=".docx,.txt"
                onChange={handleVocabFileChange}
                className="absolute inset-0 opacity-0 w-full h-full cursor-pointer z-10"
              />
              <div className="w-8 h-8 bg-slate-900 rounded-full flex items-center justify-center group-hover:scale-105 transition duration-150">
                <UploadCloud className="w-4 h-4 text-slate-400 group-hover:text-indigo-400" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-300">
                  Nạp kho từ vựng (.docx, .txt)
                </p>
                <p className="text-[9px] text-slate-500">
                  Học liệu từ vựng quen thuộc của học sinh
                </p>
              </div>
              {vocabUploadLoading && (
                <div className="absolute inset-0 bg-slate-950/90 z-20 rounded-xl flex items-center justify-center gap-2">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                  <span className="text-[10px] text-slate-300">Đang đọc danh sách từ...</span>
                </div>
              )}
            </div>

            {/* Display vocabulary filename status */}
            {vocabFileName && (
              <div className="bg-slate-900/60 border border-slate-850 px-3 py-1.5 rounded-lg flex items-center justify-between gap-2 border-slate-800">
                <div className="flex items-center gap-1.5 min-w-0">
                  <FileText className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                  <span className="text-[11px] truncate text-slate-300 font-medium">
                    {vocabFileName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVocabFileName("");
                    setCustomVocabText("");
                  }}
                  className="text-slate-500 hover:text-slate-300 text-xs shrink-0 font-bold px-1"
                >
                  X
                </button>
              </div>
            )}

            {/* Textarea for custom vocabulary lists preview & modifications */}
            <div className="flex flex-col gap-1">
              <div className="flex items-center justify-between text-[11px] text-slate-400 font-medium">
                <span>Dán / Sửa từ vựng tại đây:</span>
                {customVocabText && (
                  <button
                    onClick={() => {
                      setVocabFileName("");
                      setCustomVocabText("");
                    }}
                    className="text-[9px] text-rose-400 hover:underline"
                  >
                    Xóa hết
                  </button>
                )}
              </div>
              <textarea
                placeholder="Ví dụ:&#10;- vectơ = vector&#10;- góc lượng giác = trigonometric angle&#10;- sin = sine&#10;- cô-sin = cosine"
                value={customVocabText}
                onChange={(e) => setCustomVocabText(e.target.value)}
                rows={3}
                className="w-full bg-slate-950 border border-slate-800 focus:border-indigo-500 rounded-lg px-2.5 py-1.5 text-xs text-slate-350 placeholder-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono resize-y"
              />
              <p className="text-[9px] text-slate-500 leading-normal">
                AI sẽ quét danh sách lớp từ vựng quen thuộc này để đồng hành cùng tiến trình soạn giáo án chuẩn ngữ nghĩa học sinh.
              </p>
            </div>
          </div>

          {/* Trigger compilation buttons */}
          <div className="mt-auto pt-6 border-t border-slate-800">
            {error && (
              <div className="bg-red-950/60 border border-red-800 text-red-200 px-3.5 py-3 rounded-lg mb-4 flex items-start gap-2 text-xs leading-normal">
                <AlertCircle className="w-4.5 h-4.5 text-red-500 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            {successMessage && (
              <div className="bg-emerald-950/60 border border-emerald-800 text-emerald-200 px-3.5 py-3 rounded-lg mb-4 flex items-start gap-2 text-xs leading-normal">
                <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 shrink-0 mt-0.5" />
                <span>{successMessage}</span>
              </div>
            )}

            <button
              onClick={handleGeneratePlan}
              disabled={isGenerating || (!sourceText.trim() && !pdfBase64.trim())}
              className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-semibold py-3 px-4 rounded-xl transition duration-150 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-500/10"
            >
              <Sparkles className="w-4.5 h-4.5" />
              <span>Phân tích & Soạn Giáo án 5512</span>
            </button>
          </div>
        </aside>

        {/* COMPILER OUTPUT LOGS & WORKSPACE PREVIEW (Main Area) */}
        <main className="flex-1 bg-slate-900 p-6 flex flex-col gap-6 overflow-y-auto print-full lg:max-h-[calc(100vh-73px)]">
          
          <AnimatePresence mode="wait">
            
            {/* Case 1: Idle state / Onboarding details */}
            {!isGenerating && !generatedPlan && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="max-w-2xl mx-auto my-auto py-12 px-6 flex flex-col items-center text-center gap-6"
              >
                <div className="w-16 h-16 bg-blue-900/20 border border-blue-500/30 text-blue-400 rounded-2xl flex items-center justify-center shadow-lg shadow-blue-500/5">
                  <BookOpen className="w-8 h-8" />
                </div>
                <div>
                  <h2 className="text-2xl font-bold tracking-tight text-white">Xây dựng giáo án Toán song ngữ tích tắc</h2>
                  <p className="text-slate-400 mt-2 text-sm leading-relaxed">
                    Tải lên Sách Giáo khoa hoặc ghi chú Toán học tiếng Việt bất kỳ, hệ thống sẽ sử dụng AI tiên tiến để trích xuất hệ thống thuật ngữ song ngữ, quy đổi phiên âm IPA tiêu chuẩn và thiết kế chuỗi hoạt động 7 bước chuẩn quy định 5512 của Bộ Giáo dục.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full mt-2">
                  <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl text-left flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-blue-400 flex items-center gap-1.5">
                      <GraduationCap className="w-3.5 h-3.5" />
                      Chuẩn Công văn 5512
                    </span>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Sắp xếp đúng đủ 7 tiến trình sinh động từ Warm-up, dạy từ vựng, hình thành kiến thức, đến thực hành có hướng dẫn, thực hành tự lập & vận dụng bài tập thực tiễn.
                    </p>
                  </div>

                  <div className="bg-slate-950 border border-slate-800/80 p-4 rounded-xl text-left flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-indigo-400 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Vocabulary Preparations
                    </span>
                    <p className="text-[11px] text-slate-400 leading-normal">
                      Khởi động luôn bằng bảng thuật ngữ kèm phiên âm IPA chuẩn xác, câu ví dụ của từng từ và kịch bản gợi mở của giáo viên để kích thích tư duy song ngữ của trẻ.
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-slate-500 text-xs mt-4">
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                  Bấm chọn bài viết mẫu Toán lớp 10, lớp 11 hoặc lớp 12 ở góc trái dưới cùng để chạy thử ngay lập tức!
                </div>
              </motion.div>
            )}

            {/* Case 2: Compilation Loading State with detailed steps */}
            {isGenerating && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="max-w-md mx-auto my-auto py-12 px-6 flex flex-col items-center justify-center text-center gap-6"
              >
                <div className="relative w-16 h-16">
                  {/* Outer spinning borders */}
                  <div className="absolute inset-0 rounded-full border-4 border-slate-800"></div>
                  <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 border-r-indigo-500 animate-spin"></div>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white tracking-wide">
                    Đang phân tích toán song ngữ...
                  </h3>
                  <p className="text-xs text-blue-400 font-mono mt-1 select-none font-medium">
                    {`TIẾN TRÌNH: ${generationStep + 1}/5`}
                  </p>
                </div>

                <div className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col gap-3 text-left">
                  {stepsInfo.map((text, idx) => {
                    const isDone = generationStep > idx;
                    const isCurrent = generationStep === idx;
                    return (
                      <div
                        key={idx}
                        className={`flex items-start gap-2.5 transition duration-300 ${
                          isDone ? "text-emerald-400" : isCurrent ? "text-blue-200" : "text-slate-600"
                        }`}
                      >
                        <span className="mt-0.5 shrink-0 select-none">
                          {isDone ? (
                            <span className="block w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/50 text-[10px] font-bold text-center leading-3.5">✓</span>
                          ) : isCurrent ? (
                            <span className="block w-4 h-4 rounded-full border-2 border-t-blue-500 border-slate-700 animate-spin"></span>
                          ) : (
                            <span className="block w-4 h-4 rounded-full border border-slate-800 text-[10px] text-slate-700 text-center leading-3.5 font-bold">{idx + 1}</span>
                          )}
                        </span>
                        <span className="text-xs font-medium leading-normal">{text}</span>
                      </div>
                    );
                  })}
                </div>

                <p className="text-[11px] text-slate-500 max-w-xs leading-normal">
                  Kế hoạch bài dạy song ngữ tương đối dài và phức tạp do có cấu trúc của 7 hoạt động, vui lòng không tắt tab trong giây lát.
                </p>
              </motion.div>
            )}

            {/* Case 3: Display Lesson Plan Render Space */}
            {generatedPlan && !isGenerating && (
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col gap-6"
              >
                
                {/* Outliner Action bar & Summary */}
                <div className="no-print bg-slate-950 p-6 rounded-2xl border border-slate-800 flex flex-col gap-4">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold bg-blue-600/20 border border-blue-500/30 text-blue-400 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                          {generatedPlan.grade}
                        </span>
                        <span className="text-xs font-semibold bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-mono">
                          {generatedPlan.englishLevel}
                        </span>
                      </div>
                      <h2 className="text-2xl font-bold tracking-tight text-white mt-2">
                        {generatedPlan.lessonTitle}
                      </h2>
                      <div className="flex items-center gap-4 text-xs text-slate-400 mt-1 font-medium">
                        <span className="flex items-center gap-1"><Clock className="w-4 h-4 text-slate-500" /> {generatedPlan.duration}</span>
                        <span>•</span>
                        <span className="flex items-center gap-1"><GraduationCap className="w-4 h-4 text-slate-500" /> {generatedPlan.subject}</span>
                      </div>
                    </div>
                    
                    {/* Action Exporters */}
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={handleExportDocx}
                        className="bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-200 font-semibold py-2 px-3.5 text-xs rounded-xl transition duration-150 flex items-center gap-1.5 select-none shrink-0"
                      >
                        <Download className="w-4.5 h-4.5 text-blue-500" />
                        Xuất Word (.docx)
                      </button>
                      <button
                        onClick={handlePrint}
                        className="bg-slate-900 border border-slate-800 hover:bg-slate-850 hover:border-slate-700 text-slate-200 font-semibold py-2 px-3.5 text-xs rounded-xl transition duration-150 flex items-center gap-1.5 select-none shrink-0"
                      >
                        <Printer className="w-4.5 h-4.5 text-indigo-500" />
                        In / Xuất PDF
                      </button>
                      <button
                        onClick={handleCopyRaw}
                        className="bg-slate-800 hover:bg-slate-750 text-slate-100 font-semibold py-2 px-4 text-xs rounded-xl transition duration-150 flex items-center gap-1.5 select-none shrink-0"
                      >
                        {copied ? (
                          <>
                            <Check className="w-4.5 h-4.5 text-emerald-400" />
                            Đã sao chép!
                          </>
                        ) : (
                          <>
                            <Copy className="w-4.5 h-4.5 text-indigo-400" />
                            Sao chép
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                  {/* High level specifications */}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-4 border-t border-slate-800/80">
                    <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Chủ đề bài học</span>
                      <p className="text-xs font-semibold text-slate-200 mt-0.5">{generatedPlan.topic}</p>
                    </div>
                    <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Kiến thức cốt lõi</span>
                      <p className="text-xs font-semibold text-slate-200 mt-0.5 truncate" title={generatedPlan.keyConcepts.join(", ")}>
                        {generatedPlan.keyConcepts.join(", ")}
                      </p>
                    </div>
                    <div className="bg-slate-900/40 p-3 rounded-lg border border-slate-850">
                      <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Dạng toán thực tập</span>
                      <p className="text-xs font-semibold text-slate-200 mt-0.5 truncate" title={generatedPlan.coreMathExercises.join(", ")}>
                        {generatedPlan.coreMathExercises.join(", ")}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Tab layout selector */}
                <div className="no-print flex items-center gap-1 border-b border-slate-800">
                  {[
                    { id: "specs", label: "Kiến Thức Chung", icon: BookOpen },
                    { id: "vocab", label: "A. Từ Vựng Mở Đầu", icon: Volume2 },
                    { id: "procedures", label: "B. Tiến Trình Dạy Học (5512)", icon: FileText },
                    { id: "evaluation", label: "C. Đánh Giá & Bài Tập", icon: GraduationCap }
                  ].map((tab) => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`py-3 px-4 text-xs font-semibold border-b-2 flex items-center gap-2 transition duration-200 ${
                          activeTab === tab.id
                            ? "border-blue-500 text-blue-400"
                            : "border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-800"
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                {/* THE PORTFOLIO CONTENT (Matches also print stylesheet layout!) */}
                <div className="print-full">
                  
                  {/* PRINT ONLY COVERS (Invisible in screen, visible in window.print) */}
                  <div className="hidden print:block mb-8 border-b-2 border-slate-300 pb-4">
                    <h1 className="text-3xl font-bold text-slate-900 text-center">KẾ HOẠCH BÀI DẠY (LESSON PLAN)</h1>
                    <p className="text-slate-600 text-center text-sm font-semibold mt-1">BILINGUAL MATHEMATICS - ĐÁP ỨNG TIÊU CHUẨN CÔNG VĂN 5512</p>
                    
                    <div className="grid grid-cols-2 gap-4 mt-6 text-slate-800 text-xs text-center border p-4 bg-slate-50 rounded-lg">
                      <div>
                        <strong>Môn học:</strong> {generatedPlan.subject}
                      </div>
                      <div>
                        <strong>Khối lớp:</strong> {generatedPlan.grade}
                      </div>
                      <div>
                        <strong>Thời lượng:</strong> {generatedPlan.duration}
                      </div>
                      <div>
                        <strong>Trình độ tiếng Anh dạy:</strong> {generatedPlan.englishLevel}
                      </div>
                      <div className="col-span-2 mt-2 pt-2 border-t border-slate-200">
                        <strong>Tên bài học (Lesson Title):</strong> {generatedPlan.lessonTitle}
                      </div>
                    </div>
                  </div>

                  {/* Tab 1 content: specs & targets */}
                  {(activeTab === "specs" || window.matchMedia("print").matches) && (
                    <div className="flex flex-col gap-6 print:block">
                      
                      {/* Learning target: Math & English objectives */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 print:block print:mb-6">
                        
                        {/* 3.1 Mathematics Objectives */}
                        <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl print-card">
                          <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider mb-4 border-b border-slate-850 pb-2 flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-blue-500 rounded-sm"></span>
                            3.1 Mục tiêu Kiến thức Toán học
                          </h3>
                          <ul className="flex flex-col gap-3">
                            {generatedPlan.mathObjectives.map((obj, i) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2">
                                <span className="text-blue-500 shrink-0 font-bold">•</span>
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

                        {/* 3.2 English Objectives */}
                        <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl print-card print:mt-4">
                          <h3 className="text-sm font-bold text-indigo-400 uppercase tracking-wider mb-4 border-b border-slate-850 pb-2 flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-indigo-500 rounded-sm"></span>
                            3.2 Mục tiêu Phát triển Tiếng Anh
                          </h3>
                          <ul className="flex flex-col gap-3">
                            {generatedPlan.englishObjectives.map((obj, i) => (
                              <li key={i} className="text-xs text-slate-300 leading-relaxed flex items-start gap-2">
                                <span className="text-indigo-500 shrink-0 font-bold">•</span>
                                <span>{obj}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Section 4: Teaching aids & materials */}
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl print-card print:mb-6">
                        <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-4 border-b border-slate-850 pb-2 flex items-center gap-2">
                          <span className="w-1.5 h-4 bg-amber-500 rounded-sm"></span>
                          IV. Thiết bị dạy học và học liệu (Teaching Aids)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {generatedPlan.teachingAids.map((aid, idx) => (
                            <div key={idx} className="bg-slate-900 border border-slate-850 p-3 rounded-lg text-xs hover:border-slate-800 transition duration-150 flex items-center gap-2.5">
                              <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span>
                              <span className="text-slate-200 font-medium">{aid}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Tab 2 content: Vocabulary Preparation (STARTS PRE-SESSION) */}
                  {(activeTab === "vocab" || window.matchMedia("print").matches) && (
                    <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl print-card print:mb-6 flex flex-col gap-4">
                      
                      <div className="border-b border-slate-850 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                        <div>
                          <h3 className="text-sm font-bold text-blue-400 uppercase tracking-wider flex items-center gap-2">
                            <span className="w-1.5 h-4 bg-blue-500 rounded-sm"></span>
                            A. Vocabulary Preparation (Bắt buộc Khởi động)
                          </h3>
                          <p className="text-xs text-slate-500 mt-1">Bảng tra cứu, luyện phát âm và giải nghĩa song ngữ cho giáo viên - học sinh</p>
                        </div>
                        <div className="no-print bg-slate-900 px-3 py-1.5 rounded-lg text-[11px] text-slate-400 flex items-center gap-1.5 border border-slate-850">
                          <Volume2 className="w-3.5 h-3.5 text-blue-500" />
                          <span>Bấm loa cạnh từ vựng để nghe đọc phát âm mẫu Mỹ</span>
                        </div>
                      </div>

                      {/* Vocabulary table */}
                      <div className="overflow-x-auto">
                        <table className="w-full text-xs text-left text-slate-300 border-collapse print-table">
                          <thead className="text-[11px] uppercase tracking-wider text-slate-400 bg-slate-900 border-b border-slate-850">
                            <tr>
                              <th className="py-3 px-4 font-semibold text-slate-300 border border-slate-850">English Term</th>
                              <th className="py-3 px-4 font-semibold text-slate-300 border border-slate-850">Pronunciation</th>
                              <th className="py-3 px-4 font-semibold text-slate-300 border border-slate-850">Vietnamese Meaning</th>
                              <th className="py-3 px-4 font-semibold text-slate-300 border border-slate-850">Textbook Example</th>
                              <th className="py-3 px-4 font-semibold text-slate-300 border border-slate-850">Suggested Explanation</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-850/60">
                            {generatedPlan.vocabularies.map((v, i) => (
                              <tr key={i} className="hover:bg-slate-900/40 transition duration-150">
                                <td className="py-3 px-4 font-bold text-slate-100 border border-slate-850">
                                  <div className="flex items-center gap-2">
                                    <span>{v.englishTerm}</span>
                                    <button 
                                      onClick={() => speakVocabulary(v.englishTerm)} 
                                      className="no-print p-1 bg-slate-900 border border-slate-850 hover:bg-slate-800 text-slate-400 hover:text-blue-400 rounded-md transition duration-150"
                                      title="Click to speak pronunciations"
                                    >
                                      <Volume2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </td>
                                <td className="py-3 px-4 font-mono text-slate-400 border border-slate-850 font-medium">
                                  {v.pronunciation}
                                </td>
                                <td className="py-3 px-4 text-emerald-400 font-semibold border border-slate-850">
                                  {v.vietnameseMeaning}
                                </td>
                                <td className="py-3 px-4 italic text-slate-400 border border-slate-850 leading-relaxed">
                                  {v.exampleSentence}
                                </td>
                                <td className="py-3 px-4 text-slate-300 border border-slate-850 leading-relaxed font-normal">
                                  {v.suggestedTeacherExplanation}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Tab 3: Detailed MOET 5512 Teaching Procedures */}
                  {(activeTab === "procedures" || window.matchMedia("print").matches) && (
                    <div className="flex flex-col gap-6">
                      
                      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800/80 mb-2 flex items-center justify-between no-print select-none">
                        <span className="text-xs text-slate-400 font-medium">Ấn đề mục từng hoạt động giải pháp để thu nhỏ hoặc mở rộng nội lục trình bày.</span>
                        <div className="flex gap-2.5">
                          <button
                            onClick={() => setExpandedActivity({
                              warmUp: true, vocabularyIntroduction: true, knowledgeFormation: true,
                              guidedPractice: true, independentPractice: true, application: true, reflection: true
                            })}
                            className="text-[10px] bg-slate-900 hover:bg-slate-850 py-1 px-2 border border-slate-800 rounded font-bold text-slate-300"
                          >
                            Mở toàn bộ
                          </button>
                          <button
                            onClick={() => setExpandedActivity({
                              warmUp: false, vocabularyIntroduction: false, knowledgeFormation: false,
                              guidedPractice: false, independentPractice: false, application: false, reflection: false
                            })}
                            className="text-[10px] bg-slate-900 hover:bg-slate-850 py-1 px-2 border border-slate-800 rounded font-bold text-slate-300"
                          >
                            Thu toàn bộ
                          </button>
                        </div>
                      </div>

                      {/* Loop activities */}
                      {Object.entries(generatedPlan.procedures).map(([key, act]: [string, any]) => {
                        const isExpanded = expandedActivity[key] !== false;
                        return (
                          <div
                            key={key}
                            className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden print-card print:border-slate-300"
                          >
                            <div
                              onClick={() => toggleActivity(key)}
                              className="bg-slate-900/60 hover:bg-slate-900 p-4.5 px-6 border-b border-slate-850 flex items-center justify-between cursor-pointer no-print transition duration-150 select-none"
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-1.5 h-6 bg-blue-500 rounded-sm"></span>
                                <h3 className="text-sm font-bold text-white tracking-wide">{act.title}</h3>
                              </div>
                              <div className="text-slate-500">
                                {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                              </div>
                            </div>

                            {/* PRINT COMPILER COMPATIBLE HEADER */}
                            <div className="hidden print:block border-b border-slate-300 bg-slate-50 p-4">
                              <h4 className="text-base font-bold text-slate-900">{act.title}</h4>
                            </div>

                            {/* Activity body */}
                            {(isExpanded || window.matchMedia("print").matches) && (
                              <div className="p-6 flex flex-col gap-5 bg-slate-950 text-slate-300">
                                
                                {/* Top Grid Targets */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                  <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850/60">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-400">1. Mục tiêu (Objective)</span>
                                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">{act.objective}</p>
                                  </div>
                                  <div className="bg-slate-900/40 p-4 rounded-xl border border-slate-850/60">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-400">2. Sản phẩm học tập mong đợi (Expected Product)</span>
                                    <p className="text-xs text-slate-200 mt-1 leading-relaxed">{act.product}</p>
                                  </div>
                                </div>

                                {/* Content task */}
                                <div className="p-4 bg-slate-900/20 border border-slate-850 rounded-xl flex flex-col gap-1.5">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">3. Nội dung hoạt động (Task Content)</span>
                                  <p className="text-xs text-slate-200 leading-relaxed font-normal">{act.content}</p>
                                </div>

                                {/* Multi Steps sequence */}
                                <div className="flex flex-col gap-3">
                                  <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">4. Các bước tiến hành (Implementation Steps)</span>
                                  <div className="flex flex-col gap-3">
                                    {act.steps?.map((step: string, sIdx: number) => (
                                      <div key={sIdx} className="bg-slate-900/40 p-3.5 rounded-xl border border-slate-850/50 flex gap-3 text-xs leading-relaxed">
                                        <span className="text-blue-500 font-bold shrink-0 text-center rounded-full bg-blue-500/10 w-5.5 h-5.5 leading-5 select-none">{sIdx + 1}</span>
                                        <span className="text-slate-200">{step}</span>
                                      </div>
                                    ))}
                                  </div>
                                </div>

                                {/* Teacher notes */}
                                {act.teacherNotes && (
                                  <div className="p-4 bg-amber-500/5 border border-amber-500/20 rounded-xl flex items-start gap-3">
                                    <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                                    <div>
                                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">Lưu ý giáo viên (Teaching Tips)</span>
                                      <p className="text-xs text-amber-200 italic mt-0.5 leading-relaxed">{act.teacherNotes}</p>
                                    </div>
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Tab 4 content: assessments & homework */}
                  {(activeTab === "evaluation" || window.matchMedia("print").matches) && (
                    <div className="flex flex-col gap-6">
                      
                      {/* VI. Assessment Cards */}
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl print-card">
                        <h3 className="text-sm font-bold text-amber-400 uppercase tracking-wider mb-4 border-b border-slate-850 pb-2 flex items-center gap-2">
                          <span className="w-1.5 h-4 bg-amber-500 rounded-sm"></span>
                          VI. Chỉ số Đánh Giá & Đo lường (Assessment)
                        </h3>
                        <ul className="flex flex-col gap-3">
                          {generatedPlan.assessment.map((rule, idx) => (
                            <li key={idx} className="bg-slate-900/60 border border-slate-850/60 p-3.5 rounded-xl text-xs text-slate-200 leading-relaxed flex items-start gap-2.5">
                              <span className="text-amber-500 shrink-0 font-bold">•</span>
                              <span>{rule}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* VII. Homework */}
                      <div className="bg-slate-950 border border-slate-800 p-6 rounded-2xl print-card">
                        <h3 className="text-sm font-bold text-emerald-400 uppercase tracking-wider mb-4 border-b border-slate-850 pb-2 flex items-center gap-2">
                          <span className="w-1.5 h-4 bg-emerald-500 rounded-sm"></span>
                          VII. Bài tập về nhà song ngữ định hướng (Homework)
                        </h3>
                        <ul className="flex flex-col gap-3">
                          {generatedPlan.homework.map((task, idx) => (
                            <li key={idx} className="bg-slate-900/60 border border-slate-850/60 p-3.5 rounded-xl text-xs text-slate-200 leading-relaxed flex items-start gap-2.5">
                              <span className="text-emerald-500 shrink-0 font-bold">•</span>
                              <span>{task}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      {/* FOOTER BAR */}
      <footer className="no-print bg-slate-950 text-slate-500 border-t border-slate-800/80 py-4.5 px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-xs font-medium">
        <div>
          <span>AI Bilingual Math Lesson Planner 5512 © 2026. Designed for Vietnamese mathematics educators.</span>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-[11px] bg-slate-900 text-slate-400 px-2 py-0.5 border border-slate-800 rounded">v1.1 Stable</span>
        </div>
      </footer>
    </div>
  );
}

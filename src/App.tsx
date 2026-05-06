import React, { useState } from 'react';
import { useMutation, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'motion/react';
import { 
  FileText, 
  Send, 
  Download, 
  Layout, 
  Brain, 
  CheckCircle, 
  AlertCircle,
  Loader2,
  Sparkles,
  Github,
  ChevronRight,
  Palette,
  Type as TypeIcon,
  Cpu,
  Wind,
  BarChart3
} from 'lucide-react';
import { PDFViewer, PDFDownloadLink } from '@react-pdf/renderer';
import { ResumeData, AIResponse, StrategyLog } from './types/resume';
import { generateRewrittenResume } from './lib/gemini';
import { ResumeDocument, ResumeTemplate } from './components/ResumePDF';
import { cn } from './lib/utils';

const queryClient = new QueryClient();

const INITIAL_RESUME_TEXT = `Alex Rivera
alex.rivera@example.com | San Francisco, CA | linkedin.com/in/alexrivera

SUMMARY:
Results-driven Software Engineer with 5 years of experience building scalable web applications. Expert in React, Node.js, and Cloud Infrastructure.

EXPERIENCE:
TechFlow Systems | Senior Full Stack Engineer | San Francisco, CA | 2021 – Present
- Led a team of 5 to rebuild the core dashboard, improving performance by 40%.
- Developed microservices architecture using Node.js and AWS Lambda.
- Mentored junior developers and established code review best practices.

DataDash Inc. | Software Engineer | Austin, TX | 2019 – 2021
- Optimized database queries, reducing average load time from 2s to 500ms.
- Built responsive UI components using React and Tailwind CSS.
- Integrated third-party APIs for financial data visualization.

EDUCATION:
Stanford University | B.S. in Computer Science | 2019

SKILLS:
React, TypeScript, Node.js, GraphQL, AWS, PostgreSQL, Docker, Agile`;

function App() {
  const [resumeData, setResumeData] = useState<ResumeData>({
    personalInfo: { fullName: "Your Name", email: "", phone: "", location: "" },
    summary: "",
    experience: [],
    projects: [],
    education: [],
    skills: [],
    skillsCategories: {}
  });
  const [masterResumeText, setMasterResumeText] = useState(INITIAL_RESUME_TEXT);
  const [jd, setJd] = useState("");
  const [activeTab, setActiveTab] = useState<'input' | 'log'>('input');
  const [selectedTemplate, setSelectedTemplate] = useState<ResumeTemplate>('pro');
  const [expLevel, setExpLevel] = useState<'junior' | 'senior'>('junior');
  const [validationError, setValidationError] = useState<string | null>(null);
  
  const aiMutation = useMutation({
    mutationFn: ({ resumeText, jd, level }: { resumeText: string; jd: string; level: 'junior' | 'senior' }) => 
      generateRewrittenResume(resumeText, jd, level),
    onSuccess: (data) => {
      setResumeData(data.rewrittenResume);
      setActiveTab('log');
      setValidationError(null);
    },
    onError: (err: any) => {
      setValidationError(err.message || "An unexpected error occurred during generation.");
    }
  });

  const handleRewrite = () => {
    setValidationError(null);
    
    const resumeLen = masterResumeText.trim().length;
    const jdLen = jd.trim().length;

    if (resumeLen === 0) {
      setValidationError("Please paste your master resume first.");
      return;
    }
    if (resumeLen < 100) {
      setValidationError("Your resume text seems too short for a high-quality rewrite. Please provide more detail.");
      return;
    }
    if (jdLen === 0) {
      setValidationError("Please paste the job description to target.");
      return;
    }
    if (jdLen < 50) {
      setValidationError("The job description is too brief. Please provide more content for better ATS matching.");
      return;
    }

    aiMutation.mutate({ resumeText: masterResumeText, jd, level: expLevel });
  };

  const templates: { id: ResumeTemplate; name: string; icon: any; desc: string }[] = [
    { id: 'pro', name: 'Pro', icon: Sparkles, desc: 'Left dates, Blue accents' },
    { id: 'modern', name: 'Modern', icon: Palette, desc: 'Clean, Sans-serif' },
    { id: 'classic', name: 'Classic', icon: TypeIcon, desc: 'Serif, Elegant' },
    { id: 'technical', name: 'Technical', icon: Cpu, desc: 'Mono, ATS-first' },
    { id: 'minimalist', name: 'Minimal', icon: Wind, desc: 'High Whitespace' },
    { id: 'visual', name: 'Visual', icon: BarChart3, desc: 'Charts & Metrics' },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-zinc-100 font-sans selection:bg-orange-500/30">
      {/* Header */}
      <header className="border-b border-zinc-800/50 bg-[#050505]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-500 to-rose-600 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <Brain className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-zinc-100 to-zinc-400">
              ResumAI<span className="text-orange-500">.</span>Agent
            </span>
          </div>
          
          <div className="flex items-center gap-4">
            <PDFDownloadLink
              document={<ResumeDocument data={resumeData} template={selectedTemplate} expLevel={expLevel} />}
              fileName={`ResumAI_${resumeData.personalInfo.fullName?.replace(/\s+/g, '_') || 'Resume'}.pdf`}
              className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all",
                "bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/50"
              )}
            >
              <Download className="w-4 h-4" />
              Download PDF
            </PDFDownloadLink>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-64px)] overflow-hidden">
        
        {/* Left Panel: Editor */}
        <div className="flex flex-col gap-6 h-full overflow-y-auto pr-2 custom-scrollbar">
          
          {/* Template Selector */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 rounded-3xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-sm"
          >
             <div className="flex items-center gap-2 text-zinc-400 mb-4">
                <Palette className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-widest">Select Template</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {templates.map((t) => (
                  <button
                    key={t.id}
                    onClick={() => setSelectedTemplate(t.id)}
                    className={cn(
                      "p-3 rounded-2xl border transition-all text-left flex flex-col gap-2",
                      selectedTemplate === t.id 
                        ? "bg-orange-500/10 border-orange-500/50 text-orange-200" 
                        : "bg-zinc-950/50 border-zinc-800 hover:border-zinc-700 text-zinc-400"
                    )}
                  >
                    <t.icon className={cn("w-5 h-5", selectedTemplate === t.id ? "text-orange-500" : "text-zinc-600")} />
                    <div>
                      <p className="text-[10px] font-bold">{t.name}</p>
                      <p className="text-[8px] opacity-60 leading-tight hidden lg:block">{t.desc}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6">
                <div className="flex items-center gap-2 text-zinc-400 mb-3">
                  <Sparkles className="w-4 h-4" />
                  <span className="text-xs font-semibold uppercase tracking-widest">Experience Range</span>
                </div>
                <div className="flex gap-2 p-1.5 bg-zinc-950/50 border border-zinc-800 rounded-2xl">
                  <button
                    onClick={() => setExpLevel('junior')}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                      expLevel === 'junior' ? "bg-zinc-800 text-orange-400" : "text-zinc-600 hover:text-zinc-400"
                    )}
                  >
                    1-4 Years (1 Page)
                  </button>
                  <button
                    onClick={() => setExpLevel('senior')}
                    className={cn(
                      "flex-1 py-2 text-xs font-bold rounded-xl transition-all",
                      expLevel === 'senior' ? "bg-zinc-800 text-orange-400" : "text-zinc-600 hover:text-zinc-400"
                    )}
                  >
                    4-10 Years (2 Pages)
                  </button>
                </div>
              </div>
          </motion.div>

          {/* Bento Card: Input */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="p-6 rounded-3xl bg-zinc-900/50 border border-zinc-800/50 backdrop-blur-sm"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2 text-zinc-400">
                <Layout className="w-4 h-4" />
                <span className="text-xs font-semibold uppercase tracking-widest">Configuration</span>
              </div>
              <div className="flex gap-1 p-1 bg-zinc-800/50 rounded-lg">
                <button 
                  onClick={() => setActiveTab('input')}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-all",
                    activeTab === 'input' ? "bg-zinc-700 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                  )}
                >
                  Inputs
                </button>
                <button 
                  onClick={() => setActiveTab('log')}
                  className={cn(
                    "px-3 py-1 text-xs font-medium rounded-md transition-all",
                    activeTab === 'log' ? "bg-zinc-700 text-zinc-100" : "text-zinc-500 hover:text-zinc-300"
                  )}
                  disabled={!aiMutation.data}
                >
                  Strategy Log
                </button>
              </div>
            </div>

            <AnimatePresence mode="wait">
              {aiMutation.isError && (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mb-4 p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center gap-3 text-rose-200"
                >
                  <AlertCircle className="w-5 h-5 flex-shrink-0" />
                  <p className="text-xs">{(aiMutation.error as Error).message}</p>
                </motion.div>
              )}

              {activeTab === 'input' ? (
                <motion.div
                  key="input"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-4"
                >
                  <div className="space-y-4">
                    <label className="block">
                      <span className="text-sm font-medium text-zinc-300 ml-1 mb-2 block">Your Master Resume</span>
                      <textarea 
                        value={masterResumeText}
                        onChange={(e) => setMasterResumeText(e.target.value)}
                        placeholder="Paste your current resume text here..."
                        className="w-full h-40 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all outline-none resize-none placeholder:text-zinc-700 custom-scrollbar"
                      />
                    </label>

                    <label className="block">
                      <span className="text-sm font-medium text-zinc-300 ml-1 mb-2 block">Target Job Description</span>
                      <textarea 
                        value={jd}
                        onChange={(e) => setJd(e.target.value)}
                        placeholder="Paste the target Job Description here..."
                        className="w-full h-40 bg-zinc-950 border border-zinc-800 rounded-2xl p-4 text-sm focus:ring-2 focus:ring-orange-500/50 focus:border-orange-500 transition-all outline-none resize-none placeholder:text-zinc-700 custom-scrollbar"
                      />
                    </label>
                  </div>

                  <div className="flex flex-col gap-4">
                    {validationError && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="px-4 py-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-start gap-3"
                      >
                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                        <p>{validationError}</p>
                      </motion.div>
                    )}
                    
                    <button 
                      onClick={handleRewrite}
                      disabled={aiMutation.isPending}
                      className={cn(
                        "w-full py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-all",
                        "bg-gradient-to-r from-orange-500 to-rose-600 text-white shadow-xl shadow-orange-500/20",
                        "hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:scale-100"
                      )}
                    >
                      {aiMutation.isPending ? (
                        <>
                          <Loader2 className="w-5 h-5 animate-spin" />
                          AI Agent is analyzing...
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-5 h-5" />
                          Optimize Resume
                        </>
                      )}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="log"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="space-y-6"
                >
                  <div className="p-4 rounded-2xl bg-orange-500/5 border border-orange-500/10">
                    <p className="text-sm text-orange-200/80 leading-relaxed italic">
                      "{aiMutation.data?.strategyLog?.analysis || "Strategy analysis was truncated during generation, but your resume is ready below."}"
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">ATS Keywords Targeted</h4>
                    <div className="flex flex-wrap gap-2">
                      {aiMutation.data?.strategyLog?.keywordsIdentified?.map((kw, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-zinc-800 text-xs font-medium text-zinc-300 border border-zinc-700/50">
                          {kw}
                        </span>
                      )) || <span className="text-xs text-zinc-600 italic">No keywords found.</span>}
                    </div>
                  </div>

                  <div>
                    <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest mb-3">Strategy Timeline</h4>
                    <div className="space-y-4 scroll-smooth">
                      {aiMutation.data?.strategyLog?.changesMade?.map((change, i) => (
                        <div key={i} className="flex gap-4">
                          <div className="flex flex-col items-center">
                            <div className="w-6 h-6 rounded-full bg-orange-500/20 border border-orange-500/50 flex items-center justify-center">
                              <CheckCircle className="w-3 h-3 text-orange-500" />
                            </div>
                            {i !== (aiMutation.data?.strategyLog?.changesMade?.length || 0) - 1 && (
                              <div className="w-px h-full bg-zinc-800 my-2" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-zinc-200">{change.section}</p>
                            <p className="text-xs text-zinc-500 mt-1 leading-relaxed">{change.reasoning}</p>
                          </div>
                        </div>
                      )) || <p className="text-xs text-zinc-600 italic">Timeline data unavailable.</p>}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Bento Card: Master Data (Quick view) */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="p-6 rounded-3xl bg-zinc-900/30 border border-zinc-800/30"
          >
            <div className="flex items-center gap-2 text-zinc-500 mb-6">
              <FileText className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-widest">Master Resume Data</span>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
                <span className="text-[10px] uppercase tracking-tighter text-zinc-600 block mb-1">Identity</span>
                <p className="text-sm font-medium text-zinc-300 truncate">{resumeData.personalInfo.fullName || '---'}</p>
                <p className="text-xs text-zinc-500 truncate">{resumeData.personalInfo.email || 'No email provided'}</p>
              </div>
              <div className="p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
                <span className="text-[10px] uppercase tracking-tighter text-zinc-600 block mb-1">Impact</span>
                <p className="text-sm font-medium text-zinc-300">
                   {resumeData.experience.length} <span className="text-[10px] text-zinc-500 font-normal">EXP</span>
                   {" • "}
                   {resumeData.projects?.length || 0} <span className="text-[10px] text-zinc-500 font-normal">PROJ</span>
                </p>
                <p className="text-xs text-zinc-500">Professional History</p>
              </div>
            </div>

            <div className="mt-4 p-4 rounded-2xl bg-zinc-950/50 border border-zinc-800/50">
               <span className="text-[10px] uppercase tracking-tighter text-zinc-600 block mb-2">Core Skillsets</span>
               <div className="flex flex-wrap gap-1.5">
                  {resumeData.skills.length > 0 ? (
                    resumeData.skills.slice(0, 8).map((s, i) => (
                      <span key={i} className="text-[10px] px-2 py-0.5 rounded bg-zinc-800 text-zinc-400">{s}</span>
                    ))
                  ) : (
                    <span className="text-[10px] text-zinc-700 italic">No skills analyzed yet</span>
                  )}
                  {resumeData.skills.length > 8 && <span className="text-[10px] text-zinc-600">+{resumeData.skills.length - 8} more</span>}
               </div>
            </div>
          </motion.div>
        </div>

        {/* Right Panel: High-End Preview */}
        <div className="h-full bg-zinc-900/50 rounded-3xl border border-zinc-800/50 overflow-hidden flex flex-col">
          <div className="p-4 border-b border-zinc-800 bg-zinc-900 flex justify-between items-center">
            <h3 className="text-sm font-semibold text-zinc-300 flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              Real-time High-Fidelity Preview
            </h3>
            <span className="text-[10px] text-zinc-500 font-mono uppercase">{selectedTemplate} TEMPLATE • A4</span>
          </div>
          <div className="flex-1 bg-zinc-800/20 flex items-center justify-center p-4">
            <AnimatePresence mode="wait">
              {aiMutation.isPending ? (
                <motion.div 
                  key="loading"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.1 }}
                  className="w-full max-w-md aspect-[1/1.4] bg-zinc-900 rounded-lg flex flex-col items-center justify-center gap-6 p-8 relative overflow-hidden shadow-2xl"
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent pointer-events-none" />
                  <div className="relative">
                    <div className="w-16 h-16 rounded-full border-2 border-zinc-800 border-t-orange-500 animate-spin" />
                    <Brain className="w-6 h-6 text-orange-500 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                  </div>
                  <div className="text-center space-y-2">
                    <h4 className="text-lg font-bold text-zinc-200">Reconfiguring Experience</h4>
                    <p className="text-sm text-zinc-500 leading-relaxed italic">
                      "Synthesizing job requirements with your unique career trajectory using the STAR method..."
                    </p>
                  </div>
                  {/* Fake skeleton loader lines */}
                  <div className="w-full space-y-4 pt-8">
                    <div className="h-2 bg-zinc-800/50 rounded w-3/4 mx-auto" />
                    <div className="h-2 bg-zinc-800/20 rounded w-1/2 mx-auto" />
                    <div className="h-2 bg-zinc-800/30 rounded w-2/3 mx-auto" />
                  </div>
                </motion.div>
              ) : (
                <motion.div 
                  key={`${selectedTemplate}-${resumeData.personalInfo.fullName}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="w-full h-full rounded-xl overflow-hidden shadow-2xl border border-zinc-800/50"
                >
                  {/* PDF Viewer */}
                  <PDFViewer width="100%" height="100%" showToolbar={false} className="bg-zinc-100">
                    <ResumeDocument data={resumeData} template={selectedTemplate} expLevel={expLevel} />
                  </PDFViewer>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      {/* Background Decor */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-orange-500/10 blur-[120px] rounded-full pointer-events-none -z-10" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-rose-600/10 blur-[120px] rounded-full pointer-events-none -z-10" />
    </div>
  );
}

export default function AppWrapper() {
  return (
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  );
}


// src/app/page.tsx
'use client';

import React, { useState } from 'react';
import { 
  FileText, 
  HelpCircle, 
  Layers, 
  Zap, 
  Copy, 
  Check, 
  AlertCircle, 
  RefreshCw,
  Quote,
  Activity,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

interface PainPoint {
  id: string;
  summary: string;
  evidence: string;
  severity: 'high' | 'medium' | 'low';
  confidence: 'high' | 'medium' | 'low';
}

interface KeyQuote {
  id: string;
  quote: string;
  theme: string;
}

interface JTBD {
  id: string;
  statement: string;
}

interface EmotionalSignal {
  id: string;
  emotion: string;
  context: string;
  valence: 'positive' | 'negative' | 'neutral';
}

interface AnalysisData {
  painPoints: PainPoint[];
  keyQuotes: KeyQuote[];
  jobsToBeDone: JTBD[];
  emotionalSignals: EmotionalSignal[];
  followUpQuestions: string[];
}

export default function Home() {
  // Input form state variables
  const [transcript, setTranscript] = useState('');
  const [researchQuestion, setResearchQuestion] = useState('');
  const [productArea, setProductArea] = useState('');

  // Execution flow control state variables
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisData | null>(null);

  // Copy-to-clipboard feedback tracking state variables
  const [copiedSection, setCopiedSection] = useState<string | null>(null);

  const sectionNames: Record<string, string> = {
    pp: "Pain Points",
    quotes: "Key Quotes",
    jtbd: "Jobs-To-Be-Done",
    emotions: "Emotional Signals",
    questions: "Follow-Up Questions",
  };

  const handleCopyText = async (textToCopy: string, sectionId: string) => {
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedSection(sectionId);
      setTimeout(() => setCopiedSection(null), 2000);

      if (typeof pendo !== 'undefined') {
        pendo.track("report_section_copied", {
          section_id: sectionId,
          section_name: sectionNames[sectionId] || sectionId,
          content_length: textToCopy.length,
        });
      }
    } catch (err) {
      console.error('Failed to copy text contents to local clipboard context.', err);
    }
  };

  const executeTranscriptAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transcript.trim() || transcript.trim().length < 100) {
      setStatus('error');
      setErrorMessage('Validation Error: Transcript content text must be at least 100 characters long.');

      if (typeof pendo !== 'undefined') {
        pendo.track("transcript_analysis_failed", {
          error_type: "validation",
          error_msg: "Transcript must be at least 100 characters",
          transcript_length: transcript.trim().length,
          has_research_question: researchQuestion.trim().length > 0,
          has_product_area: productArea.trim().length > 0,
        });
      }

      return;
    }

    setStatus('loading');
    setErrorMessage('');

    if (typeof pendo !== 'undefined') {
      pendo.track("transcript_analysis_submitted", {
        transcript_length: transcript.trim().length,
        has_research_question: researchQuestion.trim().length > 0,
        has_product_area: productArea.trim().length > 0,
        product_area_value: productArea.trim(),
        research_question_length: researchQuestion.trim().length,
      });
    }

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ transcript, researchQuestion, productArea }),
      });

      const jsonPayload = await response.json();

      if (!response.ok || !jsonPayload.success) {
        throw new Error(jsonPayload.error || 'Server processing error occurred processing text inference.');
      }

      setAnalysisResult(jsonPayload.data);
      setStatus('success');

      if (typeof pendo !== 'undefined') {
        pendo.track("transcript_analysis_completed", {
          transcript_length: transcript.trim().length,
          pain_points_count: jsonPayload.data.painPoints?.length ?? 0,
          key_quotes_count: jsonPayload.data.keyQuotes?.length ?? 0,
          jtbd_count: jsonPayload.data.jobsToBeDone?.length ?? 0,
          emotional_signals_count: jsonPayload.data.emotionalSignals?.length ?? 0,
          follow_up_questions_count: jsonPayload.data.followUpQuestions?.length ?? 0,
          has_research_question: researchQuestion.trim().length > 0,
          has_product_area: productArea.trim().length > 0,
          product_area_value: productArea.trim(),
        });
      }
    } catch (error: any) {
      const msg = error.message || 'An unexpected failure disrupted connection parameters.';
      setStatus('error');
      setErrorMessage(msg);

      if (typeof pendo !== 'undefined') {
        pendo.track("transcript_analysis_failed", {
          error_type: "api",
          error_msg: msg.substring(0, 200),
          transcript_length: transcript.trim().length,
          has_research_question: researchQuestion.trim().length > 0,
          has_product_area: productArea.trim().length > 0,
        });
      }
    }
  };

  const resetFormState = () => {
    setTranscript('');
    setResearchQuestion('');
    setProductArea('');
    setAnalysisResult(null);
    setStatus('idle');
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 selection:bg-indigo-100 antialiased">
      {/* Structural Header Grid Anchor */}
      <header className="border-b border-slate-200 bg-white sticky top-0 z-50 transition-shadow">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-sm shadow-indigo-200">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 tracking-tight">Novus Insight Analyzer</span>
              <span className="ml-2 px-2 py-0.5 text-xs font-semibold bg-indigo-50 text-indigo-700 rounded-full border border-indigo-100">MVP</span>
            </div>
          </div>
          <div className="text-xs text-slate-400 font-medium">World Product Day 2026 Submission</div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        
        {/* Status Window: Idle Form view configuration */}
        {status === 'idle' && (
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight sm:text-3xl">Analyze User Interviews Instantly</h1>
              <p className="mt-2 text-slate-500 text-sm sm:text-base leading-relaxed">
                Drop in raw conversation transcripts from user discovery sessions. Our engine extracts clean qualitative pain points, jobs metrics, and critical text quotes within moments.
              </p>
            </div>

            <form onSubmit={executeTranscriptAnalysis} className="space-y-6">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center">
                  <FileText className="h-4 w-4 mr-2 text-slate-400" />
                  Interview Transcript Text <span className="text-rose-500 ml-0.5">*</span>
                </label>
                <textarea
                  required
                  rows={10}
                  value={transcript}
                  onChange={(e) => setTranscript(e.target.value)}
                  placeholder="Paste verbatim conversational interview contents here (Minimum 100 characters required to initiate generation context data structure chains)..."
                  className="w-full rounded-xl border border-slate-200 p-4 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-inner transition-all placeholder:text-slate-400"
                />
                <div className="mt-1.5 flex justify-between text-xs text-slate-400 font-medium px-1">
                  <span>Minimum characters: 100</span>
                  <span>Character counter: {transcript.length.toLocaleString()}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center">
                    <HelpCircle className="h-4 w-4 mr-2 text-slate-400" />
                    Research Question <span className="text-slate-400 font-normal text-xs ml-1">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={researchQuestion}
                    onChange={(e) => setResearchQuestion(e.target.value)}
                    placeholder="e.g., Core onboarding bottlenecks?"
                    className="w-full rounded-xl border border-slate-200 h-11 px-4 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center">
                    <Layers className="h-4 w-4 mr-2 text-slate-400" />
                    Product Area <span className="text-slate-400 font-normal text-xs ml-1">(Optional)</span>
                  </label>
                  <input
                    type="text"
                    value={productArea}
                    onChange={(e) => setProductArea(e.target.value)}
                    placeholder="e.g., Activation Funnel"
                    className="w-full rounded-xl border border-slate-200 h-11 px-4 text-sm bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all placeholder:text-slate-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold h-12 rounded-xl shadow-sm hover:shadow flex items-center justify-center space-x-2 transition-all group"
              >
                <Zap className="h-4 w-4 fill-white group-hover:scale-110 transition-transform" />
                <span>Analyze Transcript</span>
              </button>
            </form>
          </div>
        )}

        {/* Status Window: Loading View Skeletons Layout */}
        {status === 'loading' && (
          <div className="max-w-3xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-8 space-y-6">
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <div className="h-10 w-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
              <div className="text-center">
                <h3 className="text-lg font-bold text-slate-900">Synthesizing Qualitative Metrics</h3>
                <p className="text-slate-400 text-sm mt-1 animate-pulse">Running semantic structuring passes on user transcript maps...</p>
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="h-4 bg-slate-100 rounded-full w-3/4 animate-pulse" />
              <div className="h-4 bg-slate-100 rounded-full w-5/6 animate-pulse" />
              <div className="h-4 bg-slate-100 rounded-full w-2/3 animate-pulse" />
            </div>
          </div>
        )}

        {/* Status Window: Error Resolution Panel Display */}
        {status === 'error' && (
          <div className="max-w-xl mx-auto bg-white border border-slate-200 rounded-2xl shadow-sm p-6 text-center">
            <div className="bg-rose-50 text-rose-600 p-3 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Analysis Process Disrupted</h3>
            <p className="text-slate-500 text-sm mt-2 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-100 font-mono text-left break-words">
              {errorMessage}
            </p>
            <button
              onClick={() => setStatus('idle')}
              className="mt-6 bg-slate-900 hover:bg-slate-800 text-white font-semibold px-5 h-10 rounded-xl inline-flex items-center space-x-2 text-sm transition-all"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Return and Try Again</span>
            </button>
          </div>
        )}

        {/* Status Window: Successful Context Metric Insight Panel Visual Architecture */}
        {status === 'success' && analysisResult && (
          <div className="space-y-8 animate-in fade-in duration-300">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-slate-200 gap-4">
              <div>
                <h1 className="text-2xl font-bold text-slate-900 tracking-tight sm:text-3xl">Structured Synthesis Report</h1>
                <p className="text-slate-500 text-sm mt-1">
                  {productArea ? `Scope Context: ${productArea}` : 'General Discovery Framework'} 
                  {researchQuestion ? ` • Question Target: ${researchQuestion}` : ''}
                </p>
              </div>
              <button
                onClick={resetFormState}
                className="bg-white hover:bg-slate-50 text-slate-700 font-semibold border border-slate-200 px-4 h-10 rounded-xl flex items-center space-x-2 text-sm shadow-sm transition-all"
              >
                <RefreshCw className="h-4 w-4" />
                <span>Analyze Another Transcript</span>
              </button>
            </div>

            {/* Main Content Grid Sections */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Left Double Columns: Core Qualitative Metric Blocks */}
              <div className="lg:col-span-2 space-y-8">
                
                {/* Section A: Extracted User Pain Points */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 flex items-center text-base">
                      <AlertTriangle className="h-5 w-5 mr-2.5 text-amber-500" />
                      Identified Pain Points
                    </h3>
                    <button
                      onClick={() => handleCopyText(JSON.stringify(analysisResult.painPoints, null, 2), 'pp')}
                      className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
                      title="Copy Section JSON"
                    >
                      {copiedSection === 'pp' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="p-6 divide-y divide-slate-100">
                    {analysisResult.painPoints.map((pp, idx) => (
                      <div key={pp.id || idx} className={`${idx !== 0 ? 'pt-5 mt-5' : ''} space-y-3`}>
                        <div className="flex items-start justify-between gap-4">
                          <h4 className="font-bold text-slate-900 text-sm leading-snug">{pp.summary}</h4>
                          <div className="flex space-x-1.5 shrink-0">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border uppercase tracking-wider ${
                              pp.severity === 'high' ? 'bg-rose-50 text-rose-700 border-rose-100' :
                              pp.severity === 'medium' ? 'bg-amber-50 text-amber-700 border-amber-100' :
                              'bg-slate-50 text-slate-600 border-slate-200'
                            }`}>
                              {pp.severity} Severity
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 italic leading-normal pl-4 border-l-2 border-l-slate-300">
                          "{pp.evidence}"
                        </p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Section B: Verbatim Key Quote Extractions */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 flex items-center text-base">
                      <Quote className="h-5 w-5 mr-2.5 text-indigo-500" />
                      Key Verbatim Quotes
                    </h3>
                    <button
                      onClick={() => handleCopyText(JSON.stringify(analysisResult.keyQuotes, null, 2), 'quotes')}
                      className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
                    >
                      {copiedSection === 'quotes' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {analysisResult.keyQuotes.map((q, idx) => (
                      <div key={q.id || idx} className="bg-slate-50 border border-slate-100 rounded-xl p-4 flex flex-col justify-between space-y-3">
                        <p className="text-xs text-slate-600 font-medium italic leading-relaxed">"{q.quote}"</p>
                        <span className="inline-block bg-white border border-slate-200 rounded-md px-2 py-0.5 text-[10px] font-bold text-slate-500 self-start uppercase tracking-wider">
                          {q.theme}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {/* Right Column Frame: Metric Taxonomy Data Blocks */}
              <div className="space-y-8">
                
                {/* Section C: Jobs To Be Done framework mappings */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 flex items-center text-sm">
                      <CheckCircle2 className="h-4.5 w-4.5 mr-2 text-emerald-500" />
                      Jobs-To-Be-Done Mappings
                    </h3>
                    <button
                      onClick={() => handleCopyText(analysisResult.jobsToBeDone.map(j => j.statement).join('\n'), 'jtbd')}
                      className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
                    >
                      {copiedSection === 'jtbd' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="p-5 space-y-4">
                    {analysisResult.jobsToBeDone.map((j, idx) => (
                      <div key={j.id || idx} className="text-xs bg-slate-50 border border-slate-100 p-3.5 rounded-xl leading-relaxed text-slate-700">
                        {j.statement}
                      </div>
                    ))}
                  </div>
                </section>

                {/* Section D: Emotional Signal Analysis Mapping */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 flex items-center text-sm">
                      <Activity className="h-4.5 w-4.5 mr-2 text-violet-500" />
                      Emotional Signals
                    </h3>
                    <button
                      onClick={() => handleCopyText(JSON.stringify(analysisResult.emotionalSignals, null, 2), 'emotions')}
                      className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
                    >
                      {copiedSection === 'emotions' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="p-5 space-y-3">
                    {analysisResult.emotionalSignals.map((em, idx) => (
                      <div key={em.id || idx} className="border border-slate-100 rounded-xl p-3 bg-slate-50 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900 text-xs capitalize">{em.emotion}</span>
                          <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded-full uppercase tracking-wider ${
                            em.valence === 'positive' ? 'bg-emerald-50 text-emerald-700' :
                            em.valence === 'negative' ? 'bg-rose-50 text-rose-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            {em.valence}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 leading-normal">{em.context}</p>
                      </div>
                    ))}
                  </div>
                </section>

                {/* Section E: Suggested Next-Step Discovery Questions */}
                <section className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                    <h3 className="font-bold text-slate-900 flex items-center text-sm">
                      <HelpCircle className="h-4.5 w-4.5 mr-2 text-sky-500" />
                      Suggested Follow-Ups
                    </h3>
                    <button
                      onClick={() => handleCopyText(analysisResult.followUpQuestions.join('\n'), 'questions')}
                      className="text-slate-400 hover:text-slate-600 transition-colors p-1.5 rounded-lg hover:bg-slate-100"
                    >
                      {copiedSection === 'questions' ? <Check className="h-4 w-4 text-emerald-600" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="p-5">
                    <ul className="space-y-3 list-none pl-0">
                      {analysisResult.followUpQuestions.map((q, idx) => (
                        <li key={idx} className="text-xs text-slate-600 flex items-start">
                          <span className="text-indigo-500 font-bold mr-2 select-none">{idx + 1}.</span>
                          <span className="leading-relaxed">{q}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </section>

              </div>
            </div>
          </div>
        )}

      </div>
    </main>
  );
}
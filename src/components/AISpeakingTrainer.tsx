/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Mic, Bot, Sparkles, Send, RefreshCw, Volume2, HelpCircle, Star, ThumbsUp, AlertCircle, Check } from "lucide-react";
import { Chunk, SavedFeedback } from "../types";

interface AISpeakingTrainerProps {
  allChunks: Chunk[];
  onAddScore: (points: number, feedback: SavedFeedback) => void;
  isPro: boolean;
  onUpgradeSimulate: () => void;
}

const CONTEXT_SCENARIOS = [
  { label: "Casual Everyday Chat", desc: "Asking friends or family in informal conversations." },
  { label: "Corporate Business Meeting", desc: "Professional project synchronization or negotiations." },
  { label: "Travel & Hospitality", desc: "Expressing needs in public spaces or hotels." },
  { label: "Polite Request / Favor", desc: "Getting assistance gently from people around you." }
];

export default function AISpeakingTrainer({
  allChunks,
  onAddScore,
  isPro,
  onUpgradeSimulate,
}: AISpeakingTrainerProps) {
  const [selectedChunkId, setSelectedChunkId] = useState("");
  const [scenario, setScenario] = useState("Casual Everyday Chat");
  const [customScenario, setCustomScenario] = useState("");
  const [userSentence, setUserSentence] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorHeader, setErrorHeader] = useState("");
  const [result, setResult] = useState<SavedFeedback | null>(null);
  
  // Voice recognition states
  const [isRecording, setIsRecording] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  // Default select first chunk
  useEffect(() => {
    if (allChunks.length > 0 && !selectedChunkId) {
      setSelectedChunkId(allChunks[0].id);
    }
  }, [allChunks, selectedChunkId]);

  // Setup speech recognition
  useEffect(() => {
    const SpeechObj = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechObj) {
      const rec = new SpeechObj();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setIsRecording(true);
        setErrorHeader("");
      };

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        setUserSentence((prev) => (prev ? prev + " " + transcript : transcript));
      };

      rec.onerror = (err: any) => {
        console.warn("Speech API Error:", err);
        setErrorHeader("Microphone audio wasn't captured clearly. Please try typing instead!");
        setIsRecording(false);
      };

      rec.onend = () => {
        setIsRecording(false);
      };

      setRecognition(rec);
    }
  }, []);

  const selectedChunk = allChunks.find((c) => c.id === selectedChunkId);

  const startVoiceDictation = () => {
    if (!recognition) {
      setErrorHeader("Browser Voice Dictation is not available in iframe preview. Please enter your text manually!");
      return;
    }
    try {
      if (isRecording) {
        recognition.stop();
      } else {
        recognition.start();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleEvaluate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChunk || !userSentence.trim()) return;

    setLoading(true);
    setErrorHeader("");
    setResult(null);

    const scenarioText = customScenario.trim() || scenario;

    try {
      const response = await fetch("/api/ai/evaluate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chunk: selectedChunk.phrase,
          userSentence: userSentence,
          scenarioDescription: scenarioText,
        }),
      });

      if (!response.ok) {
        throw new Error("Server responded with error status");
      }

      const evalData = await response.json();
      
      const newFeedback: SavedFeedback = {
        date: Date.now(),
        chunkId: selectedChunk.id,
        phrase: selectedChunk.phrase,
        userSentence: userSentence,
        score: evalData.score || 70,
        fluencyScore: evalData.fluencyScore || 70,
        naturalnessScore: evalData.naturalnessScore || 70,
        feedback: evalData.feedback || "Good effort!",
        nativeAlternatives: evalData.nativeAlternatives || [`Alternative expression: "I would like to..."`],
      };

      setResult(newFeedback);
      // Give points
      onAddScore(20, newFeedback);
    } catch (err: any) {
      console.error(err);
      setErrorHeader("Could not process speech evaluation. Using fallback scorer.");
    } finally {
      setLoading(false);
    }
  };

  const speakText = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const resetForm = () => {
    setUserSentence("");
    setResult(null);
    setErrorHeader("");
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8" id="ai-speaking-trainer-view">
      
      {/* Header introduction */}
      <div className="mb-6">
        <h2 className="text-2xl font-black text-zinc-900 tracking-tight flex items-center gap-1.5">
          <Bot className="text-indigo-650" size={24} />
          <span>Active Listening & AI Speaking Trainer</span>
        </h2>
        <p className="text-zinc-500 text-sm mt-1">
          Formulate complete answers. The AI evaluates grammatical accuracy, native flow, and recommends natural alternatives in real-time.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8" id="trainer-layout">
        
        {/* Right Input controls */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm space-y-4">
            
            {/* Step 1: Pick Phrase */}
            <div>
              <label className="block text-xs font-bold text-zinc-550 uppercase tracking-wider mb-2">
                1. Target Chunk to Practice:
              </label>
              <select
                id="trainer-chunk-selector"
                value={selectedChunkId}
                onChange={(e) => setSelectedChunkId(e.target.value)}
                className="w-full bg-zinc-50 rounded-xl px-3.5 py-3 text-sm text-zinc-800 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-indigo-150 transition cursor-pointer"
              >
                {allChunks.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.phrase}
                  </option>
                ))}
              </select>
              {selectedChunk && (
                <div className="mt-2 text-xs bg-indigo-50/50 text-indigo-800 px-3 py-2 rounded-lg border border-indigo-100 italic">
                  📝 "{selectedChunk.meaning}"
                </div>
              )}
            </div>

            {/* Step 2: Select Scenario contexts */}
            <div>
              <label className="block text-xs font-bold text-zinc-550 uppercase tracking-wider mb-2">
                2. Practice Scenario context:
              </label>
              <div className="grid grid-cols-1 gap-2">
                {CONTEXT_SCENARIOS.map((sc, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setScenario(sc.label);
                      setCustomScenario("");
                    }}
                    className={`p-2.5 rounded-xl text-left border text-xs transition cursor-pointer ${
                      scenario === sc.label && !customScenario
                        ? "bg-indigo-50 border-indigo-200 text-indigo-800 font-semibold"
                        : "bg-white border-zinc-200 hover:bg-zinc-50 text-zinc-700"
                    }`}
                  >
                    <p className="font-semibold text-zinc-900">{sc.label}</p>
                    <span className="text-[10px] text-zinc-500 block mt-0.5">{sc.desc}</span>
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <input
                  type="text"
                  placeholder="Or write custom scenario (e.g. at Heathrow airport airport)..."
                  value={customScenario}
                  onChange={(e) => {
                    setCustomScenario(e.target.value);
                    setScenario("");
                  }}
                  className="w-full bg-zinc-50 rounded-lg px-3 py-2 text-xs text-zinc-800 border border-zinc-200 focus:outline-none focus:ring-1 focus:ring-indigo-150"
                />
              </div>
            </div>

          </div>
        </div>

        {/* Left Interactive Practice panel */}
        <div className="lg:col-span-3 space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between min-h-[380px]">
            
            {/* Status indicators */}
            <div className="flex justify-between items-center text-xs text-zinc-400">
              <span className="flex items-center gap-1.5 font-bold uppercase tracking-widest text-[10px] text-indigo-700">
                <Sparkles size={11} className="animate-spin" /> Live sandbox
              </span>
              <span>Draft mode</span>
            </div>

            {errorHeader && (
              <div className="mt-4 p-3 bg-rose-50 border border-rose-100 rounded-xl text-rose-700 text-xs flex items-center gap-1.5">
                <AlertCircle size={15} className="shrink-0" />
                <span>{errorHeader}</span>
              </div>
            )}

            {/* Speaking formulation block */}
            <form onSubmit={handleEvaluate} className="flex-1 my-6 flex flex-col justify-center">
              <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">
                Type your practice sentence using "{selectedChunk?.phrase || 'selected chunk'}":
              </label>
              
              <div className="relative">
                <textarea
                  id="speaking-trainer-sentence-textarea"
                  rows={4}
                  value={userSentence}
                  onChange={(e) => setUserSentence(e.target.value)}
                  placeholder="Make a cohesive sentence. Feel free to explain anything about it..."
                  className="w-full bg-zinc-50 rounded-xl p-4 text-sm text-zinc-850 border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-150 transition resize-none leading-relaxed"
                />
                
                {/* Micro dictation tool */}
                <button
                  type="button"
                  onClick={startVoiceDictation}
                  className={`absolute bottom-3 right-3 p-2.5 rounded-xl cursor-pointer shadow border transition ${
                    isRecording 
                      ? "bg-rose-100 text-rose-700 border-rose-200 animate-pulse" 
                      : "bg-white hover:bg-zinc-50 text-zinc-650 border-zinc-200"
                  }`}
                  title="Dictate sentence (Optional)"
                >
                  <Mic size={16} />
                </button>
              </div>

              {isRecording && (
                <div className="text-[10px] text-rose-500 font-bold uppercase tracking-wider text-left mt-2 flex items-center gap-1">
                  <span className="h-2 w-2 rounded-full bg-rose-500 animate-ping" />
                  <span>Microphone Active. Speak clearly now...</span>
                </div>
              )}

              {/* Loader feedback state */}
              {loading && (
                <div className="mt-4 p-5 bg-zinc-50 border border-zinc-250 rounded-xl text-center flex flex-col justify-center items-center" id="trainer-loader">
                  <RefreshCw className="animate-spin text-indigo-600 mb-2" size={24} />
                  <p className="text-sm font-bold text-zinc-800">Grader is analyzing your phrasing...</p>
                  <p className="text-xs text-zinc-500 mt-1">Measuring fluency, structure, and finding native refinements.</p>
                </div>
              )}

              {/* CTA trigger */}
              {!loading && (
                <div className="mt-4 flex gap-2">
                  <button
                    type="submit"
                    disabled={!userSentence.trim()}
                    id="submit-evaluate-phrase-btn"
                    className="flex-1 bg-indigo-600 font-semibold text-white px-5 py-3 rounded-xl text-sm transition hover:bg-indigo-700 shadow flex items-center justify-center gap-1.5 disabled:bg-zinc-100 disabled:text-zinc-400 disabled:shadow-none cursor-pointer"
                  >
                    <span>Check Fluency With Gemini</span>
                    <Send size={14} />
                  </button>

                  {userSentence.length > 0 && (
                    <button
                      type="button"
                      onClick={resetForm}
                      className="bg-zinc-100 hover:bg-zinc-200 text-zinc-700 font-bold p-3 rounded-xl transition cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              )}
            </form>

            <div className="text-[11px] text-zinc-500 flex items-center gap-1 mt-2 p-2 bg-zinc-50 rounded-lg">
              <HelpCircle size={12} />
              <span>Example target formulation: "I was wondering if you could help me prepare the files."</span>
            </div>

          </div>
        </div>

      </div>

      {/* RESULTS DISPLAY PANEL */}
      {result && (
        <div className="mt-8 bg-zinc-900 text-white p-6 sm:p-8 rounded-3xl border border-zinc-700/60 shadow-2xl relative overflow-hidden animation-slide-up" id="evaluation-result-panel">
          
          {/* Subtle cosmic background flair */}
          <div className="absolute top-0 right-0 h-40 w-45 bg-indigo-600 rounded-full blur-3xl opacity-20 -mr-6 pointer-events-none" />

          <div className="flex flex-col md:flex-row justify-between gap-6 relative z-10">
            
            {/* Left side scores and gauges */}
            <div className="space-y-4">
              <div>
                <span className="bg-indigo-500/20 text-indigo-300 font-bold text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-md border border-indigo-500/30">
                  Gemini Evaluation feedback
                </span>
                <h3 className="text-lg font-black mt-2">Personalized Accent & Expression Score</h3>
                <p className="text-zinc-400 text-xs">Based on native speaking and phrasing guidelines.</p>
              </div>

              {/* Big Circular Score */}
              <div className="flex items-center gap-6">
                <div className="relative h-24 w-24 rounded-full border-4 border-indigo-600 bg-zinc-950 flex flex-col items-center justify-center">
                  <span className="text-3xl font-extrabold text-white">{result.score}</span>
                  <span className="text-[9px] text-indigo-300 font-bold uppercase tracking-wider">Score</span>
                </div>

                <div className="space-y-3 flex-1 min-w-[200px]">
                  {/* Fluency Slider Progress */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-zinc-400">Fluency Flow:</span>
                      <span className="text-white">{result.fluencyScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800">
                      <div className="h-full bg-indigo-500 rounded-full" style={{ width: `${result.fluencyScore}%` }} />
                    </div>
                  </div>

                  {/* Natural Expression Slider Progress */}
                  <div>
                    <div className="flex justify-between text-xs font-semibold mb-1">
                      <span className="text-zinc-400">Natural Expression:</span>
                      <span className="text-white">{result.naturalnessScore}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-zinc-800">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: `${result.naturalnessScore}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Encourging coach remarks */}
              <div className="border-t border-zinc-800 pt-4 text-sm text-zinc-350 leading-relaxed text-left">
                <div className="prose prose-invert text-xs">
                  <p className="whitespace-pre-wrap">{result.feedback}</p>
                </div>
              </div>
            </div>

            {/* Right side Native Alternative cards */}
            <div className="w-full md:w-80 space-y-4 shrink-0">
              <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
                <h4 className="text-[11px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                  <ThumbsUp size={11} />
                  <span>Natives would phrase it like:</span>
                </h4>
                
                <div className="space-y-2">
                  {result.nativeAlternatives.map((alt, aiIdx) => (
                    <div
                      key={aiIdx}
                      onClick={() => speakText(alt)} 
                      className="p-3 bg-zinc-900 border border-zinc-800 hover:border-indigo-600/50 rounded-xl text-xs text-zinc-300 flex items-start gap-1 p-2.5 transition cursor-pointer group"
                      title="Click to hear speech pronunciation"
                    >
                      <Volume2 size={13} className="text-zinc-500 group-hover:text-white shrink-0 mt-0.5" />
                      <p className="font-serif italic leading-relaxed">"{alt}"</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-3.5 bg-indigo-950/40 border border-indigo-900 rounded-2xl text-[10px] text-indigo-200 leading-snug">
                🏆 **Speech Points Awarded**: Added **+20 LingoPoints** and unlocked reviews queue metrics successfully inside your active storage!
              </div>
            </div>

          </div>

        </div>
      )}

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Brain, ArrowRight, RotateCcw, Check, Sparkles, Volume2, HelpCircle, Eye } from "lucide-react";
import { Chunk, MasteryState } from "../types";

interface FlashcardsProps {
  dueItems: Chunk[];
  masteryMap: Record<string, MasteryState>;
  onGradeItem: (chunkId: string, rating: "again" | "hard" | "good" | "easy", practiceText: string) => void;
  onExploreMore: () => void;
  isPro: boolean;
  onUpgradeSimulate: () => void;
}

export default function Flashcards({
  dueItems,
  masteryMap,
  onGradeItem,
  onExploreMore,
  isPro,
  onUpgradeSimulate,
}: FlashcardsProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [practiceText, setPracticeText] = useState("");
  const [speakProgress, setSpeakProgress] = useState(false);

  const activeChunk = dueItems[currentIndex];
  const totalDue = dueItems.length;

  const handleReveal = () => {
    setIsFlipped(true);
  };

  const handleGrade = (rating: "again" | "hard" | "good" | "easy") => {
    if (!activeChunk) return;
    onGradeItem(activeChunk.id, rating, practiceText);
    
    // Animate to next card
    setIsFlipped(false);
    setPracticeText("");
    
    if (currentIndex + 1 >= dueItems.length) {
      setCurrentIndex(0); // circular wrap
    }
  };

  const playSystemTts = (text: string) => {
    if ("speechSynthesis" in window) {
      setSpeakProgress(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.9;
      utterance.onend = () => setSpeakProgress(false);
      utterance.onerror = () => setSpeakProgress(false);
      window.speechSynthesis.speak(utterance);
    } else {
      // simulated success
      setSpeakProgress(true);
      setTimeout(() => setSpeakProgress(false), 800);
    }
  };

  // If no items are due
  if (totalDue === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center" id="empty-flashcards">
        <div className="bg-indigo-50 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 border border-indigo-100">
          <Brain className="text-indigo-600" size={36} />
        </div>
        <h2 className="text-2xl font-bold text-zinc-950">Awesome Work! Zero Due Cards</h2>
        <p className="text-zinc-650 mt-3 text-sm leading-relaxed max-w-sm mx-auto">
          Your memory cards are perfectly scheduled. No active recall repetitions are waiting in your boxes right now.
        </p>

        <div className="mt-8 space-y-3">
          <button
            onClick={onExploreMore}
            id="explore-library-empty-btn"
            className="w-full bg-indigo-600 text-white py-3 px-6 rounded-xl font-semibold shadow hover:bg-indigo-700 transition cursor-pointer flex items-center justify-center gap-1"
          >
            <span>Learn New Chunks From All 300+</span>
            <ArrowRight size={16} />
          </button>
          
          <button
            onClick={onExploreMore}
            className="w-full bg-white text-zinc-700 py-3 px-6 rounded-xl font-semibold border border-zinc-200 hover:bg-zinc-50 transition cursor-pointer text-sm"
          >
            Manage Chunk Subscriptions
          </button>
        </div>
      </div>
    );
  }

  const currentItemMastery = activeChunk ? masteryMap[activeChunk.id] : null;
  const currentBox = currentItemMastery ? currentItemMastery.box : 1;

  return (
    <div className="max-w-2xl mx-auto px-4 py-8" id="flashcard-study-room">
      
      {/* Overview queue tracking bar */}
      <div className="flex justify-between items-center mb-6 text-xs text-zinc-500 font-bold uppercase select-none">
        <span>Spacing Recall Mode</span>
        <span className="bg-zinc-100 px-2.5 py-1 rounded-full text-zinc-700 font-extrabold">
          Card {currentIndex + 1} of {totalDue} Due
        </span>
      </div>

      <div className="relative min-h-[440px] bg-white rounded-2xl border border-zinc-200 shadow-sm p-6 sm:p-8 flex flex-col justify-between overflow-hidden">
        
        {/* Absolute top card properties label */}
        <div className="flex justify-between items-start mb-4">
          <span className="bg-indigo-50 text-indigo-700 border border-indigo-100/60 font-semibold px-2.5 py-1 rounded-md text-xs uppercase tracking-wider">
            {activeChunk.category}
          </span>
          
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-zinc-400 font-bold mr-1">
              Box Level: {currentBox} / 5
            </span>
            <span className={`text-[10px] uppercase px-2 py-0.5 rounded font-bold ${
              activeChunk.difficulty === "Easy" ? "bg-emerald-50 text-emerald-700" :
              activeChunk.difficulty === "Medium" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
            }`}>
              {activeChunk.difficulty}
            </span>
          </div>
        </div>

        {/* Card Body content */}
        <div className="flex-1 my-6 flex flex-col justify-center">
          
          {/* Situation Context context */}
          <div className="text-zinc-500 text-xs font-semibold mb-2 flex items-center gap-1">
            <HelpCircle size={12} />
            <span>Scenario: {activeChunk.exampleContext}</span>
          </div>

          {/* FRONT STAGE: Recalling the target phrase */}
          <div className="space-y-4">
            <h3 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight leading-relaxed">
              {activeChunk.meaning}
            </h3>
            
            {/* Displaying standard text placeholder */}
            <p className="text-zinc-450 text-sm">
              How do you say this naturally? Fill the chunk or plan your sentence in your head.
            </p>
          </div>

          {/* Practice Typing playground */}
          <div className="mt-6">
            <label className="block text-xs font-bold text-zinc-500 uppercase mb-2">
              Practice Writing / Formulating:
            </label>
            <input
              type="text"
              id="flashcard-sentence-input"
              value={practiceText}
              onChange={(e) => setPracticeText(e.target.value)}
              placeholder="e.g. I was wondering if you could..."
              className="w-full bg-zinc-50 rounded-xl px-4 py-3 text-sm text-zinc-800 border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-150 transition"
              disabled={isFlipped}
            />
          </div>

          {/* BACK STAGE: Flipped insights */}
          {isFlipped && (
            <div className="mt-6 p-4 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-3 animation-fade-in" id="card-flipped-backstage">
              <div className="flex justify-between items-center flex-wrap gap-2">
                <span className="text-xs font-extrabold text-indigo-700 uppercase tracking-widest">
                  Target Native Chunk:
                </span>
                <button
                  onClick={() => playSystemTts(activeChunk.phrase)}
                  className={`text-xs text-indigo-700 hover:text-indigo-805 font-bold flex items-center gap-1 cursor-pointer hover:underline p-1 ${
                    speakProgress ? "animate-bounce" : ""
                  }`}
                  id="card-tts-phrase-btn"
                >
                  <Volume2 size={14} />
                  <span>{speakProgress ? "Speaking..." : "Listen Sound"}</span>
                </button>
              </div>

              <div className="text-xl sm:text-2xl font-black text-zinc-900 leading-snug">
                "{activeChunk.phrase}"
              </div>

              <div className="text-xs text-zinc-500 mt-2 font-mono">
                🗣 Phonic: <span className="font-semibold text-zinc-700">{activeChunk.pronunciationHint}</span>
              </div>

              {/* Native Conversational Examples */}
              <div className="mt-3 pt-3 border-t border-indigo-100/40 text-xs space-y-2 text-zinc-700 text-left">
                <p className="font-semibold text-indigo-900 uppercase tracking-wider text-[10px]">Usage Dialogues in action:</p>
                <div>
                  <p className="font-serif italic text-zinc-800 font-medium">💬 A: "{activeChunk.exampleSentence1}"</p>
                  <p className="text-zinc-500 pl-3">↳ B: "{activeChunk.exampleResponse1}"</p>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Footer Actions Panel */}
        <div className="mt-4 pt-4 border-t border-zinc-100 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          <button
            onClick={() => {
              // Wrap backward safely
              const prev = currentIndex - 1 < 0 ? dueItems.length - 1 : currentIndex - 1;
              setCurrentIndex(prev);
              setIsFlipped(false);
              setPracticeText("");
            }}
            className="text-xs text-zinc-400 font-semibold hover:text-zinc-650 flex items-center gap-1 cursor-pointer p-2"
          >
            <RotateCcw size={12} />
            <span>Skip / Back</span>
          </button>

          {/* Double step flip vs grading buttons */}
          {!isFlipped ? (
            <button
              onClick={handleReveal}
              id="reveal-card-btn"
              className="w-full sm:w-auto bg-zinc-900 text-white hover:bg-zinc-800 text-sm font-semibold px-6 py-2.5 rounded-xl shadow cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>Reveal Answer</span>
              <Eye size={15} />
            </button>
          ) : (
            <div className="w-full grid grid-cols-4 gap-2" id="leitner-grading-btn-row">
              <button
                onClick={() => handleGrade("again")}
                className="bg-rose-50 text-rose-700 hover:bg-rose-100/80 p-2.5 rounded-lg text-xs font-bold text-center border border-rose-100/60 transition cursor-pointer"
              >
                Again
                <span className="block text-[8px] font-normal text-rose-500 mt-0.5">Box 1</span>
              </button>
              
              <button
                onClick={() => handleGrade("hard")}
                className="bg-orange-50 text-orange-700 hover:bg-orange-100/80 p-2.5 rounded-lg text-xs font-bold text-center border border-orange-100/60 transition cursor-pointer"
              >
                Hard
                <span className="block text-[8px] font-normal text-orange-500 mt-0.5">Static delay</span>
              </button>

              <button
                onClick={() => handleGrade("good")}
                className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100/80 p-2.5 rounded-lg text-xs font-bold text-center border border-emerald-100/60 transition cursor-pointer"
              >
                Good
                <span className="block text-[8px] font-normal text-emerald-500 mt-0.5">Box +1</span>
              </button>

              <button
                onClick={() => handleGrade("easy")}
                className="bg-indigo-50 text-indigo-700 hover:bg-indigo-100/80 p-2.5 rounded-lg text-xs font-bold text-center border border-indigo-100/60 transition cursor-pointer"
              >
                Easy
                <span className="block text-[8px] font-normal text-indigo-500 mt-0.5">Box +2</span>
              </button>
            </div>
          )}

        </div>

      </div>

      <div className="text-center mt-6 text-xs text-zinc-400">
        📌 Practice daily. Cards graded highly move to longer interval cycles, helping lock them in long-term.
      </div>

    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { generateAllChunks } from "./chunksData";
import { Chunk, ChunkCategory, MasteryState, UserStats, SavedFeedback } from "./types";
import Navbar from "./components/Navbar";
import LandingPage from "./components/LandingPage";
import Dashboard from "./components/Dashboard";
import Flashcards from "./components/Flashcards";
import AISpeakingTrainer from "./components/AISpeakingTrainer";
import ChunkLibrary from "./components/ChunkLibrary";
import { Award, Check, Sparkles, X, ShieldAlert } from "lucide-react";

const SYSTEM_CHUNKS = generateAllChunks();

// Initial seed chunks for newcomers to practice right away
const INITIAL_SEED_IDS = ["ec1", "ec2", "ec3", "wp1", "of2"];

export default function App() {
  const [currentView, setCurrentView] = useState<string>("landing");

  // App core persistent states
  const [allChunks, setAllChunks] = useState<Chunk[]>([]);
  const [masteryMap, setMasteryMap] = useState<Record<string, MasteryState>>({});
  const [savedFeedbacks, setSavedFeedbacks] = useState<SavedFeedback[]>([]);
  const [stats, setStats] = useState<UserStats>({
    streak: 3, // friendly starting streak
    lastActive: new Date().toISOString().split("T")[0],
    points: 120, // matching friendly starting balance
    totalSessions: 4,
    isPro: false,
  });

  // UI state overlays
  const [showUpgradeModal, setShowUpgradeModal] = useState(false);
  const [upgradeSubmitted, setUpgradeSubmitted] = useState(false);

  // Initialize and load storage
  useEffect(() => {
    // 1. Chunks curriculum load
    const storedChunks = localStorage.getItem("speak_natural_chunks");
    if (storedChunks) {
      try {
        setAllChunks(JSON.parse(storedChunks));
      } catch (e) {
        setAllChunks(SYSTEM_CHUNKS);
      }
    } else {
      setAllChunks(SYSTEM_CHUNKS);
      localStorage.setItem("speak_natural_chunks", JSON.stringify(SYSTEM_CHUNKS));
    }

    // 2. Stats load
    const storedStats = localStorage.getItem("speak_natural_stats");
    if (storedStats) {
      try {
        setStats(JSON.parse(storedStats));
      } catch (e) {}
    }

    // 3. Spaced repetition map load
    const storedMastery = localStorage.getItem("speak_natural_mastery");
    if (storedMastery) {
      try {
        setMasteryMap(JSON.parse(storedMastery));
      } catch (e) {}
    } else {
      // Seed default 5 core chunks so they have an immediate Spaced Repetition queue
      const initialMap: Record<string, MasteryState> = {};
      INITIAL_SEED_IDS.forEach((id) => {
        initialMap[id] = {
          chunkId: id,
          box: 1,
          nextReviewDate: Date.now(), // due right now
          masteryProgress: 10,
          history: [],
        };
      });
      setMasteryMap(initialMap);
      localStorage.setItem("speak_natural_mastery", JSON.stringify(initialMap));
    }

    // 4. Saved backups audit feedbacks
    const storedFeedbacks = localStorage.getItem("speak_natural_feedbacks");
    if (storedFeedbacks) {
      try {
        setSavedFeedbacks(JSON.parse(storedFeedbacks));
      } catch (e) {}
    }
  }, []);

  // Save states to localstorage whenever mutated
  const persistStats = (updatedStats: UserStats) => {
    setStats(updatedStats);
    localStorage.setItem("speak_natural_stats", JSON.stringify(updatedStats));
  };

  const persistMastery = (updatedMap: Record<string, MasteryState>) => {
    setMasteryMap(updatedMap);
    localStorage.setItem("speak_natural_mastery", JSON.stringify(updatedMap));
  };

  const persistFeedbacks = (updatedFeedbacks: SavedFeedback[]) => {
    setSavedFeedbacks(updatedFeedbacks);
    localStorage.setItem("speak_natural_feedbacks", JSON.stringify(updatedFeedbacks));
  };

  const persistChunks = (updatedChunks: Chunk[]) => {
    setAllChunks(updatedChunks);
    localStorage.setItem("speak_natural_chunks", JSON.stringify(updatedChunks));
  };

  // ---------------- STUDY ACTIONS ----------------
  // Calculate due list
  const dueItems = allChunks.filter((c) => {
    const mastery = masteryMap[c.id];
    return mastery && mastery.nextReviewDate <= Date.now();
  });

  const handleGradeItem = (chunkId: string, rating: "again" | "hard" | "good" | "easy", practiceText: string) => {
    const targetMastery = masteryMap[chunkId] || {
      chunkId,
      box: 1,
      nextReviewDate: Date.now(),
      masteryProgress: 10,
      history: [],
    };

    let nextBox = targetMastery.box;
    let delayDays = 1;

    switch (rating) {
      case "again":
        nextBox = 1; // back to box 1
        delayDays = 0.05; // 3 minutes review cycle
        break;
      case "hard":
        delayDays = 1; // 1 day
        break;
      case "good":
        nextBox = Math.min(targetMastery.box + 1, 5);
        delayDays = nextBox === 2 ? 2 : nextBox === 3 ? 4 : nextBox === 4 ? 8 : 15;
        break;
      case "easy":
        nextBox = Math.min(targetMastery.box + 2, 5);
        delayDays = nextBox === 3 ? 4 : nextBox === 4 ? 10 : 30;
        break;
    }

    const nextReviewEpoch = Date.now() + delayDays * 24 * 60 * 60 * 1000;
    
    const updatedMap = {
      ...masteryMap,
      [chunkId]: {
        ...targetMastery,
        box: nextBox,
        nextReviewDate: nextReviewEpoch,
        masteryProgress: Math.round((nextBox / 5) * 100),
        history: [
          ...targetMastery.history,
          {
            date: Date.now(),
            score: rating === "again" ? 30 : rating === "hard" ? 60 : rating === "good" ? 85 : 100,
            userInput: practiceText,
            rating,
          },
        ],
      },
    };

    persistMastery(updatedMap);

    // Give points
    const pointsGained = rating === "easy" ? 15 : rating === "good" ? 10 : 5;
    const today = new Date().toISOString().split("T")[0];
    const streakContinued = stats.lastActive === today ? stats.streak : stats.lastActive === new Date(Date.now() - 864 * 100000).toISOString().split("T")[0] ? stats.streak + 1 : 1;

    persistStats({
      ...stats,
      points: stats.points + pointsGained,
      streak: streakContinued,
      lastActive: today,
    });
  };

  // ---------------- LIBRARY ACTIONS ----------------
  const handleSubscribe = (chunkId: string) => {
    const updatedMap = {
      ...masteryMap,
      [chunkId]: {
        chunkId,
        box: 1,
        nextReviewDate: Date.now(), // due right now
        masteryProgress: 10,
        history: [],
      }
    };
    persistMastery(updatedMap);
  };

  const handleUnsubscribe = (chunkId: string) => {
    const updatedMap = { ...masteryMap };
    delete updatedMap[chunkId];
    persistMastery(updatedMap);
  };

  const handleAddCustomChunk = (newChunk: Omit<Chunk, "id">) => {
    const freshId = `custom_${Date.now()}`;
    const constructed: Chunk = {
      ...newChunk,
      id: freshId,
    };

    const nextChunks = [...allChunks, constructed];
    persistChunks(nextChunks);
    
    // Automatically subscribe custom ones
    const updatedMap = {
      ...masteryMap,
      [freshId]: {
        chunkId: freshId,
        box: 1,
        nextReviewDate: Date.now(),
        masteryProgress: 20,
        history: [],
      }
    };
    persistMastery(updatedMap);
  };

  // ---------------- AI TRAINER SCORE & AUDITS ----------------
  const handleAddTrainerScore = (pointsGained: number, feedback: SavedFeedback) => {
    const updatedFeedbacks = [feedback, ...savedFeedbacks];
    persistFeedbacks(updatedFeedbacks);

    const today = new Date().toISOString().split("T")[0];
    persistStats({
      ...stats,
      points: stats.points + pointsGained + 5, // extra multiplier for AI participation
      lastActive: today,
      totalSessions: stats.totalSessions + 1,
    });
  };

  // ---------------- PRO UPGRADE SIMULATOR ----------------
  const handleSimulatePayment = () => {
    setUpgradeSubmitted(true);
    setTimeout(() => {
      persistStats({
        ...stats,
        isPro: true,
        points: stats.points + 100, // 100 XP sign-up gift
      });
      setShowUpgradeModal(false);
      setUpgradeSubmitted(false);
    }, 1500);
  };

  // ---------------- GENERAL UTILS ----------------
  const handleResetProgress = () => {
    if (confirm("Are you sure you want to reset all streak records, Leitner boxes, and custom chunks from your local storage?")) {
      localStorage.clear();
      
      const defaultStats = {
        streak: 1,
        lastActive: new Date().toISOString().split("T")[0],
        points: 0,
        totalSessions: 1,
        isPro: false,
      };
      
      const seedMap: Record<string, MasteryState> = {};
      INITIAL_SEED_IDS.forEach((id) => {
        seedMap[id] = {
          chunkId: id,
          box: 1,
          nextReviewDate: Date.now(),
          masteryProgress: 10,
          history: [],
        };
      });

      setAllChunks(SYSTEM_CHUNKS);
      setStats(defaultStats);
      setMasteryMap(seedMap);
      setSavedFeedbacks([]);
      
      localStorage.setItem("speak_natural_chunks", JSON.stringify(SYSTEM_CHUNKS));
      localStorage.setItem("speak_natural_stats", JSON.stringify(defaultStats));
      localStorage.setItem("speak_natural_mastery", JSON.stringify(seedMap));
      localStorage.setItem("speak_natural_feedbacks", JSON.stringify([]));

      setCurrentView("dashboard");
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFDFD] text-zinc-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 flex flex-col justify-between">
      
      {/* NAVBAR HEADER */}
      <Navbar
        currentView={currentView}
        onNavigate={setCurrentView}
        streak={stats.streak}
        isPro={stats.isPro}
        onUpgradeSimulate={() => setShowUpgradeModal(true)}
      />

      {/* CORE VIEW ROUTER */}
      <div className="flex-1">
        {currentView === "landing" && (
          <LandingPage
            onStartApp={setCurrentView}
            isPro={stats.isPro}
            onUpgradeSimulate={() => setShowUpgradeModal(true)}
          />
        )}

        {currentView === "dashboard" && (
          <Dashboard
            stats={stats}
            allChunks={allChunks}
            masteryList={Object.values(masteryMap)}
            savedFeedbacks={savedFeedbacks}
            onStartStudy={() => setCurrentView("study")}
            onStartTrainer={() => setCurrentView("trainer")}
            onResetProgress={handleResetProgress}
          />
        )}

        {currentView === "study" && (
          <Flashcards
            dueItems={dueItems}
            masteryMap={masteryMap}
            onGradeItem={handleGradeItem}
            onExploreMore={() => setCurrentView("library")}
            isPro={stats.isPro}
            onUpgradeSimulate={() => setShowUpgradeModal(true)}
          />
        )}

        {currentView === "trainer" && (
          <AISpeakingTrainer
            allChunks={allChunks}
            onAddScore={handleAddTrainerScore}
            isPro={stats.isPro}
            onUpgradeSimulate={() => setShowUpgradeModal(true)}
          />
        )}

        {currentView === "library" && (
          <ChunkLibrary
            allChunks={allChunks}
            masteryMap={masteryMap}
            onSubscribe={handleSubscribe}
            onUnsubscribe={handleUnsubscribe}
            onAddCustomChunk={handleAddCustomChunk}
            isPro={stats.isPro}
            onUpgradeSimulate={() => setShowUpgradeModal(true)}
          />
        )}
      </div>

      {/* SYSTEM CONFIRMATION DISCRETE FOOTER */}
      <footer className="py-8 bg-zinc-950 text-zinc-500 border-t border-zinc-900 border-dashed text-xs text-center" id="main-footer">
        <div className="max-w-7xl mx-auto px-4 space-y-2">
          <p>© 2026 SpeakNatural English Acquisition. Crafted with smart Leitner reinforcement models and Gemini AI.</p>
          <p className="text-zinc-650">No unrequested telemetry tracking is active. Your statistics persist securely in high-performance local memory.</p>
        </div>
      </footer>

      {/* PRO MEMBERSHIP SIMULATOR DIALOG OVERLAY */}
      {showUpgradeModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 backdrop-blur-xs select-none" id="upgrade-pro-dialog">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full relative border border-zinc-200 shadow-2xl space-y-6 animate-scale-up">
            
            <button
              onClick={() => setShowUpgradeModal(false)}
              className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-600 focus:outline-none p-1 bg-zinc-50 rounded-full"
              aria-label="Dismiss"
            >
              <X size={18} />
            </button>

            {/* Header branding */}
            <div className="text-center space-y-2">
              <div className="bg-indigo-50 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto border border-indigo-100">
                <Award className="text-indigo-600" size={24} />
              </div>
              <h3 className="text-xl font-extrabold text-zinc-950">Upgrade to SpeakNatural Pro</h3>
              <p className="text-xs text-zinc-500">Accelerate your fluency journey with advanced tools</p>
            </div>

            {/* Benefits Perks checklist */}
            <div className="space-y-3 pt-2 text-left text-xs text-zinc-700">
              <div className="flex items-start gap-2">
                <Check size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                <span>**Total access to all 300+ sentence chunks** (instead of 50 core limits).</span>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                <span>**Unlimited Gemini AI oral trainer evaluation** with grammar checks.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                <span>**Enhanced micro-phonetic audio cards** and pronunciation tutorials.</span>
              </div>
              <div className="flex items-start gap-2">
                <Check size={14} className="text-indigo-600 shrink-0 mt-0.5" />
                <span className="text-indigo-800 font-semibold">Immediate +100 LingoXP bonus!</span>
              </div>
            </div>

            {/* Simulated Payment actions */}
            <div className="border-t border-zinc-100 pt-4 text-center">
              <p className="text-2xl font-black text-zinc-900">₹299<span className="text-xs font-normal text-zinc-500">/month</span></p>
              <p className="text-[10px] text-zinc-400 mt-1">This is a fully functional simulation of our premium tier. No actual billing takes place.</p>
              
              {upgradeSubmitted ? (
                <div className="mt-4 p-3 bg-zinc-50 rounded-xl font-bold text-xs text-zinc-800 flex items-center justify-center gap-1.5 border">
                  <span className="h-4 w-4 rounded-full border-2 border-indigo-600 border-t-transparent animate-spin" />
                  <span>Processing secure transaction (Simulated)...</span>
                </div>
              ) : (
                <button
                  onClick={handleSimulatePayment}
                  id="checkout-simulate-pro-btn"
                  className="mt-4 w-full bg-indigo-600 text-white font-extrabold py-3 rounded-xl hover:bg-indigo-700 transition shadow-lg cursor-pointer flex items-center justify-center gap-1"
                >
                  <Sparkles size={14} />
                  <span>Submit Payment & Upgrade</span>
                </button>
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}

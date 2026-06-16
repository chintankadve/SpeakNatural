/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Award, Flame, Zap, ArrowRight, BookOpen, Star, RefreshCw, Layers } from "lucide-react";
import { UserStats, SavedFeedback, Chunk } from "../types";

interface DashboardProps {
  stats: UserStats;
  allChunks: Chunk[];
  masteryList: any[];
  savedFeedbacks: SavedFeedback[];
  onStartStudy: () => void;
  onStartTrainer: () => void;
  onResetProgress: () => void;
}

export default function Dashboard({
  stats,
  allChunks,
  masteryList,
  savedFeedbacks,
  onStartStudy,
  onStartTrainer,
  onResetProgress,
}: DashboardProps) {
  
  // Calculate statistics
  const learnedCount = masteryList.length;
  const masteredCount = masteryList.filter((m) => m.box === 5).length;
  const learningCount = learnedCount - masteredCount;

  // Box distribution
  const boxCounts = [0, 0, 0, 0, 0]; // Box 1 to 5
  masteryList.forEach((m) => {
    if (m.box >= 1 && m.box <= 5) {
      boxCounts[m.box - 1]++;
    }
  });

  const dueCount = masteryList.filter((m) => m.nextReviewDate <= Date.now()).length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="dashboard-view">
      
      {/* Header Profile Summary */}
      <div className="md:flex md:items-center md:justify-between mb-8 bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm" id="dashboard-header">
        <div className="flex items-center space-x-4">
          <div className="h-16 w-16 rounded-2xl bg-indigo-100 flex items-center justify-center text-indigo-700 font-extrabold text-2xl border border-indigo-200">
            {stats.streak > 0 ? "🔥" : "🎓"}
          </div>
          <div>
            <h2 className="text-xl font-bold text-zinc-900 flex items-center gap-2">
              <span>Welcome Back, Language Explorer!</span>
              {stats.isPro && (
                <span className="bg-indigo-600 text-white text-[10px] uppercase px-2 py-0.5 rounded-full font-bold">
                  PRO MEMBER
                </span>
              )}
            </h2>
            <p className="text-zinc-500 text-sm mt-0.5">
              Practice 10 minutes daily to build natural fluency muscle memory.
            </p>
          </div>
        </div>

        <div className="mt-4 md:mt-0 flex gap-3 flex-wrap">
          <button
            onClick={onStartStudy}
            id="start-study-dashboard-btn"
            className="flex items-center gap-1.5 bg-indigo-600 font-semibold hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl text-sm transition shadow cursor-pointer"
          >
            <span>Start Practice Queue</span>
            <ArrowRight size={15} />
          </button>
        </div>
      </div>

      {/* Grid of Key Performance metrics stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8" id="metrics-grid">
        
        {/* Streak card */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Practice Streak</span>
            <Flame size={20} className="text-amber-500 fill-amber-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-zinc-900">{stats.streak} Days</h3>
            <p className="text-xs text-green-600 font-medium mt-1">✓ Keep active today!</p>
          </div>
        </div>

        {/* Total Points card */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">LingoPoints</span>
            <Zap size={20} className="text-indigo-600 fill-indigo-200" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-zinc-900">{stats.points} XP</h3>
            <p className="text-xs text-zinc-500 mt-1">earned through speech training</p>
          </div>
        </div>

        {/* Chunks Learned count */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Active Chunks</span>
            <BookOpen size={20} className="text-violet-600" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-zinc-900">{learnedCount} Chunks</h3>
            <p className="text-xs text-zinc-500 mt-1">{allChunks.length - learnedCount} remaining in library</p>
          </div>
        </div>

        {/* Mastered rating */}
        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-bold uppercase tracking-wider">Fully Mastered</span>
            <Star size={20} className="text-yellow-500 fill-yellow-500" />
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-extrabold text-zinc-900">{masteredCount} Chunks</h3>
            <p className="text-xs text-green-600 font-medium mt-1">Reached Leitner Box 5</p>
          </div>
        </div>

      </div>

      <div className="grid lg:grid-cols-3 gap-8 mb-8" id="progress-and-logs-layout">
        
        {/* Leitner Box Spaced Repetition status */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm lg:col-span-2">
          <div className="flex justify-between items-center mb-6">
            <h3 className="font-bold text-lg text-zinc-900 flex items-center gap-1.5">
              <Layers size={18} className="text-indigo-600" />
              <span>Smart Leitner Memory Box Distribution</span>
            </h3>
            <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-lg">
              {dueCount} reviews pending
            </span>
          </div>

          <div className="space-y-4">
            {boxCounts.map((count, index) => {
              const percentages = learnedCount > 0 ? (count / learnedCount) * 100 : 0;
              const boxLabel = [
                "New Chunks (Box 1)",
                "Struggling (Box 2)",
                "Medium Recall (Box 3)",
                "Confident Recall (Box 4)",
                "Fluent Mastery (Box 5)",
              ];
              const colors = [
                "bg-rose-500",
                "bg-orange-500",
                "bg-amber-500",
                "bg-emerald-500",
                "bg-indigo-600",
              ];
              const lightColors = [
                "bg-rose-50",
                "bg-orange-50",
                "bg-amber-50",
                "bg-emerald-50",
                "bg-indigo-50",
              ];

              return (
                <div key={index} className="flex items-center gap-4">
                  <div className="w-36 text-xs font-semibold text-zinc-650 truncate text-left">
                    {boxLabel[index]}
                  </div>
                  <div className="flex-1 h-3 rounded-full bg-zinc-100 overflow-hidden relative">
                    <div
                      className={`h-full ${colors[index]} transition-all duration-550`}
                      style={{ width: `${percentages}%` }}
                    />
                  </div>
                  <div className="w-12 text-zinc-800 text-xs font-bold text-right">
                    {count} <span className="text-zinc-400 font-normal">({Math.round(percentages)}%)</span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-6 bg-zinc-50 border border-zinc-150/80 p-4 rounded-xl text-xs text-zinc-600 leading-relaxed">
            💡 **How Leitner Boxes Work**: Review cards starting in Box 1. Grading a card as **"Good"** or **"Easy"** transfers it to the next higher box, increasing the check delay. Scoring **"Again"** bumps it back to Box 1 immediately. Box 5 cards are stored as long-term fluency muscle.
          </div>
        </div>

        {/* Daily Recommendations Checklist card */}
        <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm">
          <h3 className="font-bold text-lg text-zinc-900 mb-4">Today's Daily Goals</h3>
          
          <div className="space-y-3">
            
            <TaskCheckbox
              label="Review due sentence cards"
              completed={dueCount === 0 && learnedCount > 0}
              subtext={`${dueCount} card reviews waiting`}
              badge={dueCount > 0 ? `${dueCount} due` : "Done"}
              badgeColor={dueCount > 0 ? "bg-amber-50 text-amber-700" : "bg-emerald-50 text-emerald-700"}
              onClick={onStartStudy}
            />

            <TaskCheckbox
              label="Test your phrasing in AI Trainer"
              completed={savedFeedbacks.length > 0}
              subtext="Try speaking 1 sentence fluently today"
              badge={savedFeedbacks.length > 0 ? "1/1 Done" : "0/1 Daily"}
              badgeColor={savedFeedbacks.length > 0 ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50 text-indigo-700"}
              onClick={onStartTrainer}
            />

            <TaskCheckbox
              label="Learn new chunks"
              completed={learnedCount >= 5}
              subtext="Aim for 5 active recalling items"
              badge={`${Math.min(learnedCount, 5)}/5 Chunks`}
              badgeColor={learnedCount >= 5 ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600"}
              onClick={onStartStudy}
            />

          </div>

          <div className="mt-5 border-t border-zinc-100 pt-4 flex justify-between items-center text-xs text-zinc-400">
            <span>Points Earned Today:</span>
            <span className="font-bold text-zinc-800 flex items-center gap-0.5">
              <Zap size={12} className="text-indigo-600 fill-indigo-200" />
              {stats.points} XP
            </span>
          </div>
        </div>

      </div>

      {/* AI Speaking feedback history log */}
      <div className="bg-white p-6 rounded-2xl border border-zinc-200 shadow-sm mb-8" id="feedback-history-list">
        <h3 className="font-bold text-lg text-zinc-900 mb-4 flex items-center justify-between">
          <span>AI Coach Evaluation Archives ({savedFeedbacks.length})</span>
          {savedFeedbacks.length > 0 && (
            <button
              onClick={onResetProgress}
              id="clear-dashboard-stats-btn"
              className="text-xs text-rose-600 font-semibold hover:underline cursor-pointer flex items-center gap-1"
            >
              <RefreshCw size={11} />
              Reset My Stats
            </button>
          )}
        </h3>

        {savedFeedbacks.length === 0 ? (
          <div className="py-8 text-center text-zinc-405 border-2 border-dashed border-zinc-200 rounded-xl" id="no-feedback-placeholder">
            <p className="text-zinc-600 text-sm">No spoken feedback recorded yet.</p>
            <p className="text-zinc-500 text-xs mt-1 max-w-sm mx-auto">
              Jump into the **AI Speaking Trainer** tab, submit your target sentence using any chunk, and see your customized scores stored here!
            </p>
            <button
              onClick={onStartTrainer}
              className="mt-4 inline-flex items-center gap-1 bg-indigo-55 text-indigo-700 border border-indigo-150 py-1.5 px-3.5 rounded-xl text-xs font-semibold hover:bg-indigo-100 transition cursor-pointer"
            >
              <span>Go to AI Speaking Trainer</span>
              <ArrowRight size={12} />
            </button>
          </div>
        ) : (
          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2">
            {savedFeedbacks.slice(0, 8).map((fb, index) => {
              const scoreColor = fb.score >= 85 ? "text-emerald-600 bg-emerald-50" : fb.score >= 70 ? "text-amber-600 bg-amber-50" : "text-rose-600 bg-rose-50";
              const formattedDate = new Date(fb.date).toLocaleDateString(undefined, {
                month: "short",
                day: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              });
              
              return (
                <div
                  key={index}
                  className="p-4 border border-zinc-150 rounded-xl flex flex-col sm:flex-row justify-between gap-4 hover:border-zinc-300 transition bg-zinc-50"
                >
                  <div className="space-y-1.5 max-w-3xl">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-xs text-zinc-500">{formattedDate}</span>
                      <span className="bg-indigo-100/80 text-indigo-805 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase">
                        {fb.phrase}
                      </span>
                    </div>
                    <blockquote className="text-zinc-800 text-sm font-semibold italic pl-3 border-l-2 border-indigo-500">
                      "{fb.userSentence}"
                    </blockquote>
                    <p className="text-xs text-zinc-600 line-clamp-2">
                      {fb.feedback.replace(/[#*`]/g, "")}
                    </p>
                  </div>

                  <div className="flex flex-col items-end shrink-0 select-none">
                    <span className={`w-12 h-12 rounded-xl flex items-center justify-center font-extrabold text-lg border border-indigo-150/50 ${scoreColor}`}>
                      {fb.score}
                    </span>
                    <span className="text-[10px] text-zinc-500 font-bold uppercase mt-1">Fluency: {fb.fluencyScore}</span>
                    <span className="text-[10px] text-zinc-500 font-bold uppercase">Natural: {fb.naturalnessScore}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

    </div>
  );
}

interface TaskCheckboxProps {
  label: string;
  completed: boolean;
  subtext: string;
  badge: string;
  badgeColor: string;
  onClick: () => void;
}

function TaskCheckbox({ label, completed, subtext, badge, badgeColor, onClick }: TaskCheckboxProps) {
  return (
    <div
      onClick={onClick}
      className={`p-3.5 border rounded-xl flex items-center justify-between gap-3 cursor-pointer hover:border-zinc-300 transition ${
        completed ? "bg-zinc-50 border-zinc-150" : "bg-white border-zinc-200"
      }`}
    >
      <div className="flex items-center gap-3">
        <input
          type="checkbox"
          checked={completed}
          readOnly
          className="rounded text-indigo-600 focus:ring-indigo-55 focus:outline-none w-4 h-4 cursor-pointer"
        />
        <div className="text-left">
          <p className={`text-sm font-semibold truncate ${completed ? "text-zinc-400 line-through" : "text-zinc-900"}`}>
            {label}
          </p>
          <span className="text-[10px] text-zinc-500 block mt-0.5">{subtext}</span>
        </div>
      </div>
      
      <span className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md ${badgeColor}`}>
        {badge}
      </span>
    </div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Brain, MessageSquare, Bot, BarChart3, AlertCircle, Quote, Sparkles, Check } from "lucide-react";
import { motion } from "motion/react";

interface LandingPageProps {
  onStartApp: (view: string) => void;
  isPro: boolean;
  onUpgradeSimulate: () => void;
}

export default function LandingPage({ onStartApp, isPro, onUpgradeSimulate }: LandingPageProps) {
  return (
    <main className="min-h-screen bg-[#FAFAFA] text-zinc-900 font-sans" id="landing-main">
      
      {/* HERO SECTION */}
      <section className="px-6 py-20 text-center max-w-4xl mx-auto border-b border-zinc-100" id="hero-section">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <span className="inline-flex items-center gap-1 bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs px-3 py-1 rounded-full font-bold mb-4 uppercase tracking-wider">
            <Sparkles size={12} /> Language Acquisition Framework
          </span>
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight leading-tight" id="hero-title">
            Speak English Naturally — <br />
            <span className="text-indigo-600">Without Translating</span>
          </h1>

          <p className="mt-6 text-lg text-zinc-600 max-w-2xl mx-auto" id="hero-description">
            Learn 300+ real-life sentence chunks with AI-powered practice and smart memory tracking.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row justify-center items-center gap-4">
            <button
              onClick={() => onStartApp("dashboard")}
              id="hero-start-free-btn"
              className="w-full sm:w-auto bg-indigo-600 text-white px-8 py-3.5 rounded-xl font-semibold shadow-lg hover:bg-indigo-700 transition duration-300 transform hover:-translate-y-0.5 cursor-pointer"
            >
              Start Free Practice
            </button>
            <a
              href="#features"
              id="hero-learn-more-link"
              className="w-full sm:w-auto text-center px-8 py-3.5 rounded-xl font-semibold border border-zinc-300 hover:bg-zinc-100 transition duration-300 cursor-pointer"
            >
              Learn More
            </a>
          </div>
        </motion.div>
      </section>

      {/* PROBLEM SECTION */}
      <section className="bg-white py-16 px-6 border-y border-zinc-200" id="problem-section">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-zinc-950 flex items-center justify-center gap-2">
            <AlertCircle className="text-rose-500" />
            Why You’re Still Not Fluent
          </h2>
          <div className="mt-8 grid sm:grid-cols-3 gap-6 text-sm text-zinc-600">
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 hover:border-zinc-200 transition">
              <span className="text-2xl block mb-2">😓</span>
              <p className="font-semibold text-zinc-900 text-base mb-1">In-Head Translation</p>
              <p>You construct sentences word-by-word. This takes milliseconds too long, disrupting normal flow.</p>
            </div>
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 hover:border-zinc-200 transition">
              <span className="text-2xl block mb-2">😶</span>
              <p className="font-semibold text-zinc-900 text-base mb-1">Mid-Sentence Blocks</p>
              <p>You freeze searching for specific vocabulary or exact grammar formulations under stress.</p>
            </div>
            <div className="p-4 bg-zinc-50 rounded-xl border border-zinc-100 hover:border-zinc-200 transition">
              <span className="text-2xl block mb-2">🤖</span>
              <p className="font-semibold text-zinc-900 text-base mb-1">Unnatural Phrasing</p>
              <p>Translating literal idioms directly from your mother tongue sounds rigid or artificial to natives.</p>
            </div>
          </div>
        </div>
      </section>

      {/* SOLUTION SECTION */}
      <section className="py-16 px-6 max-w-4xl mx-auto text-center" id="solution-section">
        <h2 className="text-2xl font-bold text-zinc-900">
          We Train How You Actually Speak
        </h2>
        <p className="mt-4 text-zinc-600 max-w-2xl mx-auto text-base">
          Instead of endless grammar drills, we drill ready-to-use structural chunks used on repeat by proficient native speakers daily. Under normal conditions, fluency is simple recall of these blocks.
        </p>

        {/* Interactive mini-preview */}
        <div className="mt-10 bg-indigo-50 border border-indigo-100/80 rounded-2xl p-6 text-left max-w-lg mx-auto shadow-sm">
          <p className="text-xs uppercase font-extrabold text-indigo-700 tracking-wider mb-2">Active Recall Mini-Example</p>
          <p className="text-sm font-semibold text-zinc-500">Traditional: "I have the wish to know whether..."</p>
          <p className="text-lg font-bold text-indigo-900 mt-1 flex items-center gap-1.5">
            🚀 SpeakNatural Native Chunk: 
          </p>
          <div className="mt-2 bg-white px-3 py-2 rounded-lg border border-indigo-100 font-mono text-zinc-800 text-sm">
            "I was wondering if you could..."
          </div>
          <p className="text-xs text-zinc-500 mt-2">Immediate politeness, flawless flow, zero cognitive friction.</p>
        </div>
      </section>

      {/* FEATURES SECTION */}
      <section id="features" className="py-20 px-6 bg-white border-y border-zinc-200">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight">Features Packed for Fluency</h2>
            <p className="text-zinc-600 mt-2 text-sm">Engineered carefully to help you learn and never forget.</p>
          </div>
          
          <div className="grid sm:grid-cols-2 gap-8">
            <Feature
              title="Smart Memory System"
              desc="Learn faster with active recall spaced repetition (Leitner system) customized for verbal speed."
              icon={<Brain className="text-indigo-600" size={24} />}
              onClick={() => onStartApp("study")}
              buttonText="Launch Flashcards"
            />

            <Feature
              title="Real-Life Examples"
              desc="Explore precise daily contexts, professional meetings, and travel dialogues for each structured sentence block."
              icon={<Quote className="text-indigo-600" size={24} />}
              onClick={() => onStartApp("library")}
              buttonText="Browse Examples"
            />

            <Feature
              title="AI Speaking Trainer"
              desc="Submit your practice sentences. Our Gemini-powered grader gives direct fluency feedback, naturalness scores, and native alternatives."
              icon={<Bot className="text-indigo-600" size={24} />}
              onClick={() => onStartApp("trainer")}
              buttonText="Start AI Training"
            />

            <Feature
              title="Progress Tracking"
              desc="Never lose momentum. Live streaks tracking, points, mastery ratings, and comprehensive statistics."
              icon={<BarChart3 className="text-indigo-600" size={24} />}
              onClick={() => onStartApp("dashboard")}
              buttonText="View My Dashboard"
            />
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section className="py-20 px-6 max-w-4xl mx-auto text-center" id="pricing-section">
        <h2 className="text-3xl font-extrabold tracking-tight">Simple, Clear Pricing</h2>
        <p className="mt-2 text-zinc-600 text-sm">Start polishing your English today. Pick a level that suits you.</p>

        <div className="mt-10 grid sm:grid-cols-2 gap-6 max-w-2xl mx-auto">

          {/* FREE PLAN */}
          <div className="border border-zinc-200 rounded-2xl p-6 bg-white text-left flex flex-col justify-between">
            <div>
              <span className="text-zinc-500 text-xs font-bold uppercase tracking-wider">Basic Practice</span>
              <h3 className="text-lg font-bold text-zinc-900 mt-1">Free Tier</h3>
              <p className="text-3xl font-extrabold mt-3 text-zinc-900">₹0</p>
              <ul className="mt-5 text-sm text-zinc-600 space-y-3">
                <li className="flex items-center gap-1.5">
                  <Check size={14} className="text-green-500 shrink-0" />
                  <span>50 core standard sentence chunks</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check size={14} className="text-green-500 shrink-0" />
                  <span>Interactive Leitner flashcard review</span>
                </li>
                <li className="flex items-center gap-1.5 text-zinc-400">
                  <span className="shrink-0">❌</span>
                  <span>Unlimited Gemini AI Speaking evaluation</span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => onStartApp("dashboard")}
              className="mt-6 w-full text-center py-2 px-4 rounded-xl font-semibold border border-zinc-200 hover:bg-zinc-50 text-sm transition cursor-pointer"
            >
              Get Started
            </button>
          </div>

          {/* PRO PLAN */}
          <div className="border-2 border-indigo-600 rounded-2xl p-6 bg-white shadow-xl text-left relative flex flex-col justify-between">
            <span className="absolute -top-3.5 right-6 bg-indigo-600 text-white text-[10px] font-extrabold py-1 px-3 rounded-full uppercase tracking-wider">
              Highly Recommended
            </span>
            <div>
              <span className="text-indigo-600 text-xs font-bold uppercase tracking-wider">Supercharged Fluency</span>
              <h3 className="text-lg font-bold text-zinc-900 mt-1">Pro Membership</h3>
              <p className="text-3xl font-extrabold mt-3 text-zinc-900 flex items-baseline gap-1">
                ₹299<span className="text-xs font-normal text-zinc-500">/mo</span>
              </p>
              <ul className="mt-5 text-sm text-zinc-600 space-y-3">
                <li className="flex items-center gap-1.5">
                  <Check size={14} className="text-indigo-600 shrink-0" />
                  <span className="font-semibold text-zinc-800">Unlocks all 300+ advanced chunks</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check size={14} className="text-indigo-600 shrink-0" />
                  <span>Smart priority Leitner scheduling</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check size={14} className="text-indigo-600 shrink-0" />
                  <span className="font-semibold text-indigo-700">Gemini-Powered Speaking Trainer</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Check size={14} className="text-indigo-600 shrink-0" />
                  <span>Detailed scoring & custom suggestions</span>
                </li>
              </ul>
            </div>
            
            {isPro ? (
              <div className="mt-6 w-full bg-green-100 text-green-800 font-bold text-center py-2.5 rounded-xl text-xs flex items-center justify-center gap-1 select-none">
                <Check size={14} /> ACTIVE PRO MEMBERSHIP
              </div>
            ) : (
              <button
                onClick={onUpgradeSimulate}
                className="mt-6 w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-center py-2.5 rounded-xl text-sm transition shadow-md cursor-pointer"
              >
                Upgrade to Pro (Simulate)
              </button>
            )}
          </div>

        </div>
      </section>

      {/* CTA SECTION */}
      <section className="py-20 text-center bg-indigo-600 text-white" id="cta-section">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl font-extrabold">
            Start Speaking Naturally Today
          </h2>
          <p className="mt-4 text-indigo-100 max-w-lg mx-auto text-sm sm:text-base">
            Skip the boring tables of irregular verbs. Practice with structural units right now.
          </p>

          <button
            onClick={() => onStartApp("study")}
            className="mt-6 inline-block bg-white text-indigo-600 px-8 py-3.5 rounded-xl font-bold text-base hover:bg-zinc-100 transition duration-300 shadow cursor-pointer"
          >
            Get Started Free
          </button>
        </div>
      </section>

    </main>
  );
}

interface FeatureProps {
  title: string;
  desc: string;
  icon: React.ReactNode;
  onClick: () => void;
  buttonText: string;
}

function Feature({ title, desc, icon, onClick, buttonText }: FeatureProps) {
  return (
    <div className="p-6 border border-zinc-200 rounded-xl bg-white hover:border-indigo-200 hover:shadow-md transition duration-300 flex flex-col justify-between">
      <div>
        <div className="bg-zinc-50 w-12 h-12 rounded-xl flex items-center justify-center mb-4 border border-zinc-100">{icon}</div>
        <h3 className="font-bold text-lg text-zinc-950">{title}</h3>
        <p className="mt-2 text-sm text-zinc-600 leading-relaxed">{desc}</p>
      </div>
      <button
        onClick={onClick}
        className="mt-5 text-indigo-600 hover:text-indigo-700 font-semibold text-xs flex items-center gap-1 group self-start cursor-pointer hover:underline"
      >
        <span>{buttonText}</span>
        <span className="transition duration-200 group-hover:translate-x-0.5">→</span>
      </button>
    </div>
  );
}

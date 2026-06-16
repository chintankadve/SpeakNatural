/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { 
  Search, Volume2, BookOpen, Layers, Plus, Filter, Check, Star, ArrowRight,
  MessageSquare, Briefcase, Compass, Heart, Users, Sparkles, HelpCircle 
} from "lucide-react";
import { Chunk, ChunkCategory, MasteryState } from "../types";

interface ChunkLibraryProps {
  allChunks: Chunk[];
  masteryMap: Record<string, MasteryState>;
  onSubscribe: (chunkId: string) => void;
  onUnsubscribe: (chunkId: string) => void;
  onAddCustomChunk: (newChunk: Omit<Chunk, "id">) => void;
  isPro: boolean;
  onUpgradeSimulate: () => void;
}

const IDIOMS_PRACTICE_PHRASES = [
  "loop", "tip of my tongue", "swamped", "call it a day", "running short", "eye on", "heads up", "got around to", "point"
];

const isIdiomaticChunk = (chunk: Chunk): boolean => {
  const text = (chunk.phrase + " " + chunk.meaning).toLowerCase();
  return IDIOMS_PRACTICE_PHRASES.some(term => text.includes(term)) || chunk.difficulty === "Hard";
};

const CATEGORY_ITEMS = [
  { id: "all", name: "All Chunks", alias: "All Chunks", desc: "Show entire curriculum catalog", icon: BookOpen, color: "indigo" },
  { id: "casual", name: "Everyday Chat", alias: "Casual", desc: "Daily small talk & friendly chats", icon: MessageSquare, color: "emerald" },
  { id: "business", name: "Workplace", alias: "Business", desc: "Corporate meetings & workspace sync", icon: Briefcase, color: "sky" },
  { id: "travel", name: "Travel & Enquiries", alias: "Travel", desc: "Airport dialogues & directions help", icon: Compass, color: "amber" },
  { id: "opinions", name: "Opinions & Feelings", alias: "Opinions", desc: "Express thoughts & preferments", icon: Heart, color: "rose" },
  { id: "socializing", name: "Socializing", alias: "Socializing", desc: "Dine outs, hangouts & dinner invitation", icon: Users, color: "violet" },
  { id: "idioms", name: "Idioms", alias: "Idioms", desc: "Colorful figurative idioms & slang", icon: Sparkles, color: "yellow" }
];

export default function ChunkLibrary({
  allChunks,
  masteryMap,
  onSubscribe,
  onUnsubscribe,
  onAddCustomChunk,
  isPro,
  onUpgradeSimulate,
}: ChunkLibraryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [difficultyFilter, setDifficultyFilter] = useState<string>("All");
  const [isSubscribedFilter, setIsSubscribedFilter] = useState<string>("All"); // "All" | "Subscribed" | "Available"
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 12;

  // Custom chunk creation form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [customPhrase, setCustomPhrase] = useState("");
  const [customMeaning, setCustomMeaning] = useState("");
  const [customCategory, setCustomCategory] = useState<ChunkCategory>("Everyday Chat");
  const [customPhonetic, setCustomPhonetic] = useState("");
  const [customContext, setCustomContext] = useState("");
  const [customExSentence, setCustomExSentence] = useState("");
  const [customExResponse, setCustomExResponse] = useState("");
  const [customDifficulty, setCustomDifficulty] = useState<"Easy" | "Medium" | "Hard">("Easy");
  const [formSuccess, setFormSuccess] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: allChunks.length,
      casual: allChunks.filter(c => c.category === "Everyday Chat").length,
      business: allChunks.filter(c => c.category === "Workplace").length,
      travel: allChunks.filter(c => c.category === "Travel & Enquiries").length,
      opinions: allChunks.filter(c => c.category === "Opinions & Feelings").length,
      socializing: allChunks.filter(c => c.category === "Socializing").length,
      idioms: allChunks.filter(c => isIdiomaticChunk(c)).length,
    };
    return counts;
  }, [allChunks]);

  const filteredChunks = useMemo(() => {
    return allChunks.filter((chunk) => {
      // Keyword search phrase, meaning or context match
      const mathcesSearch =
        chunk.phrase.toLowerCase().includes(searchTerm.toLowerCase()) ||
        chunk.meaning.toLowerCase().includes(searchTerm.toLowerCase()) ||
        chunk.exampleContext.toLowerCase().includes(searchTerm.toLowerCase());

      // Category match
      let matchesCategory = true;
      if (selectedCategory === "casual") {
        matchesCategory = chunk.category === "Everyday Chat";
      } else if (selectedCategory === "business") {
        matchesCategory = chunk.category === "Workplace";
      } else if (selectedCategory === "travel") {
        matchesCategory = chunk.category === "Travel & Enquiries";
      } else if (selectedCategory === "opinions") {
        matchesCategory = chunk.category === "Opinions & Feelings";
      } else if (selectedCategory === "socializing") {
        matchesCategory = chunk.category === "Socializing";
      } else if (selectedCategory === "idioms") {
        matchesCategory = isIdiomaticChunk(chunk);
      }

      // Difficulty match
      const matchesDifficulty = difficultyFilter === "All" || chunk.difficulty === difficultyFilter;

      // Subscription filters status
      const isSubscribed = !!masteryMap[chunk.id];
      const matchesSubscription =
        isSubscribedFilter === "All" ||
        (isSubscribedFilter === "Subscribed" && isSubscribed) ||
        (isSubscribedFilter === "Available" && !isSubscribed);

      return mathcesSearch && matchesCategory && matchesDifficulty && matchesSubscription;
    });
  }, [allChunks, searchTerm, selectedCategory, difficultyFilter, isSubscribedFilter, masteryMap]);

  // Handle page resets on filter modifications
  const handleCategoryChange = (cat: string) => {
    setSelectedCategory(cat);
    setCurrentPage(1);
  };

  const handleSearchChange = (val: string) => {
    setSearchTerm(val);
    setCurrentPage(1);
  };

  // Paginated chunks
  const paginatedChunks = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredChunks.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredChunks, currentPage]);

  const totalPages = Math.ceil(filteredChunks.length / itemsPerPage);

  const ttsPlaySound = (text: string) => {
    if ("speechSynthesis" in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "en-US";
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customPhrase.trim() || !customMeaning.trim()) return;

    onAddCustomChunk({
      phrase: customPhrase.trim(),
      meaning: customMeaning.trim(),
      pronunciationHint: customPhonetic.trim() || "/pronounced-simply/",
      category: customCategory,
      exampleContext: customContext.trim() || "Daily communications context",
      exampleSentence1: customExSentence.trim() || `I always practice using "${customPhrase.trim()}"`,
      exampleResponse1: customExResponse.trim() || "That sound like an incredibly natural plan!",
      exampleSentence2: `Make sure to remember: ${customPhrase.trim()}`,
      exampleResponse2: "I certainly will.",
      difficulty: customDifficulty,
    });

    setFormSuccess(true);
    setCustomPhrase("");
    setCustomMeaning("");
    setCustomPhonetic("");
    setCustomContext("");
    setCustomExSentence("");
    setCustomExResponse("");
    
    setTimeout(() => {
      setFormSuccess(false);
      setShowAddForm(false);
    }, 2800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8" id="chunk-library-view">
      
      {/* Search Header introduction */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-black text-zinc-905 flex items-center gap-1.5 leading-tight">
            <BookOpen className="text-indigo-600" />
            <span>300+ English Chunk Curriculum ({filteredChunks.length})</span>
          </h2>
          <p className="text-zinc-500 text-sm mt-1">
            Build fluent speech block-by-block. Subscribe chunks into your custom spacing recall boxes.
          </p>
        </div>

        <button
          onClick={() => setShowAddForm(!showAddForm)}
          id="toggle-add-chunk-form-btn"
          className="bg-indigo-65 text-indigo-700 hover:bg-indigo-120 border border-indigo-150 font-bold px-4 py-2.5 rounded-xl text-xs transition flex items-center gap-1 cursor-pointer self-start md:self-center"
        >
          <Plus size={14} />
          <span>Add Custom Phrase</span>
        </button>
      </div>

      {/* CUSTOM CHUNK CREATION MODAL/DRAWER */}
      {showAddForm && (
        <div className="mb-8 p-6 bg-indigo-50/70 border border-indigo-150 rounded-2xl relative select-none animation-fade-in" id="add-custom-chunk-form-pane">
          <h3 className="font-extrabold text-base text-indigo-900 mb-1 flex items-center gap-1">
            <span>✨ Create Your Custom Learning Phrase</span>
          </h3>
          <p className="text-xs text-indigo-700 mb-4">
            Create custom flashcards to track specialized workplace terminology or rare vernacular!
          </p>

          {formSuccess ? (
            <div className="p-4 bg-green-50 border border-green-150 text-green-800 text-xs rounded-xl font-semibold mb-2">
              ✓ Successfully saved and subscribed! The phrase has been injected directly into your leitner Box 1 queue.
            </div>
          ) : (
            <form onSubmit={handleSubmitCustom} className="grid sm:grid-cols-2 gap-4 text-left" id="custom-chunk-form">
              <div>
                <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Key Phrase / Chunk (Required):</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. As an alternative, let's..."
                  value={customPhrase}
                  onChange={(e) => setCustomPhrase(e.target.value)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-805 border border-zinc-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Plain Meaning / Definition (Required):</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Offering a different plan or option softly"
                  value={customMeaning}
                  onChange={(e) => setCustomMeaning(e.target.value)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-805 border border-zinc-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Category:</label>
                <select
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value as ChunkCategory)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-805 border border-zinc-200 focus:outline-none cursor-pointer"
                >
                  <option value="Everyday Chat">Everyday Chat</option>
                  <option value="Workplace">Workplace</option>
                  <option value="Opinions & Feelings">Opinions & Feelings</option>
                  <option value="Socializing">Socializing</option>
                  <option value="Travel & Enquiries">Travel & Enquiries</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Difficult Level:</label>
                <select
                  value={customDifficulty}
                  onChange={(e) => setCustomDifficulty(e.target.value as any)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-805 border border-zinc-200 focus:outline-none cursor-pointer"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Pronunciation Helper (Optional):</label>
                <input
                  type="text"
                  placeholder="e.g. /Az-an-alternative-lets/"
                  value={customPhonetic}
                  onChange={(e) => setCustomPhonetic(e.target.value)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-845 border border-zinc-200"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Situational Scenario context (Optional):</label>
                <input
                  type="text"
                  placeholder="e.g. Pivotting strategies in design"
                  value={customContext}
                  onChange={(e) => setCustomContext(e.target.value)}
                  className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-845 border border-zinc-200"
                />
              </div>

              <div className="sm:col-span-2 grid sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Example dialogue A sentence (Optional):</label>
                  <input
                    type="text"
                    placeholder="e.g. As an alternative, let's explore React native."
                    value={customExSentence}
                    onChange={(e) => setCustomExSentence(e.target.value)}
                    className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-825 border border-zinc-200"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-zinc-550 uppercase mb-1">Dialogue response B sentence (Optional):</label>
                  <input
                    type="text"
                    placeholder="e.g. Sounds smart, let's draft the prototypes."
                    value={customExResponse}
                    onChange={(e) => setCustomExResponse(e.target.value)}
                    className="w-full bg-white rounded-lg px-3 py-2 text-xs text-zinc-825 border border-zinc-200"
                  />
                </div>
              </div>

              <div className="sm:col-span-2 pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-zinc-300 rounded-lg text-xs font-semibold text-zinc-650 hover:bg-zinc-50 transition cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  id="submit-custom-chunk-btn"
                  className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-xs font-bold shadow hover:bg-indigo-700 transition cursor-pointer"
                >
                  Incorporate Chunk
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* FILTERS & SEARCH MODULE */}
      <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-sm mb-6 space-y-4" id="filters-container">
        
        {/* Search Input bar */}
        <div className="relative">
          <Search className="absolute left-3.5 top-3.5 text-zinc-400" size={18} />
          <input
            type="text"
            id="curriculum-search-input"
            value={searchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            placeholder="Search all 300+ phrases, explanations, meaning or dialogue contexts..."
            className="w-full bg-zinc-50 rounded-xl pl-11 pr-4 py-3.5 text-sm text-zinc-850 border border-zinc-200 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-150 transition-all leading-snug"
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs font-semibold">
          
          {/* Difficulty filter drop */}
          <div className="flex items-center gap-1.5 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-200">
            <Filter size={13} className="text-zinc-550" />
            <span className="text-zinc-600 font-bold">Difficulty:</span>
            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="bg-transparent border-none text-zinc-800 p-0 hover:text-zinc-950 focus:outline-none font-bold cursor-pointer"
            >
              <option value="All">All Levels</option>
              <option value="Easy">Easy Chunks</option>
              <option value="Medium">Medium Chunks</option>
              <option value="Hard">Hard Chunks</option>
            </select>
          </div>

          {/* Subscription status Filter drop */}
          <div className="flex items-center gap-1.5 bg-zinc-50 px-3 py-1.5 rounded-lg border border-zinc-200">
            <Layers size={13} className="text-zinc-550" />
            <span className="text-zinc-600 font-bold">Subscription Queue:</span>
            <select
              value={isSubscribedFilter}
              onChange={(e) => setIsSubscribedFilter(e.target.value)}
              className="bg-transparent border-none text-zinc-800 p-0 hover:text-zinc-950 focus:outline-none font-bold cursor-pointer"
            >
              <option value="All">All Chunks</option>
              <option value="Subscribed">My Practice Queue</option>
              <option value="Available">Available to Learn</option>
            </select>
          </div>

          {/* Reset Filters quickly */}
          {(searchTerm !== "" || difficultyFilter !== "All" || isSubscribedFilter !== "All" || selectedCategory !== "all") && (
            <button
              onClick={() => {
                setSearchTerm("");
                setDifficultyFilter("All");
                setIsSubscribedFilter("All");
                setSelectedCategory("all");
              }}
              className="text-indigo-600 hover:underline cursor-pointer"
            >
              Reset all filters
            </button>
          )}

        </div>

        {/* Category card browser interface */}
        <div className="border-t border-zinc-100 pt-4">
          <span className="block text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2.5">
            Browse Curriculum by Category
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-3" id="category-browse-grid">
            {CATEGORY_ITEMS.map((catItem) => {
              const isActive = selectedCategory === catItem.id;
              const IconComponent = catItem.icon;
              const count = categoryCounts[catItem.id] || 0;

              // Color mappings matching visual state
              const styleRules = {
                indigo: {
                  active: "bg-indigo-600 border-indigo-600 text-white shadow-xs shadow-indigo-100",
                  hover: "hover:text-indigo-600 hover:border-indigo-300 hover:bg-indigo-50/40",
                  badge: isActive ? "bg-white/20 text-indigo-50" : "bg-indigo-50 text-indigo-700 border-indigo-100"
                },
                emerald: {
                  active: "bg-emerald-600 border-emerald-600 text-white shadow-xs shadow-emerald-100",
                  hover: "hover:text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50/40",
                  badge: isActive ? "bg-white/20 text-emerald-50" : "bg-emerald-50 text-emerald-700 border-emerald-100"
                },
                sky: {
                  active: "bg-sky-600 border-sky-600 text-white shadow-xs shadow-sky-100",
                  hover: "hover:text-sky-600 hover:border-sky-300 hover:bg-sky-50/40",
                  badge: isActive ? "bg-white/20 text-sky-50" : "bg-sky-50 text-sky-700 border-sky-100"
                },
                amber: {
                  active: "bg-amber-600 border-amber-600 text-white shadow-xs shadow-amber-100",
                  hover: "hover:text-amber-600 hover:border-amber-300 hover:bg-amber-50/40",
                  badge: isActive ? "bg-white/20 text-amber-50" : "bg-amber-50 text-amber-700 border-amber-100"
                },
                rose: {
                  active: "bg-rose-600 border-rose-600 text-white shadow-xs shadow-rose-100",
                  hover: "hover:text-rose-600 hover:border-rose-300 hover:bg-rose-50/40",
                  badge: isActive ? "bg-white/20 text-rose-50" : "bg-rose-50 text-rose-700 border-rose-100"
                },
                violet: {
                  active: "bg-violet-600 border-violet-600 text-white shadow-xs shadow-violet-100",
                  hover: "hover:text-violet-600 hover:border-violet-300 hover:bg-violet-50/40",
                  badge: isActive ? "bg-white/20 text-violet-50" : "bg-violet-50 text-violet-700 border-violet-100"
                },
                yellow: {
                  active: "bg-amber-500 border-amber-500 text-white shadow-xs shadow-amber-100",
                  hover: "hover:text-amber-650 hover:border-amber-300 hover:bg-amber-50/40",
                  badge: isActive ? "bg-white/20 text-amber-50" : "bg-amber-50 text-amber-700 border-amber-100"
                }
              }[catItem.color as 'indigo' | 'emerald' | 'sky' | 'amber' | 'rose' | 'violet' | 'yellow'] || {
                active: "bg-indigo-650 text-white border-indigo-650",
                hover: "hover:text-indigo-650",
                badge: "bg-zinc-100 text-zinc-700"
              };

              return (
                <button
                  key={catItem.id}
                  type="button"
                  id={`category-btn-${catItem.id}`}
                  onClick={() => handleCategoryChange(catItem.id)}
                  className={`p-3 rounded-xl border text-left flex flex-col justify-between transition-all duration-200 cursor-pointer ${
                    isActive 
                      ? styleRules.active 
                      : `bg-white border-zinc-200 hover:shadow-xs text-zinc-700 ${styleRules.hover}`
                  }`}
                >
                  <div className="flex justify-between items-center w-full">
                    <div className={`p-1.5 rounded-lg ${isActive ? "bg-white/20 text-white" : "bg-zinc-50 text-zinc-550 border border-zinc-100"}`}>
                      <IconComponent size={14} />
                    </div>
                    <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${isActive ? "bg-white/25 text-white" : "bg-zinc-100 text-zinc-600"}`}>
                      {count}
                    </span>
                  </div>

                  <div className="mt-2.5">
                    <p className="text-[11px] font-extrabold tracking-tight leading-tight">{catItem.alias}</p>
                    <p className={`text-[9px] mt-0.5 leading-snug line-clamp-2 ${isActive ? "text-white/80" : "text-zinc-400"}`}>
                      {catItem.desc}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* CURRICULUM GRID */}
      {filteredChunks.length === 0 ? (
        <div className="py-16 text-center bg-white border border-zinc-200 rounded-3xl" id="empty-library-search">
          <p className="text-zinc-600 font-bold text-base">No pieces matched your search tags.</p>
          <p className="text-zinc-450 text-xs mt-1">Try relaxing terms, switching categories, or resetting the filter scopes above!</p>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5" id="library-chunks-grid">
          {paginatedChunks.map((chunk) => {
            const isSubscribed = !!masteryMap[chunk.id];
            
            return (
              <div
                key={chunk.id}
                id={`chunk-card-${chunk.id}`}
                className="p-5 bg-white border border-zinc-200 rounded-2xl flex flex-col justify-between hover:border-indigo-150 hover:shadow-xs transition duration-280 relative"
              >
                
                {/* Visual Header card decoration */}
                <div>
                  <div className="flex justify-between items-start gap-2 mb-3 select-none">
                    <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50/75 border border-indigo-100 px-2.5 py-0.5 rounded-full uppercase truncate">
                      {chunk.category}
                    </span>

                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded ${
                      chunk.difficulty === "Easy" ? "bg-emerald-50 text-emerald-700" :
                      chunk.difficulty === "Medium" ? "bg-amber-50 text-amber-700" : "bg-rose-50 text-rose-700"
                    }`}>
                      {chunk.difficulty}
                    </span>
                  </div>

                  {/* Main Target Sentence Phrase title */}
                  <div className="flex gap-1.5 items-start">
                    <h3 className="text-base font-black text-zinc-950 tracking-tight leading-tight shrink-0 max-w-[85%]">
                      "{chunk.phrase}"
                    </h3>
                    <button
                      onClick={() => ttsPlaySound(chunk.phrase)}
                      className="text-zinc-400 hover:text-zinc-700 p-1 cursor-pointer"
                      title="Audio Pronunciation"
                    >
                      <Volume2 size={13} />
                    </button>
                  </div>

                  <p className="text-xs text-zinc-600 mt-2 leading-relaxed">
                    {chunk.meaning}
                  </p>

                  <div className="text-[10px] text-zinc-455 font-mono mt-2">
                    🗣 Hint: <span className="text-zinc-800 font-medium">{chunk.pronunciationHint}</span>
                  </div>

                  {/* Sample Action Example contexts */}
                  <div className="mt-4 pt-3 border-t border-zinc-100 text-[11px] text-zinc-700 text-left">
                    <p className="text-[9px] font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Context: {chunk.exampleContext}</p>
                    <p className="italic font-serif text-zinc-800">💬 "{chunk.exampleSentence1}"</p>
                    <p className="text-zinc-500 pl-3 mt-0.5">↳ "{chunk.exampleResponse1}"</p>
                  </div>
                </div>

                {/* Card Subscription Footer trigger */}
                <div className="mt-5 pt-3.5 border-t border-zinc-105/60 flex items-center justify-between gap-2 select-none">
                  {isSubscribed ? (
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] text-emerald-700 font-extrabold flex items-center gap-0.5">
                        <Check size={11} /> SUBSCRIBED
                      </span>
                      <span className="text-[9px] text-zinc-400 bg-zinc-50 font-medium px-2 py-0.5 rounded">
                        Box {masteryMap[chunk.id]?.box || 1}
                      </span>
                    </div>
                  ) : (
                    <span className="text-[10px] text-zinc-400 italic">Available to Learn</span>
                  )}

                  {isSubscribed ? (
                    <button
                      onClick={() => onUnsubscribe(chunk.id)}
                      className="text-[10px] text-rose-500 hover:text-rose-700 font-bold hover:underline cursor-pointer p-1"
                    >
                      Opt Out
                    </button>
                  ) : (
                    <button
                      onClick={() => onSubscribe(chunk.id)}
                      className="bg-indigo-55 text-indigo-700 hover:bg-indigo-120 hover:text-indigo-810 border border-indigo-110/50 font-bold px-3 py-1.5 rounded-lg text-xs transition cursor-pointer flex items-center gap-0.5"
                    >
                      <Plus size={11} />
                      <span>Study Queue</span>
                    </button>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* PAGINATION PANEL CONTROLS */}
      {totalPages > 1 && (
        <div className="mt-8 flex justify-center items-center gap-2 select-none" id="library-pagination-pane">
          <button
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage === 1}
            className="px-3.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-650 hover:bg-zinc-50 transition disabled:opacity-40 cursor-pointer"
          >
            ← Back
          </button>
          
          <span className="text-xs font-bold text-zinc-600">
            Page {currentPage} of {totalPages}
          </span>

          <button
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage === totalPages}
            className="px-3.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-xs font-semibold text-zinc-650 hover:bg-zinc-50 transition disabled:opacity-40 cursor-pointer"
          >
            Next →
          </button>
        </div>
      )}

    </div>
  );
}

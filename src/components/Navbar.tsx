/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { BookOpen, Brain, Sparkles, Award, Home, Flame, Menu, X, ArrowRight } from "lucide-react";

interface NavbarProps {
  currentView: string;
  onNavigate: (view: string) => void;
  streak: number;
  isPro: boolean;
  onUpgradeSimulate: () => void;
}

export default function Navbar({ currentView, onNavigate, streak, isPro, onUpgradeSimulate }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);

  const menuItems = [
    { id: "landing", label: "Home", icon: Home },
    { id: "dashboard", label: "Dashboard", icon: Award },
    { id: "study", label: "Active Recall", icon: Brain },
    { id: "trainer", label: "AI Trainer", icon: Sparkles },
    { id: "library", label: "300+ Library", icon: BookOpen },
  ];

  return (
    <nav className="bg-white border-b border-zinc-200 sticky top-0 z-50 shadow-sm" id="main-nav">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          
          {/* Logo Brand */}
          <div className="flex items-center">
            <button
              onClick={() => onNavigate("landing")}
              className="flex items-center gap-2 text-indigo-600 font-bold text-xl cursor-pointer tracking-tight"
              id="navbar-brand-btn"
            >
              <div className="bg-indigo-600 text-white p-2 rounded-lg">
                <Sparkles size={18} id="logo-icon" />
              </div>
              <span>SpeakNatural</span>
            </button>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-1">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-item-${item.id}`}
                  onClick={() => {
                    onNavigate(item.id);
                    setIsOpen(false);
                  }}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-sm font-medium transition cursor-pointer ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-50"
                  }`}
                >
                  <Icon size={16} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Special Action States */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Streak Counter */}
            <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200 text-sm font-semibold select-none id-streak-badge">
              <Flame size={16} className="fill-amber-500 text-amber-500 animate-pulse" />
              <span>{streak} Day Streak</span>
            </div>

            {/* Pro Upgrade Button / Tag */}
            {isPro ? (
              <span className="bg-indigo-600 text-white text-xs px-3 py-1.5 rounded-full font-bold shadow-sm flex items-center gap-1">
                <Award size={13} />
                PRO ACTIVATED
              </span>
            ) : (
              <button
                onClick={onUpgradeSimulate}
                id="upgrade-pro-header-btn"
                className="bg-zinc-900 text-white hover:bg-zinc-800 text-xs px-3.5 py-2 rounded-lg font-semibold shadow flex items-center gap-1 transition cursor-pointer"
              >
                <span>Unlock Pro</span>
                <ArrowRight size={12} />
              </button>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center md:hidden">
            <div className="flex items-center gap-2 mr-3">
              <div className="flex items-center gap-1 px-2.5 py-1 bg-amber-50 text-amber-700 rounded-full border border-amber-200 text-xs font-semibold select-none">
                <Flame size={13} className="fill-amber-500 text-amber-500" />
                <span>{streak}d</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-zinc-600 hover:text-zinc-900 focus:outline-none p-2 rounded-lg hover:bg-zinc-100"
              aria-label="Toggle menu"
              id="mobile-menu-hamburger"
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-zinc-50 border-t border-zinc-200 px-4 py-3 space-y-1" id="mobile-menu-container">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                id={`mobile-nav-item-${item.id}`}
                onClick={() => {
                  onNavigate(item.id);
                  setIsOpen(false);
                }}
                className={`flex items-center gap-2.5 w-full text-left px-3.5 py-2.5 rounded-lg text-sm font-medium transition cursor-pointer ${
                  isActive
                    ? "bg-indigo-50 text-indigo-700 font-semibold"
                    : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                }`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
          
          <div className="pt-3 border-t border-zinc-200 mt-2 space-y-2">
            {!isPro && (
              <button
                onClick={() => {
                  onUpgradeSimulate();
                  setIsOpen(false);
                }}
                id="mobile-upgrade-btn"
                className="w-full bg-indigo-600 text-white text-center py-2 px-4 rounded-xl text-sm font-semibold shadow hover:bg-indigo-700 transition"
              >
                Upgrade to Pro (₹299/mo)
              </button>
            )}
            {isPro && (
              <div className="w-full text-center py-2 px-4 bg-indigo-100 rounded-xl text-indigo-700 font-bold text-xs">
                ✨ Pro Premium Activated ✨
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type ChunkCategory = "Everyday Chat" | "Workplace" | "Opinions & Feelings" | "Socializing" | "Travel & Enquiries";

export interface Chunk {
  id: string;
  phrase: string;
  meaning: string;
  pronunciationHint: string;
  category: ChunkCategory;
  exampleContext: string;
  exampleSentence1: string;
  exampleResponse1: string;
  exampleSentence2: string;
  exampleResponse2: string;
  difficulty: "Easy" | "Medium" | "Hard";
}

export interface MasteryState {
  chunkId: string;
  box: number; // Leitner Box (1 = New/Struggling, 5 = Fully Mastered)
  nextReviewDate: number; // Epoch timestamp (ms)
  masteryProgress: number; // Percentage (0 - 100)
  history: {
    date: number;
    score: number;
    userInput: string;
    rating: "again" | "hard" | "good" | "easy";
  }[];
}

export interface UserStats {
  streak: number;
  lastActive: string; // "YYYY-MM-DD"
  points: number;
  totalSessions: number;
  isPro: boolean;
}

export interface SavedFeedback {
  date: number;
  chunkId: string;
  phrase: string;
  userSentence: string;
  score: number;
  fluencyScore: number;
  naturalnessScore: number;
  feedback: string;
  nativeAlternatives: string[];
}

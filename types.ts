
export interface VocabularyItem {
  id: string;
  english: string;
  transcription: string;
  meaning: string;
  partOfSpeech: string;
  category?: string;
}

export interface PracticeResult {
  wordId: string;
  correct: boolean;
  timestamp: number;
}

export enum AppMode {
  HOME = 'home',
  SCAN = 'scan',
  LIST = 'list',
  PRACTICE = 'practice',
  MANUAL = 'manual',
}

export interface PracticeSettings {
  limit: number;
  mode: 'typing' | 'flashcard';
}

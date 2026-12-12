import { JlptLevel } from '../types/flashcard';

export interface JlptQuestionItem {
  id: string;
  level: JlptLevel;
  section: 'Mojigoi' | 'Bunpou' | 'Dokkai' | 'Choukai';
  prompt: string;
  choices: string[];
  correctIndex: number;
  explanation: string;
}

// Kosong untuk sementara — soal latihan JLPT N5 sampai N1 akan ditambahkan nanti.
export const JLPT_QUESTIONS_BY_LEVEL: Record<JlptLevel, JlptQuestionItem[]> = {
  N5: [],
  N4: [],
  N3: [],
  N2: [],
  N1: [],
};


import React, { useState, useEffect, useRef } from 'react';
import { VocabularyItem } from '../types';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, Volume2, HelpCircle } from 'lucide-react';

interface Props {
  words: VocabularyItem[];
  onFinish: () => void;
}

const PracticeSession: React.FC<Props> = ({ words, onFinish }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [userInput, setUserInput] = useState('');
  const [isFeedbackVisible, setIsFeedbackVisible] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [stats, setStats] = useState({ correct: 0, total: 0 });
  const [showHint, setShowHint] = useState(false);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const currentWord = words[currentIndex];

  useEffect(() => {
    inputRef.current?.focus();
  }, [currentIndex]);

  const speak = (text: string) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-US';
    window.speechSynthesis.speak(utterance);
  };

  const handleCheck = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isFeedbackVisible) return;

    const normalizedInput = userInput.trim().toLowerCase();
    const normalizedTarget = currentWord.english.trim().toLowerCase();
    
    const cleanTarget = normalizedTarget.replace(/\(.*\)/g, '').trim();
    const isMatched = normalizedInput === cleanTarget || normalizedInput === normalizedTarget;

    setIsCorrect(isMatched);
    setIsFeedbackVisible(true);
    setStats(prev => ({
      correct: prev.correct + (isMatched ? 1 : 0),
      total: prev.total + 1
    }));

    if (isMatched) {
      speak(currentWord.english);
    }
  };

  const handleNext = () => {
    if (currentIndex < words.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setUserInput('');
      setIsFeedbackVisible(false);
      setShowHint(false);
    } else {
      onFinish();
    }
  };

  const progress = ((currentIndex + 1) / words.length) * 100;

  return (
    <div className="max-w-2xl mx-auto p-4">
      {/* Thanh tiến trình */}
      <div className="mb-8">
        <div className="flex justify-between text-sm text-slate-500 mb-2">
          <span>Câu hỏi {currentIndex + 1} / {words.length}</span>
          <span>{Math.round(progress)}%</span>
        </div>
        <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
          <div 
            className="h-full bg-indigo-500 transition-all duration-300" 
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl p-8 border border-slate-100">
        <div className="text-center mb-8">
          <span className="inline-block px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
            {currentWord.partOfSpeech || 'Từ vựng'}
          </span>
          <h2 className="text-3xl font-bold text-slate-800 mb-2">
            {currentWord.meaning}
          </h2>
          {showHint && (
            <p className="text-slate-400 italic">
              {currentWord.transcription}
            </p>
          )}
        </div>

        <form onSubmit={handleCheck} className="space-y-4">
          <div className="relative">
            <input
              ref={inputRef}
              type="text"
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              disabled={isFeedbackVisible}
              className={`w-full text-center text-2xl font-medium p-4 border-2 rounded-xl focus:outline-none transition-all
                ${isFeedbackVisible 
                  ? (isCorrect ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50') 
                  : 'border-slate-200 focus:border-indigo-500 shadow-sm'
                }
              `}
              placeholder="Nhập từ tiếng Anh..."
              autoComplete="off"
            />
            {isFeedbackVisible && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                {isCorrect ? (
                  <CheckCircle2 className="text-green-500 w-8 h-8" />
                ) : (
                  <XCircle className="text-red-500 w-8 h-8" />
                )}
              </div>
            )}
          </div>

          {!isFeedbackVisible ? (
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-6 rounded-xl transition-colors shadow-lg shadow-indigo-200"
              >
                Kiểm tra
              </button>
              <button
                type="button"
                onClick={() => setShowHint(true)}
                className="p-4 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 transition-colors"
                title="Gợi ý phiên âm"
              >
                <HelpCircle size={24} />
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
              {!isCorrect && (
                <div className="text-center">
                  <p className="text-slate-500 text-sm mb-1">Đáp án đúng:</p>
                  <p className="text-2xl font-bold text-indigo-600">{currentWord.english}</p>
                </div>
              )}
              <div className="flex gap-2">
                 <button
                  type="button"
                  onClick={() => speak(currentWord.english)}
                  className="flex-1 flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-4 rounded-xl transition-colors"
                >
                  <Volume2 size={20} /> Nghe phát âm
                </button>
                <button
                  type="button"
                  autoFocus
                  onClick={handleNext}
                  className="flex-2 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 px-8 rounded-xl transition-colors shadow-lg"
                >
                  Tiếp theo <ArrowRight size={20} />
                </button>
              </div>
            </div>
          )}
        </form>
      </div>

      <div className="mt-8 grid grid-cols-2 gap-4">
        <div className="bg-green-50 p-4 rounded-xl border border-green-100 text-center">
          <p className="text-green-600 font-bold text-2xl">{stats.correct}</p>
          <p className="text-green-700 text-xs uppercase font-medium">Đúng</p>
        </div>
         <div className="bg-red-50 p-4 rounded-xl border border-red-100 text-center">
          <p className="text-red-600 font-bold text-2xl">{stats.total - stats.correct}</p>
          <p className="text-red-700 text-xs uppercase font-medium">Sai</p>
        </div>
      </div>
    </div>
  );
};

export default PracticeSession;

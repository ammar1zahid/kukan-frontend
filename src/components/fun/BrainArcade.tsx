"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface BrainArcadeProps {
  onXPEarned: (xp: number, game: string) => void;
}

// ─────── EMOJI MEMORY FLIP ───────
const MEMORY_EMOJIS = ["🐶", "🐱", "🦄", "🐸", "🦁", "🐯", "🐼", "🐨", "🦊", "🐙", "🦋", "🐷"];

function MemoryFlip({ onWin }: { onWin: (moves: number) => void }) {
  const [cards, setCards] = useState<{ id: number; emoji: string; flipped: boolean; matched: boolean }[]>(() => {
    const picked = MEMORY_EMOJIS.slice(0, 6);
    return [...picked, ...picked]
      .sort(() => Math.random() - 0.5)
      .map((emoji, i) => ({ id: i, emoji, flipped: false, matched: false }));
  });
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [gameWon, setGameWon] = useState(false);

  const handleFlip = useCallback((id: number) => {
    if (locked || cards[id]?.matched || flipped.includes(id)) return;

    const newFlipped = [...flipped, id];
    setFlipped(newFlipped);

    if (newFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [a, b] = newFlipped;
      if (cards[a].emoji === cards[b].emoji) {
        setTimeout(() => {
          setCards((prev) => prev.map((c) => (c.id === a || c.id === b ? { ...c, matched: true } : c)));
          setFlipped([]);
          setLocked(false);
        }, 400);
      } else {
        setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 800);
      }
    }
  }, [locked, cards, flipped]);

  useEffect(() => {
    if (cards.length > 0 && cards.every((c) => c.matched) && !gameWon) {
      setTimeout(() => {
        setGameWon(true);
        onWin(moves + 1);
      }, 0);
    }
  }, [cards, moves, gameWon, onWin]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium text-kk-text-secondary">Moves: <b className="text-kk-primary">{moves}</b></span>
        <span className="text-sm text-kk-text-muted">Find all pairs!</span>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:gap-3">
        {cards.map((card) => {
          const isFlipped = flipped.includes(card.id) || card.matched;
          return (
            <motion.button
              key={card.id}
              whileTap={{ scale: 0.92 }}
              onClick={() => handleFlip(card.id)}
              className={`aspect-square rounded-xl lg:rounded-2xl text-2xl sm:text-3xl lg:text-4xl flex items-center justify-center transition-all font-bold shadow-sm ${
                card.matched
                  ? "bg-kk-success-light border-2 border-kk-success"
                  : isFlipped
                  ? "bg-white border-2 border-kk-primary"
                  : "bg-gradient-to-br from-kk-primary to-kk-secondary text-white border-2 border-transparent hover:shadow-md cursor-pointer"
              }`}
            >
              {isFlipped ? card.emoji : "?"}
            </motion.button>
          );
        })}
      </div>
      <AnimatePresence>
        {gameWon && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-kk-success-light rounded-2xl text-center"
          >
            <p className="text-xl font-bold text-green-700">🎉 All Matched!</p>
            <p className="text-sm text-green-600">Completed in {moves} moves</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─────── MATH BLITZ ───────
function MathBlitz({ onFinish }: { onFinish: (correct: number, total: number) => void }) {
  const [questionIdx, setQuestionIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30);
  const [answered, setAnswered] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const totalQuestions = 8;

  const generateQuestion = useCallback(() => {
    const ops = [
      { op: "+", fn: (a: number, b: number) => a + b },
      { op: "-", fn: (a: number, b: number) => a - b },
      { op: "×", fn: (a: number, b: number) => a * b },
    ];
    const { op, fn } = ops[Math.floor(Math.random() * ops.length)];
    const a = Math.floor(Math.random() * 12) + 1;
    const b = Math.floor(Math.random() * (op === "×" ? 10 : 12)) + 1;
    const answer = fn(a, b);
    const options = [answer];
    while (options.length < 4) {
      const wrong = answer + (Math.floor(Math.random() * 10) - 5);
      if (!options.includes(wrong) && wrong !== answer) options.push(wrong);
    }
    return { text: `${a} ${op} ${b}`, answer, options: options.sort(() => Math.random() - 0.5) };
  }, []);

  const [question, setQuestion] = useState(() => generateQuestion());
  const questionRef = useRef(question);

  useEffect(() => {
    questionRef.current = question;
  }, [question]);

  useEffect(() => {
    if (gameOver) return;
    if (timeLeft <= 0) {
      setTimeout(() => {
        setGameOver(true);
        onFinish(score, questionIdx);
      }, 0);
      return;
    }
    const timer = setInterval(() => setTimeLeft((t) => t - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft, gameOver, score, questionIdx, onFinish]);

  const handleAnswer = useCallback((option: number) => {
    if (answered || gameOver) return;
    setAnswered(true);
    setSelectedAnswer(option);
    const isCorrect = option === questionRef.current.answer;
    if (isCorrect) setScore((s) => s + 1);

    setTimeout(() => {
      if (questionIdx + 1 >= totalQuestions) {
        setGameOver(true);
        onFinish(score + (isCorrect ? 1 : 0), totalQuestions);
      } else {
        setQuestionIdx((i) => i + 1);
        setQuestion(generateQuestion());
        setAnswered(false);
        setSelectedAnswer(null);
      }
    }, 600);
  }, [answered, gameOver, questionIdx, score, onFinish, generateQuestion]);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium">Score: <b className="text-kk-primary">{score}/{totalQuestions}</b></span>
        <span className={`text-sm font-bold px-3 py-1 rounded-full ${timeLeft > 10 ? "bg-kk-secondary-light text-blue-700" : "bg-red-100 text-kk-danger"}`}>
          ⏱ {timeLeft}s
        </span>
      </div>
      {/* Progress dots */}
      <div className="flex gap-1.5 mb-5">
        {Array.from({ length: totalQuestions }).map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < questionIdx ? "bg-kk-success" : i === questionIdx ? "bg-kk-primary" : "bg-kk-border"}`} />
        ))}
      </div>
      {!gameOver ? (
        <div>
          <div className="bg-kk-surface-alt rounded-2xl p-6 lg:p-8 text-center mb-4">
            <p className="text-3xl lg:text-4xl font-bold text-kk-text-primary">{question.text} = ?</p>
          </div>
          <div className="grid grid-cols-2 gap-3">
            {question.options.map((opt, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAnswer(opt)}
                disabled={answered}
                className={`py-4 lg:py-5 rounded-xl lg:rounded-2xl text-lg lg:text-xl font-bold transition-all shadow-sm ${
                  answered && opt === question.answer
                    ? "bg-kk-success text-white ring-2 ring-kk-success"
                    : answered && opt === selectedAnswer
                    ? "bg-kk-danger text-white"
                    : "bg-white border-2 border-kk-border hover:border-kk-primary hover:shadow-md"
                }`}
              >
                {opt}
              </motion.button>
            ))}
          </div>
        </div>
      ) : (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center p-6 bg-gradient-to-br from-kk-success-light to-green-50 rounded-2xl">
          <p className="text-4xl mb-2">🧠</p>
          <p className="text-xl font-bold text-green-700">{score}/{totalQuestions} Correct!</p>
          <p className="text-sm text-green-600 mt-1">+{score * 5} XP earned</p>
        </motion.div>
      )}
    </div>
  );
}

// ─────── WORD SCRAMBLE ───────
const WORDS = [
  { word: "STAR", hint: "Shines in the sky ⭐" },
  { word: "FISH", hint: "Lives in water 🐟" },
  { word: "MOON", hint: "Seen at night 🌙" },
  { word: "CAKE", hint: "Birthday treat 🎂" },
  { word: "BEAR", hint: "Furry forest animal 🐻" },
  { word: "BIRD", hint: "Has wings 🐦" },
  { word: "FROG", hint: "Goes ribbit 🐸" },
  { word: "LION", hint: "King of the jungle 🦁" },
  { word: "SNOW", hint: "Cold and white ❄️" },
  { word: "RAIN", hint: "Falls from clouds 🌧️" },
];

function WordScramble({ onFinish }: { onFinish: (solved: number) => void }) {
  const [wordIdx, setWordIdx] = useState(0);
  const [solved, setSolved] = useState(0);
  const [guess, setGuess] = useState<string[]>([]);
  const [available, setAvailable] = useState<{ letter: string; idx: number }[]>(() => {
    const word = WORDS[0].word;
    return word.split("").map((letter, i) => ({ letter, idx: i })).sort(() => Math.random() - 0.5);
  });
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [gameOver, setGameOver] = useState(false);
  const totalRounds = 5;
  const solvedRef = useRef(0);
  const fallbackIdx = useRef(100);

  const advanceWord = useCallback((nextIdx: number) => {
    const word = WORDS[nextIdx % WORDS.length].word;
    const shuffled = word.split("").map((letter, i) => ({ letter, idx: i })).sort(() => Math.random() - 0.5);
    setAvailable(shuffled);
    setGuess([]);
    setIsCorrect(null);
  }, []);

  const checkCompletion = useCallback((newGuess: string[], currentWordIdx: number) => {
    const currentWord = WORDS[currentWordIdx % WORDS.length].word;
    if (newGuess.length === currentWord.length) {
      const correct = newGuess.join("") === currentWord;
      setIsCorrect(correct);
      if (correct) {
        solvedRef.current += 1;
        setSolved(solvedRef.current);
      }
      setTimeout(() => {
        if (currentWordIdx + 1 >= totalRounds) {
          setGameOver(true);
          onFinish(solvedRef.current);
        } else {
          const nextIdx = currentWordIdx + 1;
          setWordIdx(nextIdx);
          advanceWord(nextIdx);
        }
      }, 1000);
    }
  }, [onFinish, advanceWord]);

  const pickLetter = (idx: number) => {
    const letter = available.find((a) => a.idx === idx);
    if (!letter || isCorrect !== null) return;
    const newGuess = [...guess, letter.letter];
    setGuess(newGuess);
    setAvailable(available.filter((a) => a.idx !== idx));
    checkCompletion(newGuess, wordIdx);
  };

  const removeLetter = (guessIdx: number) => {
    if (isCorrect !== null) return;
    const letter = guess[guessIdx];
    const origIdx = WORDS[wordIdx % WORDS.length].word.split("").findIndex((l, i) => l === letter && !available.some((a) => a.idx === i));
    const safeIdx = origIdx >= 0 ? origIdx : fallbackIdx.current++;
    setGuess(guess.filter((_, i) => i !== guessIdx));
    setAvailable([...available, { letter, idx: safeIdx }]);
  };

  const currentWord = WORDS[wordIdx % WORDS.length];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm font-medium">Round <b className="text-kk-primary">{wordIdx + 1}/{totalRounds}</b></span>
        <span className="text-sm font-medium">Solved: <b className="text-kk-success">{solved}</b></span>
      </div>
      {!gameOver ? (
        <>
          <div className="bg-kk-surface-alt rounded-2xl p-4 lg:p-6 text-center mb-4">
            <p className="text-sm text-kk-text-muted mb-2">💡 Hint: {currentWord.hint}</p>
            {/* Guess slots */}
            <div className="flex justify-center gap-2 mb-4">
              {currentWord.word.split("").map((_, i) => (
                <motion.button
                  key={i}
                  onClick={() => guess[i] && removeLetter(i)}
                  className={`w-11 h-12 lg:w-14 lg:h-14 rounded-xl text-lg lg:text-xl font-bold flex items-center justify-center border-2 transition-all ${
                    guess[i]
                      ? isCorrect === true ? "bg-kk-success text-white border-kk-success"
                        : isCorrect === false ? "bg-kk-danger text-white border-kk-danger"
                        : "bg-white border-kk-primary text-kk-primary"
                      : "bg-white border-dashed border-kk-border"
                  }`}
                >
                  {guess[i] || ""}
                </motion.button>
              ))}
            </div>
            {/* Available letters */}
            <div className="flex justify-center gap-2 flex-wrap">
              {available.map((a) => (
                <motion.button
                  key={a.idx}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => pickLetter(a.idx)}
                  className="w-11 h-12 lg:w-14 lg:h-14 rounded-xl text-lg lg:text-xl font-bold bg-gradient-to-br from-kk-secondary to-kk-creative text-white flex items-center justify-center shadow-md hover:shadow-lg transition-all"
                >
                  {a.letter}
                </motion.button>
              ))}
            </div>
          </div>
        </>
      ) : (
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center p-6 bg-gradient-to-br from-kk-creative-light to-purple-50 rounded-2xl">
          <p className="text-4xl mb-2">📝</p>
          <p className="text-xl font-bold text-purple-700">{solved}/{totalRounds} Words Solved!</p>
          <p className="text-sm text-purple-600 mt-1">+{solved * 8} XP earned</p>
        </motion.div>
      )}
    </div>
  );
}

// ─────── MAIN BRAIN ARCADE ───────
type GameType = "memory" | "math" | "words" | null;

const GAMES = [
  { id: "memory" as const, name: "Memory Flip", emoji: "🃏", desc: "Match hidden emoji pairs", color: "from-pink-100 to-rose-100 border-pink-200", xpLabel: "6 pairs = up to 30 XP" },
  { id: "math" as const, name: "Math Blitz", emoji: "🔢", desc: "Speed math challenge!", color: "from-blue-100 to-cyan-100 border-blue-200", xpLabel: "8 questions = up to 40 XP" },
  { id: "words" as const, name: "Word Scramble", emoji: "📝", desc: "Unscramble the letters", color: "from-purple-100 to-violet-100 border-purple-200", xpLabel: "5 words = up to 40 XP" },
];

export default function BrainArcade({ onXPEarned }: BrainArcadeProps) {
  const [activeGame, setActiveGame] = useState<GameType>(null);

  if (!activeGame) {
    return (
      <div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {GAMES.map((game) => (
            <motion.button
              key={game.id}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setActiveGame(game.id)}
              className={`p-5 lg:p-6 rounded-2xl lg:rounded-3xl bg-gradient-to-br ${game.color} border-2 text-left hover:shadow-lg transition-all`}
            >
              <span className="text-4xl lg:text-5xl block mb-3">{game.emoji}</span>
              <h4 className="text-base lg:text-lg font-bold text-kk-text-primary">{game.name}</h4>
              <p className="text-xs lg:text-sm text-kk-text-secondary mt-1">{game.desc}</p>
              <p className="text-xs text-kk-text-muted mt-2">🎁 {game.xpLabel}</p>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <button
        onClick={() => setActiveGame(null)}
        className="mb-4 flex items-center gap-2 text-sm font-medium text-kk-text-secondary hover:text-kk-primary transition-colors"
      >
        ← Back to Arcade
      </button>
      <div className="bg-white rounded-2xl lg:rounded-3xl p-5 lg:p-8 shadow-sm border border-kk-border">
        {activeGame === "memory" && (
          <MemoryFlip onWin={(moves) => {
            const xp = Math.max(10, 30 - moves);
            onXPEarned(xp, "Memory Flip");
          }} />
        )}
        {activeGame === "math" && (
          <MathBlitz onFinish={(correct) => {
            onXPEarned(correct * 5, "Math Blitz");
          }} />
        )}
        {activeGame === "words" && (
          <WordScramble onFinish={(solved) => {
            onXPEarned(solved * 8, "Word Scramble");
          }} />
        )}
      </div>
    </div>
  );
}

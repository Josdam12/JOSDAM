import React, { useState, useRef, useEffect } from "react";
import { saveGameResult } from "../utils/saveGameResult";
import correctSoundFile from "../assets/sounds/correct.wav";
import wrongSoundFile from "../assets/sounds/wrong.wav";
import themeSoundFile from "../assets/sounds/theme1.wav";
import victorySoundFile from "../assets/sounds/victory.wav";
import failureSoundFile from "../assets/sounds/failure.wav";
import { auth, db } from '../firebase'; // ✅ Adjust path if needed
import { addDoc,doc, getDoc, query, where, collection, serverTimestamp } from "firebase/firestore";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "../contexts/AuthContext";
import { evaluateBadges } from "../utils/awardBadges";
import { saveBadge } from "../utils/saveBadge";
import { checkIfBadgeExists } from "../utils/checkIfBadgeExists";
import { toast } from "react-toastify";
import BadgeModal from "./BadgeModal";
import InlineLeaderboard from "./InlineLeaderboard";
import { renderMathText } from "../utils/renderMath";
import { BlockMath } from "react-katex";
import { InlineMath } from 'react-katex';
import "katex/dist/katex.min.css";






function shuffleArray(array) {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}



export default function PastQuestionGame({ questions: originalQuestions, subject, year }) {
  const [questions, setQuestions] = useState([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [revealedQuestions, setRevealedQuestions] = useState(new Set());
  const [finished, setFinished] = useState(false);
  const [attempted, setAttempted] = useState(new Set());
  const [visited, setVisited] = useState(new Set([0]));
  const [reviewMode, setReviewMode] = useState(false);
  const [showStartScreen, setShowStartScreen] = useState(true);
const [timerMode, setTimerMode] = useState("countdown"); // or "stopwatch"
const [customTime, setCustomTime] = useState(""); // or 0
const startTime = useRef(null);
const [timeLeft, setTimeLeft] = useState(null);
const { currentUser, loading } = useAuth(); // 👈 include loading state
const scoreRef = useRef(0);
const gameType = "past";
const [username, setUsername] = useState("Guest");
const [timeTaken, setTimeTaken] = useState(null); // at top of component




const [newBadgeEarned, setNewBadgeEarned] = useState(null);




  const correctSound = useRef(new Audio(correctSoundFile));
  const wrongSound = useRef(new Audio(wrongSoundFile));
  const themeRef = useRef(null);
  const victoryRef = useRef(new Audio(victorySoundFile));
  const failureRef = useRef(new Audio(failureSoundFile));

  useEffect(() => {
  const fetchQuestions = async () => {
    const filename = `${subject.toLowerCase().replace(/ /g, "_")}_${year}.json`;
    try {
      const res = await fetch(`/pastquestions/${filename}`);
      const data = await res.json();
      setQuestions(shuffleArray(data.questions));
    } catch (err) {
      console.error("Failed to load quiz:", err);
    }
  };
  fetchQuestions();
}, [subject, year]);


  useEffect(() => {
  return () => {
    if (themeRef.current) {
      themeRef.current.pause();
      themeRef.current.currentTime = 0;
      themeRef.current = null;
    }
  };
}, []);


 useEffect(() => {
  if (finished || showStartScreen) return;

  const timer = setInterval(() => {
    setTimeLeft((prev) => {
      if (prev <= 1) {
        clearInterval(timer);
        handleFinish();
        return 0;
      }
      return prev - 1;
    });
  }, 1000);

  return () => clearInterval(timer);
}, [finished, showStartScreen]);

const loadUsernameFromFirestore = async (uid) => {
  try {
    const userDocRef = doc(db, "users", uid);
    const userDocSnap = await getDoc(userDocRef);
    if (userDocSnap.exists()) {
      const userData = userDocSnap.data();
      if (userData.username) {
        setUsername(userData.username);
      }
    }
  } catch (err) {
    console.error("Error fetching username from Firestore:", err);
  }
};



const [isRevealed, setIsRevealed] = useState(false);

  // 🔁 Move this OUTSIDE useEffect
const revealAnswer = () => {
  if (!selected) {
    const correctOption = questions[currentQ].options.find(
      (opt) => opt === questions[currentQ].answer
    );
    setSelected(correctOption);
    setShowExplanation(true);
    setIsRevealed(true); // ✅ mark as revealed
  }
};


useEffect(() => {
  const handleKeyDown = (e) => {
    const key = e.key.toLowerCase();

    if (key === 'n') {
      nextQuestion();
    } else if (key === 'p') {
      prevQuestion();
    } else if (key === 'r') {
      // Mark question as revealed and show explanation
      setRevealedQuestions((prev) => new Set(prev).add(currentQ));
      setShowExplanation(true);
      setIsRevealed(true);
    } else if (key === 'f') {
      const lastIndex = questions.length - 1;
      setCurrentQ(lastIndex);
      setVisited((v) => new Set(v).add(lastIndex));
      setSelected(null);
      setShowExplanation(false);
      setIsRevealed(false); // ✅ Reset reveal state
    } else if (['a', 'b', 'c', 'd'].includes(key)) {
      // Prevent answering if already selected or revealed
      if (selected || isRevealed || revealedQuestions.has(currentQ)) return;

      const index = key.charCodeAt(0) - 97;
      const option = questions[currentQ]?.options[index];
      if (option) {
        handleOptionClick(option);
      }
    }
  };

  window.addEventListener("keydown", handleKeyDown);
  return () => window.removeEventListener("keydown", handleKeyDown);
}, [currentQ, questions, selected, isRevealed, revealedQuestions]);




useEffect(() => {
  let touchStartX = 0;
  let touchStartY = 0;
  let lastSwipeDirection = null;
  let lastSwipeTime = 0;

  const handleTouchStart = (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
  };

  const handleTouchEnd = (e) => {
    const touchEndX = e.changedTouches[0].clientX;
    const touchEndY = e.changedTouches[0].clientY;
    const diffX = touchEndX - touchStartX;
    const diffY = touchEndY - touchStartY;
    const now = Date.now();

    // Horizontal swipe
    if (Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 50) {
        prevQuestion(); // Swipe right
      } else if (diffX < -50) {
        nextQuestion(); // Swipe left
      }
    } 
    // Vertical swipe
    else {
      if (diffY < -50) {
        // Swipe up
        if (lastSwipeDirection === "up" && now - lastSwipeTime < 300) {
          revealAnswer(); // ✅ double swipe up
        } else {
          toast.info("Swipe up again quickly to reveal answer", {
            autoClose: 1000,
            toastId: "swipe-up",
          });
        }
        lastSwipeDirection = "up";
        lastSwipeTime = now;
      } else if (diffY > 50) {
        // Swipe down
        if (lastSwipeDirection === "down" && now - lastSwipeTime < 300) {
          const lastIndex = questions.length - 1;
          setCurrentQ(lastIndex);
          setVisited((v) => new Set(v).add(lastIndex));
          setSelected(null);
          setShowExplanation(false);
          setIsRevealed(false);
        } else {
          toast.info("Swipe down again quickly to jump to last question", {
            autoClose: 1000,
            toastId: "swipe-down",
          });
        }
        lastSwipeDirection = "down";
        lastSwipeTime = now;
      }
    }
  };

  window.addEventListener("touchstart", handleTouchStart);
  window.addEventListener("touchend", handleTouchEnd);

  return () => {
    window.removeEventListener("touchstart", handleTouchStart);
    window.removeEventListener("touchend", handleTouchEnd);
  };
}, [currentQ, questions]);


useEffect(() => {
  if (currentUser) {
    loadUsernameFromFirestore(currentUser.uid);
  }
}, [currentUser]);


  const formatTime = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

 const handleOptionClick = (option) => {
     if (selected) return;

  setSelected(option);

  const alreadyAttempted = attempted.has(currentQ);
  const wasRevealed = revealedQuestions.has(currentQ);
  const isCorrect = option.isCorrect || option.correct;

  if (!alreadyAttempted && !wasRevealed) {
    setAttempted((prev) => new Set(prev).add(currentQ));
    questions[currentQ].selectedText = option.text;

    if (isCorrect) {
      correctSound.current.play();

      setScore((prev) => {
        const updated = prev + 1;
        scoreRef.current = updated;
        return updated;
      });

      setTimeout(() => nextQuestion(), 1000);
    } else {
      wrongSound.current.play();
      setShowExplanation(true);
    }
  } else {
    // Prevent scoring, but still show feedback
    questions[currentQ].selectedText = option.text;

    if (isCorrect) {
      correctSound.current.play();
      setTimeout(() => nextQuestion(), 1000);
    } else {
      wrongSound.current.play();
      setShowExplanation(true);
    }
  }
};



  const nextQuestion = () => {
    if (currentQ < questions.length - 1) {
      const next = currentQ + 1;
      setCurrentQ(next);
      setVisited((v) => new Set(v).add(next));
      setSelected(null);
      setShowExplanation(false);
       setIsRevealed(false); // ✅ reset
    } else {
      const confirmSubmit = window.confirm(
        "You've reached the last question. Do you want to submit your answers?"
      );
      if (confirmSubmit) handleFinish();
    }
  };

  const prevQuestion = () => {
    if (currentQ > 0) {
      const prev = currentQ - 1;
      setCurrentQ(prev);
      setVisited((v) => new Set(v).add(prev));
      setSelected(null);
      setShowExplanation(false);
       setIsRevealed(false); // ✅ reset
    }
  };

  const handleFinish = async () => {
  themeRef.current.pause();
  themeRef.current.currentTime = 0;

  const endTime = Date.now();
  const timeTaken = Math.floor((endTime - startTime.current) / 1000);
  setTimeTaken(timeTaken); // ✅ Corrected line

  const total = questions.length;

  if (score / total >= 0.5) {
    await victoryRef.current.play();
  } else {
    await failureRef.current.play();
  }

  console.log("📌 Auth loading:", loading);
  console.log("📌 Auth currentUser at finish:", currentUser);

  if (!loading) {
    console.log("Saving result:", {
      subject,
      year,
      score: scoreRef.current,
      total,
      timeTaken,
    });

    await saveGameResult(currentUser, "past", {
      subject,
      year,
      score: scoreRef.current,
      total,
      timeTaken,
      userId: currentUser?.uid || "guest",
      username: username,
      gameType: "past",
    });
  } else {
    console.warn("⚠️ Tried to save before auth was ready");
  }

  const percentage = Math.round((scoreRef.current / total) * 100);
  const earnedBadges = evaluateBadges({ percentage, timeTaken });

  let newBadges = [];

  for (const badgeId of earnedBadges) {
    const alreadyEarned = await checkIfBadgeExists(currentUser, badgeId);
    if (!alreadyEarned) {
      await saveBadge(currentUser, badgeId);
      newBadges.push(badgeId);
    }
  }

  if (newBadges.length > 0) {
  setNewBadgeEarned(newBadges[0]);
  toast.success("🎉 You just earned a new badge!");
} else {
  toast.info("😅 No new badge earned this time. Try again!");
}


  setFinished(true);
};



  if (!questions || questions.length === 0) return <p>Loading questions...</p>;


const startQuiz = () => {
  let secs = 0;
  if (timerMode === "standard") {
    secs = Math.ceil((30 / 50) * questions.length * 60);
  } else {
    const custom = parseInt(customTime);
    if (!custom || custom < 1) {
      alert("Enter a valid custom time.");
      return;
    }
    secs = custom * 60;
  }

  startTime.current = Date.now();
  setTimeLeft(secs);
  setShowStartScreen(false);

  // ✅ Proper theme sound initialization
  const theme = new Audio(themeSoundFile);
  theme.loop = true;
  theme.volume = 0.5;
  themeRef.current = theme;
  theme.play().catch(console.warn);
};


  // RETURN JSX STARTS HERE
  if (showStartScreen) {
    return (
      <div className="max-w-md mx-auto p-6 bg-white shadow rounded mt-8">
        <h2 className="text-xl font-bold mb-4">Select Timer Option</h2>
        <label className="block mb-2">
          <input
            type="radio"
            name="timer"
            value="standard"
            checked={timerMode === "standard"}
            onChange={() => setTimerMode("standard")}
            className="mr-2"
          />
          Standard Time (30 mins for 50 questions)
        </label>
        <label className="block mb-2">
          <input
            type="radio"
            name="timer"
            value="custom"
            checked={timerMode === "custom"}
            onChange={() => setTimerMode("custom")}
            className="mr-2"
          />
          Custom Time
        </label>
        {timerMode === "custom" && (
          <input
            type="number"
            placeholder="Enter time in minutes"
            value={customTime}
            onChange={(e) => setCustomTime(e.target.value)}
            className="w-full mt-2 px-3 py-2 border rounded"
          />
        )}
        <button
          onClick={startQuiz}
          className="mt-4 w-full bg-blue-600 text-white py-2 rounded"
        >
          Start Quiz
        </button>
      </div>
    );
  }


  if (finished && !reviewMode) {

  return (
    <div className="p-4 max-w-3xl mx-auto space-y-4 text-center">
      <h1 className="text-2xl font-bold mb-2">🎉 Quiz Completed!</h1>
      <p>Your Score: <strong>{scoreRef.current} / {questions.length}</strong></p>

            <div className="mt-4 p-2 bg-gray-100 rounded text-sm text-gray-700">
        ⌨️ <strong>Shortcuts:</strong> A–D = Select | N = Next | P = Previous | R = Reveal | F = Finish
      </div>

{finished && timeTaken !== null && (
  <div className="mt-6">
    <h3 className="text-xl font-semibold mb-2">🏆 Inline Leaderboard</h3>
    <InlineLeaderboard
      currentUserId={currentUser?.uid || "guest"}
      currentUsername={currentUser?.uid ? username : localStorage.getItem("guestName") || "Guest"}
      gameType="past"
      levelOrYear={year}
      currentScore={score}
      currentTimeTaken={timeTaken}
    />
  </div>
)}








      <button
        onClick={() => setReviewMode(true)}
        className="mt-4 px-6 py-2 bg-green-600 text-white rounded"
      >
        Review All Questions
      </button>
    </div>
  );
}


    if (reviewMode) {
      return (
        <div className="max-w-3xl mx-auto p-4">
          <h2 className="text-2xl font-bold mb-4">🔍 Review Answers</h2>
          {questions.map((q, idx) => (
            <div key={idx} className="mb-6 p-4 border rounded bg-gray-50">
              <p className="font-semibold mb-2">Q{idx + 1}: {q.question}</p>
              <ul className="mb-2 space-y-1">
                {q.options.map((opt, i) => {
                  const optText = typeof opt === "string" ? opt : opt.text;
                  const isCorrect = q.answer ? optText === q.answer : opt.correct;
                  return (
                    <li key={i} className={`px-2 py-1 rounded ${isCorrect ? "bg-green-200" : ""}`}>
                      {optText}
                    </li>
                  );
                })}
              </ul>
              {q.explanation && (
                <p className="text-sm text-gray-700">
                  <strong>Explanation:</strong> {q.explanation}
                </p>
              )}
            </div>
          ))}
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-6 py-2 bg-blue-600 text-white rounded"
          >
            Restart Quiz
          </button>
        </div>
      );
    }
  
    const current = questions[currentQ];
    return (
    <>
      <div className="max-w-xl mx-auto p-4 bg-white rounded shadow">
        <div className="flex justify-between mb-4 text-sm">
          <span>Score: {score}</span>
          <span className={`font-semibold ${timeLeft <= 300 ? "text-red-600 animate-pulse" : ""}`}>
            Time: {formatTime(timeLeft)}
          </span>
          <span>Q{currentQ + 1}/{questions.length}</span>
        </div>

      
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQ}
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -50 }}
            transition={{ duration: 0.3 }}
          >
            <h2 className="text-lg font-semibold mb-4">
  {renderMathText(current.question)}
</h2>


             {current.equation && (
  <div className="my-2 text-blue-700">
    <BlockMath math={current.equation} />
  </div>
)}


  {current.image && (
    <div className="my-4">
      <img
        src={current.image}
        alt="Diagram or illustration"
        className="max-w-full h-auto border rounded"
      />
    </div>
  )}

            <div className="grid grid-cols-1 gap-2">
              {current.options.map((opt, idx) => {
                const optText = typeof opt === "string" ? opt : opt.text;
                const selectedText = selected && (typeof selected === "string" ? selected : selected.text);
                const isCorrect = current.answer ? optText === current.answer : opt.correct;
                const isSelected = selectedText === optText;
  
                return (
                  <button 
                    key={idx}
                    onClick={() => handleOptionClick(opt)}
                    disabled={selected !== null}
                    className={`quiz-option w-full px-4 py-2 rounded border 
                      ${isCorrect && selected ? "bg-green-500 text-white" : ""}
                      ${isSelected && !isCorrect ? "bg-red-500 text-white" : ""}
                     ${selected
    ? isCorrect
      ? "bg-green-500 text-white border-green-500"
      : isSelected
      ? "bg-red-500 text-white border-red-500"
      : "border-gray-300"
    : "hover:bg-blue-100 border-blue-300"}
  
                    `}
                  >
                    {renderMathText(optText)}
                  </button>
                );
              })}
            </div>
  
            {showExplanation && (
              <div className="mt-4 p-3 border-l-4 border-yellow-400 bg-yellow-50">
                <strong>Explanation:</strong><br />
Correct: <b>{renderMathText(current.answer || current.options.find(o => o.correct)?.text)}</b><br />
{renderMathText(current.explanation || "No explanation provided.")}
                <br />
                <button
    onClick={() => {
      if (currentQ < questions.length - 1) {
        nextQuestion();
      } else {
        handleFinish(); // ✅ Ensure quiz is saved!
      }
    }}
    className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
  >
    {currentQ < questions.length - 1 ? "Next" : "Finish"}
  </button>
  
              </div>
            )}
  
            <div className="flex justify-between mt-6">
              <button onClick={prevQuestion} disabled={currentQ === 0} className="px-3 py-1 bg-gray-300 rounded disabled:opacity-50">
                Previous
              </button>
              <button onClick={nextQuestion} disabled={selected === null || currentQ === questions.length - 1} className="px-3 py-1 bg-blue-600 text-white rounded disabled:opacity-50">
                Next
              </button>
            </div>
  
            <div className="mt-6">
              <h3 className="mb-2 font-semibold">Jump to Question:</h3>
              <div className="grid grid-cols-5 gap-2">
                {questions.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setCurrentQ(idx);
                      setSelected(null);
                      setShowExplanation(false);
                      setVisited((v) => new Set(v).add(idx));
                    }}
                    className={`px-3 py-2 rounded border text-sm
                      ${idx === currentQ ? "bg-blue-600 text-white" : ""}
                      ${attempted.has(idx) ? "border-green-500" : visited.has(idx) ? "border-yellow-500" : "border-blue-300"}
                      ${idx !== currentQ ? "bg-white hover:bg-blue-100" : ""}
                    `}
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

{newBadgeEarned && (
  <BadgeModal badgeId={newBadgeEarned} onClose={() => setNewBadgeEarned(null)} />
)}


</>

    );




}

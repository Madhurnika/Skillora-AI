import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  RotateCcw,
  XCircle,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import {
  checkPracticeAnswer,
  getApiErrorMessage,
  getSkillQuestions,
  getSkills,
} from "../services/api";
import type { Question, Skill } from "../types";

export default function QuizGenerator() {
  const navigate = useNavigate();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [selectedSkillId, setSelectedSkillId] = useState<string>("");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState("");
  const [feedback, setFeedback] = useState<{
    is_correct: boolean;
    correct_answer: string;
  } | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await getSkills();
      setSkills(data);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load skills."));
    } finally {
      setLoading(false);
    }
  };

  const startPracticeQuiz = async () => {
    if (!selectedSkillId) return;
    try {
      setLoading(true);
      setError("");
      setQuestions([]);
      setCurrentIndex(0);
      setSelectedOption("");
      setFeedback(null);
      setCorrectCount(0);
      setAnsweredCount(0);

      const data = await getSkillQuestions(Number(selectedSkillId));
      setQuestions(data.questions || []);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load practice questions."));
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = async () => {
    if (!selectedSkillId || !selectedOption || !questions[currentIndex]) return;
    try {
      setChecking(true);
      setError("");
      const res = await checkPracticeAnswer(
        Number(selectedSkillId),
        questions[currentIndex].id,
        selectedOption
      );
      setFeedback({
        is_correct: res.is_correct,
        correct_answer: res.correct_answer,
      });
      setAnsweredCount((c) => c + 1);
      if (res.is_correct) {
        setCorrectCount((c) => c + 1);
      }
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to verify answer."));
    } finally {
      setChecking(false);
    }
  };

  const handleNext = () => {
    setSelectedOption("");
    setFeedback(null);
    setCurrentIndex((i) => i + 1);
  };

  const resetQuiz = () => {
    setQuestions([]);
    setCurrentIndex(0);
    setSelectedOption("");
    setFeedback(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setError("");
  };

  const isCompleted =
    questions.length > 0 && currentIndex >= questions.length;
  const activeQuestion =
    questions.length > 0 && currentIndex < questions.length
      ? questions[currentIndex]
      : null;

  return (
    <AppLayout
      title="Practice Quizzes"
      subtitle="Practice skill questions with instant answer verification"
    >
      <div className="max-w-3xl mx-auto space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-2 text-sm">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {questions.length === 0 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                <ClipboardCheck size={22} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Interactive Practice Mode
                </h2>
                <p className="text-sm text-slate-500">
                  Choose a skill to practice questions with immediate feedback
                  before taking a graded assessment.
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Select Skill
              </label>
              <select
                value={selectedSkillId}
                onChange={(e) => setSelectedSkillId(e.target.value)}
                disabled={loading}
                className="w-full border border-slate-300 rounded-xl p-3 text-sm bg-white outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Choose a skill...</option>
                {skills.map((skill) => (
                  <option key={skill.id} value={skill.id}>
                    {skill.name} ({skill.category || "General"})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={startPracticeQuiz}
              disabled={loading || !selectedSkillId}
              className="bg-indigo-600 text-white px-6 py-3 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50"
            >
              {loading ? "Loading..." : "Start Practice Quiz"}
            </button>
          </div>
        )}

        {activeQuestion && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-indigo-600">
                Question {currentIndex + 1} of {questions.length}
              </span>
              <span className="text-slate-500">
                Score: {correctCount}/{answeredCount}
              </span>
            </div>

            <h3 className="text-lg font-bold text-slate-900">
              {activeQuestion.question_text || activeQuestion.question}
            </h3>

            <div className="space-y-3">
              {activeQuestion.options.map((opt, idx) => {
                const optionText = typeof opt === "string" ? opt : opt.text;
                const isSelected = selectedOption === optionText;
                return (
                  <label
                    key={idx}
                    className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? "border-indigo-500 bg-indigo-50"
                        : "border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    <input
                      type="radio"
                      name="practice-option"
                      disabled={Boolean(feedback)}
                      checked={isSelected}
                      onChange={() => setSelectedOption(optionText)}
                      className="accent-indigo-600"
                    />
                    <span className="text-sm text-slate-800">{optionText}</span>
                  </label>
                );
              })}
            </div>

            {feedback && (
              <div
                className={`p-4 rounded-xl border text-sm flex items-start gap-2.5 ${
                  feedback.is_correct
                    ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                    : "bg-red-50 border-red-200 text-red-800"
                }`}
              >
                {feedback.is_correct ? (
                  <CheckCircle2 size={18} className="shrink-0 mt-0.5" />
                ) : (
                  <XCircle size={18} className="shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold">
                    {feedback.is_correct ? "Correct!" : "Not quite right."}
                  </p>
                  {!feedback.is_correct && (
                    <p className="mt-1">
                      Correct answer: <strong>{feedback.correct_answer}</strong>
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3">
              {!feedback ? (
                <button
                  onClick={handleCheck}
                  disabled={!selectedOption || checking}
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50"
                >
                  {checking ? "Checking..." : "Check Answer"}
                </button>
              ) : (
                <button
                  onClick={handleNext}
                  className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700"
                >
                  {currentIndex + 1 >= questions.length
                    ? "Finish Practice"
                    : "Next Question →"}
                </button>
              )}

              <button
                onClick={resetQuiz}
                className="border border-slate-300 text-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50"
              >
                Change Skill
              </button>
            </div>
          </div>
        )}

        {isCompleted && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center space-y-4">
            <CheckCircle2 size={44} className="mx-auto text-emerald-600" />
            <h2 className="text-2xl font-bold text-slate-900">
              Practice Session Complete!
            </h2>
            <p className="text-slate-600">
              You answered <strong>{correctCount}</strong> out of{" "}
              <strong>{questions.length}</strong> questions correctly.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={resetQuiz}
                className="border border-slate-300 text-slate-700 px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-slate-50 flex items-center gap-2"
              >
                <RotateCcw size={16} /> Practice Another Skill
              </button>
              <button
                onClick={() => navigate("/assessment")}
                className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-indigo-700"
              >
                Take Graded Assessment
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

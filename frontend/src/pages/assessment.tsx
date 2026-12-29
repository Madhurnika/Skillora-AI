import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Search,
  Target,
} from "lucide-react";

import AppLayout from "../components/AppLayout";
import {
  getApiErrorMessage,
  getSkillQuestions,
  getSkills,
  submitSkillAssessment,
} from "../services/api";
import type { AssessmentResult, Question, Skill } from "../types";

export default function Assessment() {
  const navigate = useNavigate();

  const [skills, setSkills] = useState<Skill[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedSkill, setSelectedSkill] = useState<Skill | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<AssessmentResult | null>(null);
  const [loadingSkills, setLoadingSkills] = useState(true);
  const [loadingQuestions, setLoadingQuestions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadSkills();
  }, []);

  const loadSkills = async () => {
    try {
      setLoadingSkills(true);
      setError("");
      const data = await getSkills();
      setSkills(data);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load skills."));
    } finally {
      setLoadingSkills(false);
    }
  };

  const categories = useMemo(() => {
    const cats = Array.from(
      new Set(skills.map((s) => s.category || "General"))
    );
    return ["All", ...cats];
  }, [skills]);

  const filteredSkills = useMemo(() => {
    return skills.filter((skill) => {
      const cat = skill.category || "General";
      const matchesCat =
        selectedCategory === "All" || cat === selectedCategory;
      const matchesSearch = skill.name
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase());
      return matchesCat && matchesSearch;
    });
  }, [skills, selectedCategory, searchQuery]);

  const startAssessment = async (skill: Skill) => {
    try {
      setLoadingQuestions(true);
      setError("");
      setSelectedSkill(skill);
      setQuestions([]);
      setAnswers({});
      setResult(null);

      const data = await getSkillQuestions(skill.id);
      setQuestions(data.questions || []);

      if (!data.questions || data.questions.length === 0) {
        setError("No questions available for this skill.");
      }
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to load questions."));
    } finally {
      setLoadingQuestions(false);
    }
  };

  const handleAnswer = (questionId: number, answer: string) => {
    setAnswers((previous) => ({
      ...previous,
      [questionId]: answer,
    }));
  };

  const submitAssessment = async () => {
    if (!selectedSkill) return;

    if (Object.keys(answers).length !== questions.length) {
      setError("Please answer all questions before submitting.");
      return;
    }

    try {
      setSubmitting(true);
      setError("");

      const data = await submitSkillAssessment(selectedSkill.id, answers);
      const assessmentResult: AssessmentResult = {
        ...data,
        skill_id: data.skill_id ?? selectedSkill.id,
        skill_name: data.skill_name ?? selectedSkill.name,
      };

      localStorage.setItem(
        "latestAssessmentResult",
        JSON.stringify(assessmentResult)
      );

      setResult(assessmentResult);
    } catch (err: any) {
      setError(getApiErrorMessage(err, "Unable to submit assessment."));
    } finally {
      setSubmitting(false);
    }
  };

  const resetAssessment = () => {
    setSelectedSkill(null);
    setQuestions([]);
    setAnswers({});
    setResult(null);
    setError("");
  };

  return (
    <AppLayout
      title="Skill Assessment"
      subtitle="Select a skill and evaluate your technical proficiency"
    >
      <div className="max-w-5xl mx-auto space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              <AlertCircle size={18} className="shrink-0" />
              <span>{error}</span>
            </div>
            {!selectedSkill && (
              <button
                onClick={loadSkills}
                className="text-xs font-semibold underline shrink-0"
              >
                Retry
              </button>
            )}
          </div>
        )}

        {/* SKILL SELECTION */}
        {!selectedSkill && (
          <>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search skills (e.g., Python, React, SQL)..."
                  className="w-full border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      selectedCategory === cat
                        ? "bg-indigo-600 text-white"
                        : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {loadingSkills ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
                Loading skills...
              </div>
            ) : filteredSkills.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <Target size={36} className="mx-auto text-slate-400 mb-3" />
                <p className="font-semibold text-slate-700">
                  No skills available.
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Try clearing your search filter or refreshing the page.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredSkills.map((skill) => (
                  <button
                    key={skill.id}
                    onClick={() => startAssessment(skill)}
                    className="bg-white p-5 text-left border border-slate-200 rounded-2xl hover:border-indigo-500 hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div>
                      <span className="inline-block text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-1 rounded-full mb-3">
                        {skill.category || "General"}
                      </span>
                      <h2 className="font-bold text-lg text-slate-800">
                        {skill.name}
                      </h2>
                      {skill.description && (
                        <p className="text-xs text-slate-500 mt-1.5">
                          {skill.description}
                        </p>
                      )}
                    </div>

                    <p className="text-sm font-semibold text-indigo-600 mt-4 flex items-center gap-1">
                      Start assessment <ArrowRight size={15} />
                    </p>
                  </button>
                ))}
              </div>
            )}
          </>
        )}

        {/* LOADING QUESTIONS */}
        {selectedSkill && loadingQuestions && (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500">
            Loading assessment questions for {selectedSkill.name}...
          </div>
        )}

        {/* ACTIVE QUIZ */}
        {selectedSkill && !loadingQuestions && !result && questions.length > 0 && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold text-indigo-600 uppercase">
                  {selectedSkill.category || "Assessment"}
                </span>
                <h2 className="text-2xl font-bold text-slate-900">
                  {selectedSkill.name} Assessment
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Answered {Object.keys(answers).length} of {questions.length}{" "}
                  questions
                </p>
              </div>

              <button
                onClick={resetAssessment}
                className="text-sm font-semibold text-indigo-600 hover:text-indigo-800 self-start sm:self-center"
              >
                ← Change Skill
              </button>
            </div>

            {questions.map((question, index) => (
              <div
                key={question.id}
                className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4"
              >
                <h3 className="font-semibold text-slate-800">
                  {index + 1}. {question.question_text || question.question}
                </h3>

                <div className="space-y-2.5">
                  {question.options.map((option, optionIndex) => {
                    const optionText =
                      typeof option === "string" ? option : option.text;
                    const isSelected = answers[question.id] === optionText;

                    return (
                      <label
                        key={optionIndex}
                        className={`flex gap-3 items-center cursor-pointer border rounded-xl p-3.5 transition ${
                          isSelected
                            ? "border-indigo-500 bg-indigo-50 text-indigo-900 font-medium"
                            : "border-slate-200 hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          checked={isSelected}
                          onChange={() => handleAnswer(question.id, optionText)}
                          className="accent-indigo-600"
                        />
                        <span className="text-sm">{optionText}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ))}

            <button
              onClick={submitAssessment}
              disabled={submitting}
              className="w-full sm:w-auto bg-indigo-600 text-white px-7 py-3.5 rounded-xl font-semibold hover:bg-indigo-700 disabled:opacity-50 transition"
            >
              {submitting ? "Submitting Assessment..." : "Submit Assessment"}
            </button>
          </div>
        )}

        {/* IMMEDIATE ASSESSMENT RESULT */}
        {selectedSkill && result && (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 space-y-6">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4">
                <Award size={36} />
              </div>

              <span className="inline-flex items-center gap-1.5 text-xs font-semibold bg-green-50 text-green-700 px-3 py-1 rounded-full mb-3">
                <CheckCircle2 size={14} /> Saved to Database
              </span>

              <h2 className="text-2xl font-bold text-slate-900">
                {result.skill_name} Assessment Completed
              </h2>

              <div className="mt-4 text-5xl font-bold text-indigo-600">
                {Number(result.score_percentage).toFixed(1)}%
              </div>
              <p className="text-sm text-slate-500 mt-2">
                Proficiency Level:{" "}
                <strong className="text-slate-800">
                  {result.proficiency_level}
                </strong>
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-slate-50 rounded-xl p-4 text-center">
                <p className="text-xs text-slate-500">Correct Answers</p>
                <p className="text-xl font-bold text-slate-800 mt-1">
                  {result.correct_answers} / {result.total_questions}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 text-center">
                <p className="text-xs text-slate-500">Current Level</p>
                <p className="text-xl font-bold text-slate-800 mt-1">
                  {result.proficiency_level}
                </p>
              </div>
              <div className="bg-slate-50 rounded-xl p-4 text-center">
                <p className="text-xs text-slate-500">Gap Status (vs Advanced)</p>
                <p className="text-xl font-bold text-indigo-700 mt-1">
                  {result.skill_gap?.status || "Evaluated"}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                onClick={() =>
                  navigate("/skill-gap", { state: { result } })
                }
                className="bg-indigo-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-indigo-700 flex items-center gap-2"
              >
                View Skill Gap Analysis <ArrowRight size={17} />
              </button>

              <button
                onClick={() => navigate("/roadmap")}
                className="bg-emerald-600 text-white px-5 py-3 rounded-xl font-semibold hover:bg-emerald-700 flex items-center gap-2"
              >
                <BookOpen size={17} /> Learning Roadmap
              </button>

              <button
                onClick={resetAssessment}
                className="border border-slate-300 text-slate-700 px-5 py-3 rounded-xl font-semibold hover:bg-slate-50 flex items-center gap-2"
              >
                <RotateCcw size={17} /> Assess Another Skill
              </button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  );
}

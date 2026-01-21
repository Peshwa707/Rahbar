"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Sparkles, RefreshCw, CheckCircle2, BookOpen, MessageCircle } from "lucide-react";

interface AnalysisResult {
  summary: string;
  categories: {
    name: string;
    thoughts: string[];
  }[];
  islamicPerspective: string;
  sahabaStory?: {
    companion: string;
    title: string;
    story: string;
    lesson: string;
  };
  actions: {
    priority: "high" | "medium" | "low";
    task: string;
  }[];
  dua: {
    name: string;
    arabic: string;
    translation: string;
    context?: string;
  };
  followUpQuestions?: string[];
}

export default function HomePage() {
  const [thoughts, setThoughts] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const analyzeThoughts = async () => {
    if (!thoughts.trim()) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thoughts }),
      });

      if (!response.ok) throw new Error("Failed to analyze");

      const data = await response.json();
      setResult(data);
    } catch (e) {
      setError("Something went wrong. Please try again.");
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const startFresh = () => {
    setThoughts("");
    setResult(null);
    setError(null);
  };

  const askFollowUp = async (question: string) => {
    setThoughts(question);
    setResult(null);
    setIsAnalyzing(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ thoughts: question }),
      });

      if (!response.ok) throw new Error("Failed to analyze");

      const data = await response.json();
      setResult(data);
    } catch (e) {
      setError("Something went wrong. Please try again.");
      console.error(e);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getPriorityStyle = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-700";
      case "medium":
        return "bg-amber-100 text-amber-700";
      case "low":
        return "bg-green-100 text-green-700";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-teal-50 to-white">
      {/* Header */}
      <header className="p-6 text-center border-b bg-white/50">
        <h1 className="text-2xl font-semibold text-teal-800">رہبر</h1>
        <p className="text-sm text-muted-foreground">Rahbar - Release your thoughts</p>
      </header>

      <main className="max-w-2xl mx-auto p-6 space-y-6">
        {/* Input Section - Always visible when no result */}
        {!result && (
          <Card className="border-teal-200">
            <CardContent className="p-6 space-y-4">
              <div>
                <h2 className="text-lg font-medium text-teal-800 mb-2">
                  What's weighing on you?
                </h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Just start typing. Don't filter. Don't judge. Let it all out.
                </p>
              </div>

              <Textarea
                placeholder="I've been feeling overwhelmed because..."
                value={thoughts}
                onChange={(e) => setThoughts(e.target.value)}
                rows={8}
                className="text-base resize-none border-teal-200 focus:border-teal-400"
                disabled={isAnalyzing}
              />

              {error && (
                <p className="text-sm text-red-600">{error}</p>
              )}

              <Button
                onClick={analyzeThoughts}
                disabled={!thoughts.trim() || isAnalyzing}
                className="w-full bg-teal-600 hover:bg-teal-700"
                size="lg"
              >
                {isAnalyzing ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Finding clarity...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Get Clarity
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Results Section */}
        {result && (
          <div className="space-y-4">
            {/* Summary */}
            <Card className="border-teal-200 bg-teal-50">
              <CardContent className="p-4">
                <p className="text-teal-800">{result.summary}</p>
              </CardContent>
            </Card>

            {/* Categorized Thoughts */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium text-teal-800 mb-3">
                  What's on your mind
                </h3>
                <div className="space-y-3">
                  {result.categories.map((category, idx) => (
                    <div key={idx} className="bg-gray-50 rounded-lg p-3">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">
                        {category.name}
                      </h4>
                      <ul className="space-y-1">
                        {category.thoughts.map((thought, tIdx) => (
                          <li key={tIdx} className="text-sm text-gray-600 flex items-start gap-2">
                            <span className="text-teal-500 mt-1">•</span>
                            {thought}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Islamic Perspective */}
            <Card className="border-emerald-200 bg-emerald-50">
              <CardContent className="p-4">
                <h3 className="font-medium text-emerald-800 mb-2">
                  Islamic Perspective
                </h3>
                <p className="text-sm text-emerald-700 leading-relaxed">
                  {result.islamicPerspective}
                </p>
              </CardContent>
            </Card>

            {/* Sahaba Story */}
            {result.sahabaStory && (
              <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <BookOpen className="w-5 h-5 text-amber-700" />
                    <h3 className="font-medium text-amber-800">
                      From the Life of {result.sahabaStory.companion}
                    </h3>
                  </div>
                  <p className="text-sm font-medium text-amber-700 mb-2">
                    {result.sahabaStory.title}
                  </p>
                  <p className="text-sm text-amber-900 leading-relaxed mb-3">
                    {result.sahabaStory.story}
                  </p>
                  <div className="bg-amber-100 rounded-lg p-3">
                    <p className="text-sm text-amber-800 italic">
                      <span className="font-medium">Lesson:</span> {result.sahabaStory.lesson}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <Card>
              <CardContent className="p-4">
                <h3 className="font-medium text-teal-800 mb-3">
                  Actions you can take
                </h3>
                <div className="space-y-2">
                  {result.actions.map((action, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-3 p-2 rounded-lg bg-gray-50"
                    >
                      <span
                        className={`text-xs px-2 py-1 rounded font-medium ${getPriorityStyle(
                          action.priority
                        )}`}
                      >
                        {action.priority}
                      </span>
                      <span className="text-sm flex-1">{action.task}</span>
                      <CheckCircle2 className="w-5 h-5 text-gray-300" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Dua */}
            <Card className="border-teal-300 bg-gradient-to-b from-teal-50 to-white">
              <CardContent className="p-4 text-center">
                <h3 className="font-medium text-teal-800 mb-3">
                  Dua for you
                </h3>
                <p className="text-sm text-muted-foreground mb-2">
                  {result.dua.name}
                </p>
                <p className="text-xl arabic-text text-teal-800 my-4" dir="rtl">
                  {result.dua.arabic}
                </p>
                <p className="text-sm text-teal-700 italic">
                  "{result.dua.translation}"
                </p>
                {result.dua.context && (
                  <p className="text-xs text-muted-foreground mt-3 pt-3 border-t border-teal-100">
                    {result.dua.context}
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Follow-up Questions */}
            {result.followUpQuestions && result.followUpQuestions.length > 0 && (
              <Card className="border-indigo-200 bg-indigo-50">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageCircle className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-medium text-indigo-800">
                      Want to explore deeper?
                    </h3>
                  </div>
                  <div className="space-y-2">
                    {result.followUpQuestions.map((question, idx) => (
                      <button
                        key={idx}
                        onClick={() => askFollowUp(question)}
                        disabled={isAnalyzing}
                        className="w-full text-left p-3 rounded-lg bg-white border border-indigo-200 hover:border-indigo-400 hover:bg-indigo-50 transition-colors text-sm text-indigo-900 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                variant="outline"
                onClick={startFresh}
                className="flex-1"
              >
                <RefreshCw className="w-4 h-4 mr-2" />
                Start Fresh
              </Button>
            </div>
          </div>
        )}

        {/* Footer reminder - only when no result */}
        {!result && !isAnalyzing && (
          <p className="text-center text-xs text-muted-foreground">
            Your thoughts stay private. We use AI to help organize, not to store.
          </p>
        )}
      </main>
    </div>
  );
}

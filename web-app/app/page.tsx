"use client";

import { useEffect, useMemo, useState } from "react";

type AgentResponse = {
  solver: string;
  humanized: string;
  provider: string;
  elapsedMs: number;
};

const providers = [
  { value: "auto", label: "Auto" },
  { value: "openai", label: "OpenAI" },
  { value: "huggingface", label: "Hugging Face" },
];

export default function Home() {
  const [question, setQuestion] = useState("");
  const [provider, setProvider] = useState("auto");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [agentResponse, setAgentResponse] = useState<AgentResponse | null>(
    null,
  );
  const [showSolver, setShowSolver] = useState(false);
  const [showHumanized, setShowHumanized] = useState(false);

  useEffect(() => {
    setShowSolver(false);
    setShowHumanized(false);
  }, [agentResponse]);

  const isSubmitEnabled = useMemo(() => {
    return question.trim().length > 2 && !loading;
  }, [question, loading]);

  useEffect(() => {
    if (!agentResponse) return;
    const solverTimer = setTimeout(() => setShowSolver(true), 150);
    const humanTimer = setTimeout(() => setShowHumanized(true), 350);
    return () => {
      clearTimeout(solverTimer);
      clearTimeout(humanTimer);
    };
  }, [agentResponse]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isSubmitEnabled) return;
    setLoading(true);
    setError(null);
    setAgentResponse(null);

    try {
      const response = await fetch("/api/agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question,
          provider,
        }),
      });

      if (!response.ok) {
        const payload = await response.json().catch(() => null);
        throw new Error(
          payload?.error ?? `Unexpected error (${response.status})`,
        );
      }

      const payload: AgentResponse = await response.json();
      setAgentResponse(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-50 via-white to-zinc-100 px-6 py-16 text-zinc-900 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-950 dark:text-zinc-100">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <header className="space-y-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-4 py-1 text-xs font-medium uppercase tracking-wide text-zinc-500 dark:border-zinc-700/80 dark:bg-zinc-900 dark:text-zinc-400">
            Dual-Stage AI Agent
          </span>
          <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
            Solve precisely, then humanize the answer.
          </h1>
          <p className="text-lg text-zinc-600 dark:text-zinc-400">
            Enter any question and watch a solver model craft the response,
            before a second pass turns it into a natural, human-sounding reply.
          </p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-2xl border border-zinc-200 bg-white/80 p-6 shadow-lg shadow-zinc-200/40 backdrop-blur-sm dark:border-zinc-800 dark:bg-zinc-900/60 dark:shadow-black/30"
        >
          <div className="space-y-2">
            <label
              htmlFor="question"
              className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400"
            >
              Question
            </label>
            <textarea
              id="question"
              required
              rows={4}
              value={question}
              onChange={(event) => setQuestion(event.target.value)}
              placeholder="مثلاً: چطور یک صفحهٔ فرود ساده با Next.js بسازم؟"
              className="w-full rounded-xl border border-zinc-200 bg-white px-4 py-3 text-base leading-relaxed text-zinc-900 shadow-sm transition focus:border-black focus:outline-none focus:ring-2 focus:ring-black/10 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-white dark:focus:ring-white/10"
            />
          </div>

          <div className="flex flex-wrap gap-4">
            {providers.map((item) => (
              <button
                key={item.value}
                type="button"
                className={[
                  "flex-1 rounded-xl border px-4 py-2 text-sm font-medium transition",
                  provider === item.value
                    ? "border-black bg-black text-white shadow-lg dark:border-white dark:bg-white dark:text-black"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400 dark:hover:border-zinc-500 dark:hover:text-zinc-100",
                ].join(" ")}
                onClick={() => setProvider(item.value)}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center justify-between gap-4">
            {error && (
              <p className="text-sm font-medium text-rose-600 dark:text-rose-400">
                {error}
              </p>
            )}
            {agentResponse && (
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Powered by {agentResponse.provider} ·{" "}
                {(agentResponse.elapsedMs / 1000).toFixed(1)}s
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!isSubmitEnabled}
            className={[
              "w-full rounded-xl bg-gradient-to-r from-black to-zinc-800 px-6 py-3 text-base font-semibold text-white transition hover:from-zinc-900 hover:to-black focus:outline-none focus:ring-2 focus:ring-black/20 disabled:cursor-not-allowed disabled:opacity-60 dark:from-white dark:to-zinc-200 dark:text-black dark:hover:from-zinc-100 dark:hover:to-white dark:focus:ring-white/20",
            ].join(" ")}
          >
            {loading ? "Generating..." : "Run Agent"}
          </button>
        </form>

        {agentResponse && (
          <section className="space-y-4">
            <div className="rounded-2xl border border-zinc-200 bg-white/90 p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900/80">
              <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                Step-by-step output
              </h2>
              <div className="mt-4 space-y-6">
                <div
                  className={[
                    "transition-opacity duration-500",
                    showSolver ? "opacity-100" : "opacity-0",
                  ].join(" ")}
                >
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Solver
                  </h3>
                  <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-sm leading-relaxed text-zinc-700 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200">
                    {agentResponse.solver}
                  </p>
                </div>
                <div
                  className={[
                    "transition-opacity duration-500",
                    showHumanized ? "opacity-100" : "opacity-0",
                  ].join(" ")}
                >
                  <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
                    Humanized
                  </h3>
                  <p className="rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-3 text-base leading-relaxed text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
                    {agentResponse.humanized}
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

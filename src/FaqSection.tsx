import { useRef, useState } from "react";
import {
  ArrowUp,
  ArrowUpRight,
  Plus,
  MessageCircleQuestion,
} from "lucide-react";
import { faq, faqPrompt, retrieve } from "./faq.mjs";

type Reply = { sources: number[]; answer?: string };
type BrowserModel = {
  availability(): Promise<string>;
  create(options: {
    signal: AbortSignal;
    initialPrompts: { role: "system"; content: string }[];
  }): Promise<{
    prompt(question: string, options: { signal: AbortSignal }): Promise<string>;
    destroy(): void;
  }>;
};

async function answerQuestion(query: string): Promise<Reply> {
  const sources = retrieve(query);
  if (!sources.length) return { sources };
  const model = (window as Window & { LanguageModel?: BrowserModel })
    .LanguageModel;
  const signal = AbortSignal.timeout(9500);
  try {
    // Only use an already installed model. Never trigger a model download.
    if (model && (await model.availability()) === "available") {
      const session = await model.create({
        signal,
        initialPrompts: [{ role: "system", content: faqPrompt(sources) }],
      });
      try {
        const answer = (await session.prompt(query, { signal })).trim();
        if (/^UNKNOWN\b/i.test(answer)) return { sources: [] };
        if (answer && answer.length < 1000) return { sources, answer };
      } finally {
        session.destroy();
      }
    }
  } catch {
    if (signal.aborted) return { sources };
  }
  const response = await fetch("/api/faq", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question: query }),
    signal,
  });
  if (!response.ok) return { sources };
  const data: Reply = await response.json();
  if (
    !Array.isArray(data.sources) ||
    !data.sources.every((id) => Number.isInteger(id) && faq[id])
  )
    return { sources };
  return data;
}
const suggestions = [
  "How much will it cost?",
  "How long will it take?",
  "Can I sell online?",
];

export function Faq({ onContact }: { onContact: () => void }) {
  const [question, setQuestion] = useState("");
  const [reply, setReply] = useState<Reply>();
  const [busy, setBusy] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const list = useRef<HTMLDivElement>(null);

  async function ask(text: string) {
    const query = text.trim();
    if (!query || busy) return;
    setQuestion(query);
    setBusy(true);
    setReply(undefined);
    try {
      setReply(await answerQuestion(query));
    } catch {
      setReply({ sources: retrieve(query) });
    } finally {
      setBusy(false);
    }
  }

  function showSource(id: number) {
    setExpanded(true);
    requestAnimationFrame(() => {
      const item = list.current?.querySelectorAll("details")[id];
      if (!item) return;
      item.open = true;
      item.querySelector("summary")?.focus({ preventScroll: true });
      item.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <section id="faq" className="band ice" aria-labelledby="faq-title">
      <div className="wrap">
        <div className="heading">
          <span className="pill">FAQs</span>
          <h2 id="faq-title">Questions before we get started?</h2>
        </div>
        <div className="faq-layout">
          <div className="faq-assistant">
            <MessageCircleQuestion aria-hidden="true" size={30} />
            <h3>Ask NA TECH</h3>
            <p>
              Ask about your project, from the first quote to support after
              launch.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                void ask(question);
              }}
            >
              <input
                aria-label="Ask a question"
                placeholder="Type your question…"
                value={question}
                disabled={busy}
                maxLength={360}
                required
                autoComplete="off"
                onChange={(e) => {
                  setQuestion(e.target.value);
                  setReply(undefined);
                }}
              />
              <button
                className="round"
                type="submit"
                aria-label="Ask NA TECH"
                disabled={busy || !question.trim()}
              >
                <ArrowUp />
              </button>
            </form>
            <small>
              Questions may be processed by AI. Leave out personal details.
            </small>
            <div aria-live="polite" aria-atomic="true">
              {busy && <p>Checking our FAQs…</p>}
              {reply &&
                (reply.sources.length ? (
                  <div className="faq-reply">
                    <strong>
                      {reply.answer ? "AI answer" : "From our FAQs"}
                    </strong>
                    {reply.answer ? (
                      <p>{reply.answer}</p>
                    ) : (
                      reply.sources.map((id) => (
                        <p key={id}>{faq[id].answer}</p>
                      ))
                    )}
                    {reply.sources.map((id) => (
                      <button key={id} onClick={() => showSource(id)}>
                        {faq[id].question}
                        <ArrowUpRight size={16} />
                      </button>
                    ))}
                  </div>
                ) : (
                  <p>
                    I couldn’t find that in our FAQs. Ask our team for a more
                    specific answer.
                  </p>
                ))}
            </div>
            {!reply && !busy && (
              <div className="faq-suggestions">
                {suggestions.map((q) => (
                  <button key={q} onClick={() => ask(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}
            <button className="faq-contact" onClick={onContact}>
              Ask our team <ArrowUpRight size={18} />
            </button>
          </div>
          <div ref={list} id="faq-list">
            {faq.map(({ question: q, answer }, i) => (
              <details name="faq" key={q} hidden={!expanded && i >= 7}>
                <summary>
                  {q}
                  <Plus size={20} />
                </summary>
                <p>{answer}</p>
              </details>
            ))}
            <button
              className="link"
              aria-controls="faq-list"
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              {expanded
                ? "Show fewer questions"
                : `View all ${faq.length} questions`}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

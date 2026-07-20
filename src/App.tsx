import { useCallback, useEffect, useRef, useState } from "react";
import type { Analysis, Phase, Provider, UploadedDoc, UserContext } from "./types";
import { DEFAULT_MODELS, describeError, runAnalysis } from "./lib/providers";
import { DEMO_ANALYSIS } from "./lib/demo";
import { Results } from "./components/Results";
import { Doodles } from "./components/Doodles";

const KEY_STORAGE = "trajectory.key";
const MAX_TOTAL_BYTES = 24 * 1024 * 1024; // stay under the 32MB request cap after base64 overhead

function loadSavedKey(): { provider: Provider; key: string } | null {
  const raw = localStorage.getItem(KEY_STORAGE);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const saved = useRef(loadSavedKey());
  const [provider, setProvider] = useState<Provider>(saved.current?.provider ?? "anthropic");
  const [apiKey, setApiKey] = useState(saved.current?.key ?? "");
  const [remember, setRemember] = useState(saved.current !== null);
  const [model, setModel] = useState(DEFAULT_MODELS[saved.current?.provider ?? "anthropic"]);
  const [docs, setDocs] = useState<UploadedDoc[]>([]);
  const [ctx, setCtx] = useState<UserContext>({ currentAge: "", extraNotes: "" });
  const [phase, setPhase] = useState<Phase>(() =>
    new URLSearchParams(window.location.search).has("demo")
      ? { kind: "done", analysis: DEMO_ANALYSIS }
      : { kind: "idle" },
  );
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    if (remember && apiKey) {
      localStorage.setItem(KEY_STORAGE, JSON.stringify({ provider, key: apiKey }));
    } else {
      localStorage.removeItem(KEY_STORAGE);
    }
  }, [remember, apiKey, provider]);

  const switchProvider = (p: Provider) => {
    setProvider(p);
    setModel(DEFAULT_MODELS[p]);
  };

  const addFiles = useCallback(async (files: FileList | File[]) => {
    const pdfs = Array.from(files).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
    );
    const loaded = await Promise.all(
      pdfs.map(
        (f) =>
          new Promise<UploadedDoc>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
              const url = reader.result as string;
              resolve({
                name: f.name,
                sizeBytes: f.size,
                base64: url.slice(url.indexOf(",") + 1),
              });
            };
            reader.onerror = () => reject(reader.error);
            reader.readAsDataURL(f);
          }),
      ),
    );
    setDocs((prev) => {
      const merged = [...prev];
      for (const doc of loaded) {
        if (!merged.some((d) => d.name === doc.name && d.sizeBytes === doc.sizeBytes)) {
          merged.push(doc);
        }
      }
      return merged;
    });
  }, []);

  const totalBytes = docs.reduce((s, d) => s + d.sizeBytes, 0);
  const tooBig = totalBytes > MAX_TOTAL_BYTES;
  const canRun =
    apiKey.trim().length > 0 && docs.length > 0 && !tooBig && phase.kind !== "running";

  async function analyze() {
    if (!canRun) return;
    setPhase({ kind: "running", streamedChars: 0 });
    try {
      const analysis: Analysis = await runAnalysis({
        provider,
        apiKey: apiKey.trim(),
        model: model.trim() || DEFAULT_MODELS[provider],
        docs,
        ctx,
        onProgress: (streamedChars) => setPhase({ kind: "running", streamedChars }),
      });
      setPhase({ kind: "done", analysis });
    } catch (err) {
      setPhase({ kind: "error", message: describeError(err) });
    }
  }

  return (
    <div className="app">
      <Doodles />
      <header>
        <h1 className="wordmark">Trajectory</h1>
        <p className="tagline">
          Greetings, fellow ambitionists! This is a BYOK app. Meaning, you bring your own API key for the AI provider of your choice. It stores your key on your browser(I don't have access to it) and sends your documents directly to the AI provider(I don't have access to them either! Nuts!). Help it make sense of your financial situation by providing it as much information as possible. Although, this no way constitutes financial advice, it is an educational tool to help you understand your financial situation better. By using this app, you pinky promise that you will not hold me responsible for any financial decisions you make based on the analysis provided by this app. I am not a financial advisor, and the information provided is for educational purposes only. 
        </p>
      </header>

      <section className="card setup">
        <h2>1 · Your API key</h2>
        <p className="hint">
          Bring your own key. It stays in this browser and requests go directly to{" "}
          {provider === "anthropic" ? "Anthropic" : "OpenAI"}, no server in between.
        </p>
        <div className="provider-row" role="radiogroup" aria-label="Provider">
          <button
            className={provider === "anthropic" ? "seg active" : "seg"}
            onClick={() => switchProvider("anthropic")}
          >
            Claude
          </button>
          <button
            className={provider === "openai" ? "seg active" : "seg"}
            onClick={() => switchProvider("openai")}
          >
            GPT
          </button>
        </div>
        <div className="key-row">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder={provider === "anthropic" ? "sk-ant-…" : "sk-…"}
            aria-label="API key"
            autoComplete="off"
          />
          <input
            type="text"
            className="model-input"
            value={model}
            onChange={(e) => setModel(e.target.value)}
            aria-label="Model"
            title="Model"
          />
        </div>
        <label className="remember">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          Remember key on this device (stored unencrypted in localStorage — don't use on
          shared computers)
        </label>
      </section>

      <section className="card setup">
        <h2>2 · Your documents</h2>
        <div
          className={dragOver ? "dropzone over" : "dropzone"}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            void addFiles(e.dataTransfer.files);
          }}
        >
          <p>
            Drop PDFs here — bank & credit card statements, pay stubs, mortgage,
            insurance, brokerage statements…
          </p>
          <label className="file-btn">
            Choose files
            <input
              type="file"
              accept="application/pdf"
              multiple
              hidden
              onChange={(e) => {
                if (e.target.files) void addFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        {docs.length > 0 && (
          <ul className="doc-list">
            {docs.map((d) => (
              <li key={`${d.name}-${d.sizeBytes}`}>
                <span className="doc-name">{d.name}</span>
                <span className="doc-size">{(d.sizeBytes / 1024 / 1024).toFixed(1)} MB</span>
                <button
                  className="doc-remove"
                  aria-label={`Remove ${d.name}`}
                  onClick={() =>
                    setDocs((prev) =>
                      prev.filter((x) => !(x.name === d.name && x.sizeBytes === d.sizeBytes)),
                    )
                  }
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
        {tooBig && (
          <p className="warn">
            Total {(totalBytes / 1024 / 1024).toFixed(0)} MB exceeds the ~24 MB limit —
            remove some files.
          </p>
        )}
        <div className="ctx-row">
          <input
            type="text"
            inputMode="numeric"
            placeholder="Your age (optional)"
            value={ctx.currentAge}
            onChange={(e) => setCtx({ ...ctx, currentAge: e.target.value })}
            aria-label="Your age"
          />
          <input
            type="text"
            placeholder="Anything else the analysis should know? (optional)"
            value={ctx.extraNotes}
            onChange={(e) => setCtx({ ...ctx, extraNotes: e.target.value })}
            aria-label="Additional context"
          />
        </div>
      </section>

      <div className="run-row">
        <button className="run" disabled={!canRun} onClick={() => void analyze()}>
          {phase.kind === "running" ? "Analyzing…" : "Run the analysis"}
        </button>
        {phase.kind === "running" && (
          <span className="progress" role="status">
            {phase.streamedChars === 0
              ? "Reading your documents…"
              : `Writing analysis… ${Math.round(phase.streamedChars / 1024)} KB`}
          </span>
        )}
      </div>

      {phase.kind === "error" && (
        <div className="card error" role="alert">
          <strong>Something went wrong.</strong> {phase.message}
        </div>
      )}

      {phase.kind === "done" && <Results analysis={phase.analysis} />}

      <footer>
        <p>
          Trajectory runs entirely in your browser. Documents are sent only to the AI
          provider you chose, under your own key. Educational tool — not financial
          advice.
        </p>
      </footer>
    </div>
  );
}

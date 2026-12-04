import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Clipboard,
  Ellipsis,
  FileSearch,
  Image,
  Link2,
  Megaphone,
  MessageSquareText,
  OctagonX,
  RefreshCw,
  Shield,
  ShieldCheck,
  TriangleAlert,
  UploadCloud,
  X,
} from "lucide-react";
import {
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export type AnalysisKind = "message" | "url" | "screenshot";
export type AnalysisRisk = "dangerous" | "suspicious" | "safe";

export type AnalysisRequest = {
  kind: AnalysisKind;
  content: string;
  imageUrl?: string;
};

export type OverlayResult = {
  id: string;
  risk: AnalysisRisk;
  score: number;
  title: string;
  scamType: string;
  content: string;
  kind: AnalysisKind;
  timestamp: string;
  flags: { title: string; detail: string }[];
  signals: { label: string; value: number }[];
  advice: string[];
};

type Props = {
  request?: AnalysisRequest;
  initialResult?: OverlayResult;
  createResult: (request: AnalysisRequest) => OverlayResult;
  onSave: (result: OverlayResult) => void;
  onClose: () => void;
  onExitResult: (result: OverlayResult) => void;
  onBackground: (request: AnalysisRequest) => void;
  onReport: (result: OverlayResult) => void;
  onViewHistory: () => void;
  toast: (message: string) => void;
};

function riskInfo(risk: AnalysisRisk) {
  return {
    dangerous: { label: "Dangerous", Icon: OctagonX },
    suspicious: { label: "Suspicious", Icon: AlertTriangle },
    safe: { label: "Safe", Icon: CheckCircle2 },
  }[risk];
}

export function OverlayTopBar({
  title,
  onExit,
  closeRef,
}: {
  title?: string;
  onExit: () => void;
  closeRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <header className="analysis-overlay-topbar">
      <div className="overlay-brand">
        <img className="overlay-brand-logo" src="/safemate-logo.png" alt="SafeMate" />
      </div>
      {title && <strong>{title}</strong>}
      <button ref={closeRef} onClick={onExit} aria-label="Close">
        <X size={22} />
      </button>
    </header>
  );
}

function AnalysisPreview({ request }: { request: AnalysisRequest }) {
  return (
    <div className={`analysis-preview ${request.kind}`}>
      {request.imageUrl ? (
        <img src={request.imageUrl} alt="Screenshot being analyzed" />
      ) : (
        <span>
          {request.kind === "url" ? <Link2 size={17} /> : <MessageSquareText size={17} />}
        </span>
      )}
      <p>{request.content}</p>
    </div>
  );
}

export function AnalyzingView({
  request,
  progress,
  completed,
}: {
  request: AnalysisRequest;
  progress: number;
  completed: number;
}) {
  const steps =
    request.kind === "screenshot"
      ? [
          "Extracting text (OCR)",
          "Checking scam patterns",
          "Running AI classifier",
          "Scanning link reputation",
        ]
      : ["Checking scam patterns", "Running AI classifier", "Scanning link reputation"];
  return (
    <div className="focused-analyzing-view">
      <div className="overlay-scanner">
        <Shield size={38} />
        <i />
        <i />
      </div>
      <h1>Analyzing...</h1>
      <AnalysisPreview request={request} />
      <div className="overlay-progress">
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="overlay-step-list">
        {steps.map((step, index) => (
          <div
            key={step}
            className={index < completed ? "done" : index === completed ? "current" : ""}
          >
            <span>{index < completed ? <Check size={15} /> : index + 1}</span>
            <strong>{step}</strong>
            <small>
              {index < completed ? "Complete" : index === completed ? "Checking now…" : "Waiting"}
            </small>
          </div>
        ))}
      </div>
    </div>
  );
}

function OverlayGauge({ result }: { result: OverlayResult }) {
  const radius = 57;
  const circumference = Math.PI * 2 * radius;
  return (
    <div className={`overlay-risk-gauge ${result.risk}`}>
      <svg viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} />
        <circle
          className="value"
          cx="70"
          cy="70"
          r={radius}
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (result.score / 100) * circumference}
        />
      </svg>
      <div>
        <strong>{result.score}</strong>
        <span>Risk score</span>
      </div>
    </div>
  );
}

function HighlightedMessage({ result }: { result: OverlayResult }) {
  const regex =
    result.risk === "dangerous"
      ? /(urgent|bank|verify|otp|account|http\S+|ធនាគារ|ចុចតំណ)/gi
      : result.risk === "suspicious"
        ? /(winner|prize|free|offer|រង្វាន់|ឈ្នះ)/gi
        : /($a)/g;
  const parts = result.content.split(regex);
  return (
    <>
      {parts.map((part, index) =>
        regex.test(part) ? <mark key={`${part}-${index}`}>{part}</mark> : part,
      )}
    </>
  );
}

function OverlaySignal({
  label,
  value,
  risk,
}: {
  label: string;
  value: number;
  risk: AnalysisRisk;
}) {
  return (
    <div className="overlay-signal">
      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <i>
        <span className={risk} style={{ width: `${value}%` }} />
      </i>
    </div>
  );
}

export function ResultView({ result }: { result: OverlayResult }) {
  const { Icon, label } = riskInfo(result.risk);
  return (
    <div className="overlay-result-view">
      <section className={`overlay-verdict ${result.risk}`}>
        <OverlayGauge result={result} />
        <div>
          <span className={`risk-badge ${result.risk}`}>
            <Icon size={14} /> {label}
          </span>
          <h1>{result.title}</h1>
          <span className="type-chip">
            Scam type · <strong>{result.scamType}</strong>
          </span>
        </div>
      </section>
      <section className="overlay-result-section">
        <h2>
          <TriangleAlert size={18} />{" "}
          {result.risk === "safe" ? "What we found" : "Why we flagged it"}
        </h2>
        <div className="overlay-flags">
          {result.flags.map((flag) => (
            <article key={flag.title}>
              <span className={`flag-icon ${result.risk}`}>
                {result.risk === "safe" ? <Check size={16} /> : <TriangleAlert size={16} />}
              </span>
              <div>
                <strong>{flag.title}</strong>
                <p>{flag.detail}</p>
              </div>
            </article>
          ))}
        </div>
        <blockquote>
          “<HighlightedMessage result={result} />”
        </blockquote>
      </section>
      <section className="overlay-result-section">
        <h2>
          <FileSearch size={18} /> How we decided
        </h2>
        <div className="overlay-signals">
          {result.signals.map((signal) => (
            <OverlaySignal key={signal.label} {...signal} risk={result.risk} />
          ))}
        </div>
      </section>
      <section className="overlay-result-section">
        <h2>
          <ShieldCheck size={18} /> What you should do
        </h2>
        <ul>
          {result.advice.map((item) => (
            <li key={item}>
              <Check size={15} /> {item}
            </li>
          ))}
        </ul>
      </section>
      <p className="overlay-disclaimer">
        <AlertTriangle size={14} /> This is an automated assessment and may not be 100% accurate.
      </p>
    </div>
  );
}

export function ConfirmStopDialog({ onKeep, onStop }: { onKeep: () => void; onStop: () => void }) {
  return (
    <div className="confirm-stop-backdrop">
      <section className="confirm-stop-dialog" role="alertdialog" aria-modal="true">
        <span>
          <Shield size={24} />
        </span>
        <h2>Stop analyzing?</h2>
        <p>Your check can continue while you use the rest of SafeMate.</p>
        <button className="button primary" onClick={onKeep}>
          Keep analyzing in background
        </button>
        <button className="button secondary" onClick={onStop}>
          Stop
        </button>
      </section>
    </div>
  );
}

export function ResultActionBar({
  result,
  onAnother,
  onReport,
  onViewHistory,
  toast,
}: {
  result: OverlayResult;
  onAnother: () => void;
  onReport: () => void;
  onViewHistory: () => void;
  toast: (message: string) => void;
}) {
  const [more, setMore] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(
        `SafeMate: ${result.title} (${result.score}/100) — ${result.scamType}`,
      );
    } catch {
      // Clipboard permissions may be unavailable in an embedded preview.
    }
    setMore(false);
    toast("Report copied");
  };
  return (
    <footer className="result-action-bar">
      <div className="saved-history-note">
        <span>
          <CheckCircle2 size={13} /> Saved to history
        </span>
        <button onClick={onViewHistory}>View in History</button>
      </div>
      <div>
        <button className="button primary" onClick={onAnother}>
          <RefreshCw size={16} /> Analyze another
        </button>
        <button className="button secondary" onClick={onReport}>
          <Megaphone size={16} /> Report as scam
        </button>
        <div className="overlay-more">
          <button
            className="button secondary"
            aria-label="More actions"
            onClick={() => setMore(!more)}
          >
            <Ellipsis size={18} />
          </button>
          {more && (
            <div>
              <button onClick={copy}>
                <Clipboard size={14} /> Copy report
              </button>
              <button
                onClick={() => {
                  setMore(false);
                  toast("Saved to history");
                }}
              >
                <CheckCircle2 size={14} /> Save to history
              </button>
            </div>
          )}
        </div>
      </div>
    </footer>
  );
}

export function ErrorState({ onRetry, onClose }: { onRetry: () => void; onClose: () => void }) {
  return (
    <div className="overlay-error-state">
      <span>
        <AlertTriangle size={30} />
      </span>
      <h1>Something went wrong</h1>
      <p>We couldn’t complete this check. Your content has not been saved.</p>
      <div>
        <button className="button primary" onClick={onRetry}>
          Try again
        </button>
        <button className="button secondary" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
}

function OverlayInput({ onAnalyze }: { onAnalyze: (request: AnalysisRequest) => void }) {
  const [tab, setTab] = useState<AnalysisKind>("message");
  const [value, setValue] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const selectFile = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
    setValue(file.name);
  };
  return (
    <div className="overlay-input-view">
      <h1>Analyze another</h1>
      <p>Choose what you want SafeMate to check.</p>
      <div className="overlay-input-card">
        <div className="tabs">
          {[
            ["message", MessageSquareText, "Message"],
            ["url", Link2, "URL"],
            ["screenshot", Image, "Screenshot"],
          ].map(([id, Icon, label]) => (
            <button
              key={id as string}
              className={tab === id ? "active" : ""}
              onClick={() => {
                setTab(id as AnalysisKind);
                setValue("");
              }}
            >
              <Icon size={17} /> {label as string}
            </button>
          ))}
        </div>
        {tab === "message" && (
          <textarea
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="Paste the suspicious message here..."
          />
        )}
        {tab === "url" && (
          <label>
            <Link2 size={18} />
            <input
              value={value}
              onChange={(event) => setValue(event.target.value)}
              placeholder="https://..."
            />
          </label>
        )}
        {tab === "screenshot" && (
          <label className="overlay-upload">
            <input
              type="file"
              accept="image/*"
              onChange={(event) => selectFile(event.target.files?.[0])}
            />
            {imageUrl ? <img src={imageUrl} alt="Screenshot preview" /> : <UploadCloud size={27} />}
            <strong>{value || "Upload screenshot"}</strong>
          </label>
        )}
        <button
          className="button primary"
          disabled={!value}
          onClick={() => onAnalyze({ kind: tab, content: value, imageUrl })}
        >
          Analyze
        </button>
      </div>
    </div>
  );
}

export function BackgroundResultToast({
  message,
  actionLabel,
  onAction,
  onDismiss,
}: {
  message: string;
  actionLabel: string;
  onAction: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="background-result-toast" role="status">
      <CheckCircle2 size={18} />
      <strong>{message}</strong>
      <button onClick={onAction}>{actionLabel}</button>
      <button aria-label="Close" onClick={onDismiss}>
        <X size={15} />
      </button>
    </div>
  );
}

export function AnalyzeOverlay({
  request: initialRequest,
  initialResult,
  createResult,
  onSave,
  onClose,
  onExitResult,
  onBackground,
  onReport,
  onViewHistory,
  toast,
}: Props) {
  const [request, setRequest] = useState<AnalysisRequest | undefined>(initialRequest);
  const [result, setResult] = useState<OverlayResult | undefined>(initialResult);
  const [phase, setPhase] = useState<"analyzing" | "result" | "input" | "error">(
    initialResult ? "result" : initialRequest ? "analyzing" : "input",
  );
  const [progress, setProgress] = useState(initialResult ? 100 : 5);
  const [completed, setCompleted] = useState(0);
  const [confirmStop, setConfirmStop] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const phaseRef = useRef(phase);
  const resultRef = useRef(result);
  const historyActive = useRef(false);
  const ignorePop = useRef(false);
  const afterHistory = useRef<(() => void) | undefined>(undefined);
  const overlayRef = useRef<HTMLDivElement>(null);

  phaseRef.current = phase;
  resultRef.current = result;

  const releaseHistory = (after?: () => void) => {
    if (historyActive.current && window.history.state?.safemateAnalysisOverlay) {
      ignorePop.current = true;
      historyActive.current = false;
      afterHistory.current = after;
      window.history.back();
    } else {
      after?.();
    }
  };

  const close = () => {
    releaseHistory(onClose);
  };

  const requestExit = () => {
    if (phaseRef.current === "analyzing") {
      setConfirmStop(true);
      return;
    }
    const currentResult = resultRef.current;
    if (phaseRef.current === "result" && currentResult) onExitResult(currentResult);
    close();
  };

  useEffect(() => {
    const scrollY = window.scrollY;
    const previous = {
      overflow: document.body.style.overflow,
      position: document.body.style.position,
      top: document.body.style.top,
      width: document.body.style.width,
    };
    document.body.classList.add("analysis-overlay-open");
    document.body.style.overflow = "hidden";
    document.body.style.position = "fixed";
    document.body.style.top = `-${scrollY}px`;
    document.body.style.width = "100%";
    window.history.pushState(
      { ...window.history.state, safemateAnalysisOverlay: true },
      "",
      window.location.href,
    );
    historyActive.current = true;
    const onPop = () => {
      if (ignorePop.current) {
        ignorePop.current = false;
        const callback = afterHistory.current;
        afterHistory.current = undefined;
        callback?.();
        return;
      }
      historyActive.current = false;
      requestExit();
    };
    window.addEventListener("popstate", onPop);
    window.setTimeout(() => closeRef.current?.focus(), 20);
    return () => {
      window.removeEventListener("popstate", onPop);
      document.body.classList.remove("analysis-overlay-open");
      document.body.style.overflow = previous.overflow;
      document.body.style.position = previous.position;
      document.body.style.top = previous.top;
      document.body.style.width = previous.width;
      window.scrollTo(0, scrollY);
    };
  }, []);

  useEffect(() => {
    if (phase !== "analyzing" || !request) return;
    setProgress(6);
    setCompleted(0);
    const stepCount = request.kind === "screenshot" ? 4 : 3;
    const timers = Array.from({ length: stepCount }, (_, index) =>
      window.setTimeout(
        () => {
          setCompleted(index + 1);
          setProgress(Math.round(((index + 1) / stepCount) * 94));
        },
        480 + index * 520,
      ),
    );
    const finish = window.setTimeout(
      () => {
        try {
          const next = createResult(request);
          onSave(next);
          setResult(next);
          setProgress(100);
          setPhase("result");
        } catch {
          setPhase("error");
        }
      },
      480 + stepCount * 520,
    );
    return () => {
      timers.forEach(window.clearTimeout);
      window.clearTimeout(finish);
    };
  }, [phase, request]);

  useEffect(() => {
    if (!confirmStop) return;
    window.setTimeout(
      () =>
        overlayRef.current
          ?.querySelector<HTMLButtonElement>(".confirm-stop-dialog .primary")
          ?.focus(),
      20,
    );
  }, [confirmStop]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      requestExit();
      return;
    }
    if (event.key !== "Tab") return;
    const focusRoot = confirmStop
      ? overlayRef.current?.querySelector<HTMLElement>(".confirm-stop-dialog")
      : overlayRef.current;
    const items = Array.from(
      focusRoot?.querySelectorAll<HTMLElement>(
        "button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [href]",
      ) ?? [],
    ).filter((item) => item.offsetParent !== null);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement as HTMLElement);
    const next = (current + (event.shiftKey ? -1 : 1) + items.length) % items.length;
    event.preventDefault();
    items[next]?.focus();
  };

  const retry = () => {
    setCompleted(0);
    setProgress(5);
    setPhase("analyzing");
  };

  return (
    <div
      ref={overlayRef}
      className="analyze-overlay"
      role="dialog"
      aria-modal="true"
      onKeyDown={onKeyDown}
    >
      <OverlayTopBar
        title={phase === "result" ? "Result" : undefined}
        onExit={requestExit}
        closeRef={closeRef}
      />
      <main className={`analysis-overlay-content ${phase}`}>
        {phase === "analyzing" && request && (
          <AnalyzingView request={request} progress={progress} completed={completed} />
        )}
        {phase === "result" && result && <ResultView result={result} />}
        {phase === "input" && (
          <OverlayInput
            onAnalyze={(next) => {
              setRequest(next);
              setResult(undefined);
              setPhase("analyzing");
            }}
          />
        )}
        {phase === "error" && <ErrorState onRetry={retry} onClose={close} />}
      </main>
      {phase === "result" && result && (
        <ResultActionBar
          result={result}
          onAnother={() => {
            setRequest(undefined);
            setResult(undefined);
            setPhase("input");
          }}
          onReport={() => releaseHistory(() => onReport(result))}
          onViewHistory={() => releaseHistory(onViewHistory)}
          toast={toast}
        />
      )}
      {confirmStop && request && (
        <ConfirmStopDialog
          onKeep={() => {
            setConfirmStop(false);
            onBackground(request);
            close();
          }}
          onStop={() => {
            setConfirmStop(false);
            close();
          }}
        />
      )}
    </div>
  );
}

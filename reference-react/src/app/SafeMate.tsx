import {
  AlertTriangle,
  ArrowRight,
  BadgeDollarSign,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleUserRound,
  Clipboard,
  Clock3,
  ExternalLink,
  FileSearch,
  Gift,
  Globe2,
  HeartHandshake,
  History,
  Image,
  Info,
  Landmark,
  Link2,
  LockKeyhole,
  Menu,
  MessageSquareText,
  Moon,
  OctagonX,
  RefreshCw,
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Sun,
  Trash2,
  TriangleAlert,
  UploadCloud,
  UsersRound,
  UserRoundSearch,
  X,
} from "lucide-react";
import {
  createContext,
  type DragEvent,
  type ReactNode,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate, useParams } from "react-router";
import {
  AnalyzeOverlay,
  type AnalysisRequest,
  BackgroundResultToast,
  type OverlayResult,
} from "./AnalysisOverlay";
import { useLanguage } from "./I18n";
import { FAB } from "./QuickActions";
import { useTheme } from "./Theme";

export type Risk = "dangerous" | "suspicious" | "safe";
type InputKind = "message" | "url" | "screenshot";

type CheckResult = {
  id: string;
  risk: Risk;
  score: number;
  title: string;
  scamType: string;
  content: string;
  kind: InputKind;
  timestamp: string;
  flags: { title: string; detail: string }[];
  signals: { label: string; value: number }[];
  advice: string[];
};

const dangerousMessage =
  "URGENT: Your bank account has been suspended. Verify now at http://abc-bank-secure.xyz or it will be closed in 24h.";

const samples: CheckResult[] = [
  makeResult(dangerousMessage, "message", "dangerous", "Today, 10:42 AM", "sample-1"),
  makeResult(
    "Congratulations! You are our lucky winner. Claim your free prize today.",
    "message",
    "suspicious",
    "Today, 9:18 AM",
    "sample-2",
  ),
  makeResult("https://www.google.com/security", "url", "safe", "Yesterday, 6:05 PM", "sample-3"),
  makeResult(
    "Earn $5,000 weekly from home. Limited positions—apply now!",
    "message",
    "suspicious",
    "Yesterday, 2:31 PM",
    "sample-4",
  ),
  makeResult("https://bit.ly/secure-login-now", "url", "dangerous", "May 18, 11:20 AM", "sample-5"),
  makeResult(
    "Dinner is at 7. See you at the usual place!",
    "message",
    "safe",
    "May 17, 7:46 PM",
    "sample-6",
  ),
  makeResult(
    "ធនាគារ៖ គណនីរបស់អ្នកត្រូវបានផ្អាក។ សូមចុចតំណ និងបញ្ចូល OTP ឥឡូវនេះ។",
    "message",
    "dangerous",
    "Today, 8:15 AM",
    "sample-km-1",
  ),
  makeResult(
    "អបអរសាទរ! អ្នកបានឈ្នះរង្វាន់ទូរសព្ទថ្មី។ សូមបង់ថ្លៃដឹកជញ្ជូន។",
    "message",
    "suspicious",
    "Yesterday, 3:40 PM",
    "sample-km-2",
  ),
  makeResult("សួស្តី! យើងជួបគ្នានៅម៉ោង 7 ល្ងាចដូចធម្មតា។", "message", "safe", "May 16, 6:20 PM", "sample-km-3"),
];

function classify(content: string, kind: InputKind): Risk {
  const text = content.toLowerCase();
  if (kind === "screenshot") return "dangerous";
  if (kind === "url") {
    if (text.includes("google.com") || text.includes("wikipedia.org")) return "safe";
    if (/bit\.ly|free|login|\.xyz|\.top|\.click/.test(text)) return "dangerous";
    return "suspicious";
  }
  if (/verify|account suspended|otp|bank|bit\.ly|urgent|click here|ធនាគារ|ចុចតំណ/.test(text))
    return "dangerous";
  if (/congratulations|winner|prize|free|limited offer|រង្វាន់|ឈ្នះ|ការងារ/.test(text))
    return "suspicious";
  return "safe";
}

function makeResult(
  content: string,
  kind: InputKind,
  forcedRisk?: Risk,
  timestamp = "Just now",
  id: string = crypto.randomUUID(),
): CheckResult {
  const risk = forcedRisk ?? classify(content, kind);
  const defaults = {
    dangerous: {
      score: 92,
      title: "Likely a scam",
      scamType: kind === "url" ? "Phishing link" : "Bank phishing",
      flags: [
        {
          title: "Creates urgency",
          detail: "A short deadline pressures you to act before thinking.",
        },
        {
          title: "Impersonates a trusted organization",
          detail: "The sender claims to represent a bank or service.",
        },
        {
          title: "Suspicious link domain",
          detail: "The link does not use an official organization domain.",
        },
        {
          title: "Requests sensitive action",
          detail: "It asks you to verify credentials or account details.",
        },
      ],
      signals: [
        { label: "Rule-based checks", value: 96 },
        { label: "AI classifier (SCAMBERT)", value: 91 },
        { label: "Link reputation", value: 89 },
      ],
      advice: [
        "Do not click the link",
        "Do not share your OTP or password",
        "Contact your bank through its official app",
        "Block and report the sender",
      ],
    },
    suspicious: {
      score: 58,
      title: "Be careful",
      scamType: /job|position|weekly|ការងារ/i.test(content) ? "Job scam" : "Fake prize",
      flags: [
        {
          title: "Too good to be true",
          detail: "Unexpected rewards are a common way to gain attention.",
        },
        { title: "Promotional pressure", detail: "The offer encourages a quick response." },
        { title: "Unverified sender", detail: "There is no clear way to confirm who sent this." },
      ],
      signals: [
        { label: "Rule-based checks", value: 64 },
        { label: "AI classifier (SCAMBERT)", value: 58 },
        { label: "Link reputation", value: 38 },
      ],
      advice: [
        "Do not pay any upfront fee",
        "Verify the sender independently",
        "Search for the offer on the official website",
        "Stop responding if asked for personal details",
      ],
    },
    safe: {
      score: 8,
      title: "Looks safe",
      scamType: "None detected",
      flags: [
        {
          title: "No pressure tactics found",
          detail: "The message does not create artificial urgency.",
        },
        {
          title: "No suspicious requests",
          detail: "It does not ask for passwords, payments, or account details.",
        },
      ],
      signals: [
        { label: "Rule-based checks", value: 6 },
        { label: "AI classifier (SCAMBERT)", value: 9 },
        { label: "Link reputation", value: kind === "url" ? 10 : 4 },
      ],
      advice: [
        "Confirm the sender if anything feels unusual",
        "Keep personal details private",
        "Stay alert for follow-up requests",
      ],
    },
  }[risk];
  return { id, risk, content, kind, timestamp, ...defaults };
}

type AppContextValue = {
  checks: CheckResult[];
  addCheck: (check: CheckResult) => void;
  toast: (message: string) => void;
  startAnalysis: (request: AnalysisRequest) => void;
};
const AppContext = createContext<AppContextValue | null>(null);

export function useApp() {
  const value = useContext(AppContext);
  if (!value) throw new Error("App context is unavailable");
  return value;
}

function riskMeta(risk: Risk) {
  return {
    dangerous: { label: "Dangerous", Icon: OctagonX },
    suspicious: { label: "Suspicious", Icon: AlertTriangle },
    safe: { label: "Safe", Icon: CheckCircle2 },
  }[risk];
}

export function RiskBadge({ risk }: { risk: Risk }) {
  const { label, Icon } = riskMeta(risk);
  return (
    <span className={`risk-badge ${risk}`}>
      <Icon size={14} strokeWidth={2.5} /> {label}
    </span>
  );
}

function Toast({ message }: { message: string }) {
  return (
    <div className="toast" role="status">
      <CheckCircle2 size={18} /> {message}
    </div>
  );
}

export function AppShell() {
  const navigate = useNavigate();
  const [checks, setChecks] = useState(samples);
  const [toastMessage, setToastMessage] = useState("");
  const [overlay, setOverlay] = useState<
    { key: string; request?: AnalysisRequest; result?: OverlayResult } | undefined
  >();
  const [backgroundResult, setBackgroundResult] = useState<
    { result: OverlayResult; message: string; actionLabel: string } | undefined
  >();
  const returnFocus = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const toast = (message: string) => {
    setToastMessage(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastMessage(""), 2400);
  };
  const addCheck = (check: CheckResult) => setChecks((previous) => [check, ...previous]);
  const startAnalysis = (request: AnalysisRequest) => {
    returnFocus.current = document.activeElement as HTMLElement | null;
    setOverlay({ key: crypto.randomUUID(), request });
  };
  const createOverlayResult = (request: AnalysisRequest) => {
    const content =
      request.kind === "screenshot"
        ? "Your account has been suspended. Verify now: http://abc-bank-secure.xyz"
        : request.content;
    return makeResult(content, request.kind);
  };
  const closeOverlay = () => {
    setOverlay(undefined);
    window.setTimeout(() => returnFocus.current?.focus(), 20);
  };
  const continueInBackground = (request: AnalysisRequest) => {
    window.setTimeout(() => {
      const result = createOverlayResult(request);
      addCheck(result);
      setBackgroundResult({ result, message: "Analysis ready", actionLabel: "View result" });
    }, 1200);
  };

  return (
    <AppContext.Provider value={{ checks, addCheck, toast, startAnalysis }}>
      <div className="app">
        <Navbar />
        <main>
          <Outlet />
        </main>
        <MobileNav />
        <FAB checks={checks} toast={toast} />
        {toastMessage && <Toast message={toastMessage} />}
      </div>
      {overlay && (
        <AnalyzeOverlay
          key={overlay.key}
          request={overlay.request}
          initialResult={overlay.result}
          createResult={createOverlayResult}
          onSave={addCheck}
          onClose={closeOverlay}
          onExitResult={(result) => {
            setBackgroundResult({ result, message: "Saved to history", actionLabel: "View" });
          }}
          onBackground={continueInBackground}
          onReport={(result) => {
            closeOverlay();
            navigate("/community/report", {
              state: {
                scamType: result.scamType,
                message: result.content,
                risk: result.risk,
              },
            });
          }}
          onViewHistory={() => {
            closeOverlay();
            navigate("/history");
          }}
          toast={toast}
        />
      )}
      {backgroundResult && !overlay && (
        <BackgroundResultToast
          message={backgroundResult.message}
          actionLabel={backgroundResult.actionLabel}
          onAction={() => {
            setOverlay({ key: crypto.randomUUID(), result: backgroundResult.result });
            setBackgroundResult(undefined);
          }}
          onDismiss={() => setBackgroundResult(undefined)}
        />
      )}
    </AppContext.Provider>
  );
}

function Brand() {
  return (
    <Link to="/" className="brand" aria-label="SafeMate home">
      <img className="brand-logo" src="/safemate-logo.png" alt="SafeMate" />
    </Link>
  );
}

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <header className="navbar">
      <div className="nav-inner">
        <Brand />
        <nav className="desktop-nav" aria-label="Main navigation">
          <NavLink to="/" end>
            Analyze
          </NavLink>
          <NavLink to="/history">History</NavLink>
          <NavLink to="/community">
            Community <span className="new-dot" aria-label="New reports" />
          </NavLink>
          <NavLink to="/guide">Scam Guide</NavLink>
        </nav>
        <div className="nav-actions">
          <ThemeToggle />
          <LanguageSwitcher />
          <div className="avatar-wrap">
            <button
              className="avatar"
              aria-label="Open profile menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              <CircleUserRound size={22} />
            </button>
            {menuOpen && (
              <div className="avatar-menu panel">
                <Link to="/my-reports" onClick={() => setMenuOpen(false)}>
                  <FileSearch size={16} /> My Reports
                </Link>
                <Link to="/moderation" onClick={() => setMenuOpen(false)}>
                  <ShieldCheck size={16} /> Moderator <span>demo</span>
                </Link>
                <div className="menu-settings">
                  <div>
                    <Globe2 size={16} /> Settings
                  </div>
                  <ThemeToggle compact />
                  <LanguageSwitcher compact />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  return (
    <button
      className={`theme-toggle ${compact ? "compact" : ""}`}
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
    >
      {isDark ? <Sun size={17} /> : <Moon size={17} />}
      {compact && <span>{isDark ? "Light mode" : "Dark mode"}</span>}
    </button>
  );
}

function LanguageSwitcher({ compact = false }: { compact?: boolean }) {
  const { language, setLanguage } = useLanguage();
  return (
    <div className={`language-switcher ${compact ? "compact" : ""}`} aria-label="Language">
      {!compact && <Globe2 size={14} />}
      <button className={language === "en" ? "active" : ""} onClick={() => setLanguage("en")}>
        EN
      </button>
      <i />
      <button className={language === "km" ? "active" : ""} onClick={() => setLanguage("km")}>
        ខ្មែរ
      </button>
    </div>
  );
}

function MobileNav() {
  return (
    <nav className="mobile-nav" aria-label="Mobile navigation">
      <NavLink to="/" end>
        <Shield size={21} />
        <span>Analyze</span>
      </NavLink>
      <NavLink to="/history">
        <History size={21} />
        <span>History</span>
      </NavLink>
      <span className="fab-nav-slot" aria-hidden="true" />
      <NavLink to="/community">
        <span className="mobile-icon">
          <UsersRound size={21} />
          <i className="new-dot" aria-label="New reports" />
        </span>
        <span>Community</span>
      </NavLink>
      <NavLink to="/guide">
        <FileSearch size={21} />
        <span>Guide</span>
      </NavLink>
    </nav>
  );
}

const examples = [
  { label: "Bank phishing", text: dangerousMessage },
  {
    label: "Fake prize",
    text: "Congratulations! You are a winner. Click here to claim your free prize.",
  },
  { label: "Job scam", text: "Earn $5,000 weekly from home. Limited offer — message us to start." },
  { label: "Safe message", text: "Hi! Dinner is at 7 tonight. See you at the usual place." },
  {
    label: "សារធនាគារក្លែងក្លាយ",
    text: "ធនាគារ៖ គណនីរបស់អ្នកត្រូវបានផ្អាក។ សូមចុចតំណ និងបញ្ចូល OTP ឥឡូវនេះ។",
  },
  {
    label: "រង្វាន់ក្លែងក្លាយ",
    text: "អបអរសាទរ! អ្នកបានឈ្នះរង្វាន់ទូរសព្ទថ្មី។ សូមបង់ថ្លៃដឹកជញ្ជូន។",
  },
  {
    label: "ការងារក្លែងក្លាយ",
    text: "ការងារក្រៅម៉ោង រកបាន $100 ក្នុងមួយថ្ងៃ។ ទាក់ទងតាម Telegram ឥឡូវនេះ។",
  },
];

export function AnalyzePage() {
  const location = useLocation();
  const { startAnalysis } = useApp();
  const quickState = location.state as
    | {
        quickTab?: InputKind;
        quickValue?: string;
        autoAnalyze?: boolean;
        focusInput?: boolean;
      }
    | undefined;
  const [tab, setTab] = useState<InputKind>(quickState?.quickTab ?? "message");
  const [value, setValue] = useState(quickState?.quickValue ?? "");
  const [preview, setPreview] = useState("");
  const [highlightUpload, setHighlightUpload] = useState(false);
  const processedQuickKey = useRef("");

  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview],
  );
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("safemate-analyze-tab", { detail: { tab } }));
  }, [tab]);

  const reset = (nextTab = tab) => {
    setTab(nextTab);
    setValue("");
    setPreview("");
  };

  const fileSelected = (file?: File) => {
    if (!file || !file.type.startsWith("image/")) return;
    setValue(file.name);
    setPreview(URL.createObjectURL(file));
  };

  const analyze = (valueOverride?: string, tabOverride?: InputKind) => {
    const activeValue = valueOverride ?? value;
    const activeTab = tabOverride ?? tab;
    if (!activeValue) return;
    startAnalysis({ kind: activeTab, content: activeValue, imageUrl: preview || undefined });
  };

  useEffect(() => {
    if (!quickState?.quickTab || processedQuickKey.current === location.key) return;
    processedQuickKey.current = location.key;
    setTab(quickState.quickTab);
    setValue(quickState.quickValue ?? "");
    setPreview("");
    if (quickState.quickTab === "screenshot" && quickState.focusInput) {
      setHighlightUpload(true);
      window.setTimeout(() => setHighlightUpload(false), 1400);
    }
    if (quickState.focusInput) {
      window.setTimeout(() => {
        const selector =
          quickState.quickTab === "message"
            ? ".textarea-wrap textarea"
            : quickState.quickTab === "url"
              ? ".url-input input"
              : ".upload-zone";
        (document.querySelector(selector) as HTMLElement | null)?.focus();
      }, 80);
    }
    if (quickState.autoAnalyze && quickState.quickValue) {
      analyze(quickState.quickValue, quickState.quickTab);
    }
  }, [location.key]);

  return (
    <div className="hero-wrap">
      <section className="hero container">
        <div className="eyebrow">
          <Sparkles size={15} /> AI-powered scam detection
        </div>
        <h1>Check before you trust.</h1>
        <p>Paste a message, link, or screenshot. SafeMate tells you if it’s a scam in seconds.</p>
      </section>

      <section className="container">
        <div className="input-card panel">
          <div className="tabs" role="tablist" aria-label="Analysis input type">
            {(
              [
                ["message", MessageSquareText, "Message"],
                ["url", Link2, "URL"],
                ["screenshot", Image, "Screenshot"],
              ] as const
            ).map(([id, Icon, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                className={tab === id ? "active" : ""}
                onClick={() => reset(id)}
              >
                <Icon size={18} /> {label}
              </button>
            ))}
          </div>
          <div className="input-body">
            {tab === "message" && (
              <>
                <div className="textarea-wrap">
                  <textarea
                    value={value}
                    maxLength={1200}
                    onChange={(event) => setValue(event.target.value)}
                    placeholder="Paste the suspicious message here..."
                    aria-label="Suspicious message"
                  />
                  <span>{value.length} / 1,200</span>
                </div>
                <div className="examples">
                  <span>Try an example</span>
                  <div>
                    {examples.map((example) => (
                      <button
                        key={example.label}
                        className="chip"
                        onClick={() => setValue(example.text)}
                      >
                        {example.label}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}
            {tab === "url" && (
              <label className="url-input">
                <Link2 size={20} />
                <input
                  value={value}
                  onChange={(event) => setValue(event.target.value)}
                  placeholder="https://..."
                  aria-label="Website URL"
                />
              </label>
            )}
            {tab === "screenshot" && (
              <label
                className={`upload-zone ${preview ? "has-image" : ""} ${highlightUpload ? "quick-highlight" : ""}`}
                tabIndex={-1}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event: DragEvent<HTMLLabelElement>) => {
                  event.preventDefault();
                  fileSelected(event.dataTransfer.files[0]);
                }}
              >
                <input
                  type="file"
                  accept="image/*"
                  onChange={(event) => fileSelected(event.target.files?.[0])}
                />
                {preview ? (
                  <>
                    <img src={preview} alt="Uploaded screenshot preview" />
                    <div>
                      <CheckCircle2 size={22} />
                      <strong>{value}</strong>
                      <span>Click or drop to replace</span>
                    </div>
                  </>
                ) : (
                  <>
                    <span className="upload-icon">
                      <UploadCloud size={25} />
                    </span>
                    <strong>
                      Drop a screenshot here, or <u>browse</u>
                    </strong>
                    <span>PNG, JPG or WEBP · up to 10 MB</span>
                  </>
                )}
                <small>
                  <FileSearch size={15} /> We extract the text from your image (OCR)
                </small>
              </label>
            )}
            <div className="input-actions">
              <button className="button secondary" onClick={() => reset()} disabled={!value}>
                <Trash2 size={17} /> Clear
              </button>
              <button className="button primary" onClick={() => analyze()} disabled={!value}>
                Analyze <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
        <div className="language-beta-note">
          <Info size={15} />
          <span>Khmer message analysis is in beta and may be less accurate than English.</span>
        </div>
      </section>

      <section className="trust-grid container">
        {[
          [Landmark, "Finance scams", "Spot fake bank alerts and payment requests."],
          [Link2, "Phishing links", "Check suspicious URLs before you open them."],
          [BriefcaseBusiness, "Fake jobs & prizes", "Catch offers that sound too good to be true."],
        ].map(([Icon, title, description]) => (
          <article className="trust-card" key={title as string}>
            <Icon size={21} />
            <div>
              <strong>{title as string}</strong>
              <span>{description as string}</span>
            </div>
          </article>
        ))}
      </section>
      <p className="disclaimer container">
        <ShieldAlert size={15} /> SafeMate gives guidance, not a guarantee. Never share OTPs or
        passwords.
      </p>
    </div>
  );
}

function AnalyzingCard({ progress, step }: { progress: number; step: number }) {
  const steps = [
    "Extracting text (OCR)",
    "Checking scam patterns (rules)",
    "Running AI classifier",
    "Scanning link reputation",
  ];
  return (
    <div className="panel analyzing-card">
      <div className="scanner-icon">
        <Shield size={34} />
        <span />
      </div>
      <h2>Analyzing for scam signals</h2>
      <p>We’re checking the content across multiple detection layers.</p>
      <div className="progress-track">
        <span style={{ width: `${progress}%` }} />
      </div>
      <div className="analysis-meta">
        <span>Security scan in progress</span>
        <strong>{Math.min(progress, 100)}%</strong>
      </div>
      <div className="step-list">
        {steps.map((label, index) => (
          <div key={label} className={index < step ? "done" : index === step ? "current" : ""}>
            <span>
              {index < step ? (
                <Check size={16} />
              ) : index === step ? (
                <RefreshCw size={15} />
              ) : (
                index + 1
              )}
            </span>
            <p>
              <strong>{label}</strong>
              <small>
                {index < step ? "Complete" : index === step ? "Checking now…" : "Waiting"}
              </small>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function RiskGauge({ result }: { result: CheckResult }) {
  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (result.score / 100) * circumference;
  return (
    <div className={`risk-gauge ${result.risk}`}>
      <svg viewBox="0 0 140 140" aria-hidden="true">
        <circle className="gauge-bg" cx="70" cy="70" r={radius} />
        <circle
          className="gauge-value"
          cx="70"
          cy="70"
          r={radius}
          strokeDasharray={circumference}
          style={{ strokeDashoffset: offset }}
        />
      </svg>
      <div>
        <strong>{result.score}</strong>
        <span>Risk score</span>
      </div>
    </div>
  );
}

function HighlightedContent({ content, risk }: { content: string; risk: Risk }) {
  const terms =
    risk === "dangerous"
      ? /(URGENT|bank|account has been suspended|Verify now|http:\/\/\S+|24h)/gi
      : risk === "suspicious"
        ? /(congratulations|winner|free|prize|limited offer)/gi
        : /($a)/g;
  const chunks = content.split(terms);
  return (
    <>
      {chunks.map((chunk, index) => (terms.test(chunk) ? <mark key={index}>{chunk}</mark> : chunk))}
    </>
  );
}

export function SignalBar({ label, value, risk }: { label: string; value: number; risk: Risk }) {
  return (
    <div className="signal-row">
      <div>
        <span>{label}</span>
        <strong>{value}%</strong>
      </div>
      <div className="signal-track">
        <span className={risk} style={{ width: `${value}%` }} />
      </div>
    </div>
  );
}

function RedFlagItem({ flag, risk }: { flag: CheckResult["flags"][number]; risk: Risk }) {
  return (
    <div className="flag-item">
      <span className={`flag-icon ${risk}`}>
        {risk === "safe" ? <Check size={17} /> : <TriangleAlert size={17} />}
      </span>
      <div>
        <strong>{flag.title}</strong>
        <p>{flag.detail}</p>
      </div>
    </div>
  );
}

export function ResultPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { checks, toast } = useApp();
  const result = checks.find((check) => check.id === id) ?? checks[0];
  const { Icon, label } = riskMeta(result.risk);

  const copyReport = async () => {
    const text = `SafeMate assessment: ${label} (${result.score}/100) — ${result.title}. Type: ${result.scamType}.`;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      /* Clipboard may be unavailable in embedded previews. */
    }
    toast("Report copied");
  };

  return (
    <div className="container page result-page">
      <Link to="/" className="back-link">
        ← Back to analyzer
      </Link>
      <section className={`panel verdict-card ${result.risk}`}>
        <RiskGauge result={result} />
        <div className="verdict-copy">
          <RiskBadge risk={result.risk} />
          <h1>{result.title}</h1>
          <p>
            {result.risk === "dangerous"
              ? "This content shows multiple signs commonly associated with scams."
              : result.risk === "suspicious"
                ? "Some patterns look unusual. Verify the sender before taking action."
                : "We found no strong scam signals, but it’s still smart to stay alert."}
          </p>
          <span className="type-chip">
            Scam type · <strong>{result.scamType}</strong>
          </span>
        </div>
      </section>

      <div className="result-grid">
        <div className="result-main">
          <section className="panel content-section">
            <div className="section-heading">
              <div>
                <span className="section-icon">
                  <ShieldAlert size={19} />
                </span>
                <h2>{result.risk === "safe" ? "What we found" : "Why we flagged it"}</h2>
              </div>
              <span>{result.flags.length} signals</span>
            </div>
            <div className="flag-list">
              {result.flags.map((flag) => (
                <RedFlagItem key={flag.title} flag={flag} risk={result.risk} />
              ))}
            </div>
            <div className="quoted-content">
              <span>{result.kind === "url" ? "Analyzed URL" : "Original message"}</span>
              <blockquote>
                “<HighlightedContent content={result.content} risk={result.risk} />”
              </blockquote>
            </div>
          </section>
          <section className="panel content-section">
            <div className="section-heading">
              <div>
                <span className="section-icon">
                  <FileSearch size={19} />
                </span>
                <h2>How we decided</h2>
              </div>
            </div>
            <p className="section-intro">
              SafeMate combines pattern matching, language analysis, and link signals.
            </p>
            <div className="signals">
              {result.signals.map((signal) => (
                <SignalBar key={signal.label} {...signal} risk={result.risk} />
              ))}
            </div>
          </section>
        </div>
        <aside className="result-side">
          <section className="panel content-section advice-card">
            <div className="section-heading">
              <div>
                <span className="section-icon">
                  <ShieldCheck size={19} />
                </span>
                <h2>What you should do</h2>
              </div>
            </div>
            <ul>
              {result.advice.map((item) => (
                <li key={item}>
                  <Check size={15} /> {item}
                </li>
              ))}
            </ul>
          </section>
          <section className="panel action-card">
            <button className="button primary wide" onClick={() => navigate("/")}>
              Analyze another <RefreshCw size={17} />
            </button>
            <button className="button secondary wide" onClick={copyReport}>
              <Clipboard size={17} /> Copy report
            </button>
            <button
              className="button ghost wide"
              onClick={() =>
                navigate("/community/report", {
                  state: {
                    scamType: result.scamType,
                    message: result.content,
                    risk: result.risk,
                  },
                })
              }
            >
              <ShieldAlert size={17} /> Report as scam
            </button>
            <button className="button ghost wide" onClick={() => toast("Saved to history")}>
              <History size={17} /> Save to history
            </button>
          </section>
        </aside>
      </div>
      <p className="disclaimer">
        <AlertTriangle size={15} /> This is an automated assessment and may not be 100% accurate.
      </p>
    </div>
  );
}

function HistoryRow({ check }: { check: CheckResult }) {
  return (
    <Link to={`/result/${check.id}`} className="history-row">
      <span className={`history-status ${check.risk}`}>
        {check.risk === "safe" ? (
          <CheckCircle2 size={20} />
        ) : check.risk === "suspicious" ? (
          <AlertTriangle size={20} />
        ) : (
          <OctagonX size={20} />
        )}
      </span>
      <div className="history-content">
        <div>
          <RiskBadge risk={check.risk} />
          <span className="history-type">{check.scamType}</span>
        </div>
        <p>{check.content}</p>
      </div>
      <div className="history-time">
        <Clock3 size={14} /> {check.timestamp}
      </div>
      <ArrowRight className="row-arrow" size={18} />
    </Link>
  );
}

export function HistoryPage() {
  const { checks } = useApp();
  const [filter, setFilter] = useState<"all" | Risk>("all");
  const [query, setQuery] = useState("");
  const filtered = useMemo(
    () =>
      checks.filter(
        (check) =>
          (filter === "all" || check.risk === filter) &&
          (check.content.toLowerCase().includes(query.toLowerCase()) ||
            check.scamType.toLowerCase().includes(query.toLowerCase())),
      ),
    [checks, filter, query],
  );

  return (
    <div className="container page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            <History size={15} /> Your activity
          </span>
          <h1>Check history</h1>
          <p>Review your previous SafeMate assessments.</p>
        </div>
        <span className="count-pill">{checks.length} checks</span>
      </div>
      <div className="history-tools">
        <label className="search-input">
          <Search size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search checks..."
          />
        </label>
        <div className="filters">
          {(["all", "dangerous", "suspicious", "safe"] as const).map((item) => (
            <button
              className={filter === item ? "active" : ""}
              key={item}
              onClick={() => setFilter(item)}
            >
              {item[0].toUpperCase() + item.slice(1)}
            </button>
          ))}
        </div>
      </div>
      <section className="panel history-list">
        {filtered.length ? (
          filtered.map((check) => <HistoryRow key={check.id} check={check} />)
        ) : (
          <div className="empty-state">
            <span>
              <Search size={28} />
            </span>
            <h2>No checks yet</h2>
            <p>Try another filter or analyze something new.</p>
            <Link className="button primary" to="/">
              Start an analysis
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}

const guides = [
  {
    icon: Landmark,
    title: "Fake bank SMS",
    summary: "Messages impersonating banks to steal login details.",
    signs: [
      "Urgent account warnings",
      "Links to unfamiliar domains",
      "Requests to verify credentials",
    ],
  },
  {
    icon: LockKeyhole,
    title: "OTP theft",
    summary: "Attempts to trick you into sharing one-time passwords.",
    signs: [
      "Caller asks for an OTP",
      "Claims to reverse a transaction",
      "Pressure to act immediately",
    ],
  },
  {
    icon: BadgeDollarSign,
    title: "Investment scams",
    summary: "High-return opportunities with little or no risk.",
    signs: ["Guaranteed profits", "Crypto payment requests", "Unlicensed advisors"],
  },
  {
    icon: BriefcaseBusiness,
    title: "Fake job offers",
    summary: "Attractive roles designed to collect money or data.",
    signs: ["Upfront training fees", "Interview only via chat", "Unrealistic pay"],
  },
  {
    icon: Gift,
    title: "Lottery & prize scams",
    summary: "Unexpected wins that require a fee to claim.",
    signs: ["You never entered", "Taxes paid by gift card", "Limited claim window"],
  },
  {
    icon: HeartHandshake,
    title: "Romance scams",
    summary: "False relationships built to exploit trust and money.",
    signs: ["Avoids video calls", "Sudden emergency", "Requests wire transfers"],
  },
];

function GuideCard({ guide }: { guide: (typeof guides)[number] }) {
  const [open, setOpen] = useState(false);
  const Icon = guide.icon;
  return (
    <article className={`panel guide-card ${open ? "open" : ""}`}>
      <span className="guide-icon">
        <Icon size={23} />
      </span>
      <h2>{guide.title}</h2>
      <p>{guide.summary}</p>
      <button aria-expanded={open} onClick={() => setOpen(!open)}>
        Warning signs <ChevronDown size={17} />
      </button>
      {open && (
        <ul>
          {guide.signs.map((sign) => (
            <li key={sign}>
              <TriangleAlert size={14} /> {sign}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

export function GuidePage() {
  return (
    <div className="container page guide-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={15} /> Know the signs
          </span>
          <h1>Scam Guide</h1>
          <p>Learn the patterns scammers use and how to respond safely.</p>
        </div>
      </div>
      <div className="guide-callout">
        <span>
          <Shield size={26} />
        </span>
        <div>
          <strong>Your best defense is a pause.</strong>
          <p>
            Scammers manufacture urgency. Stop, verify the sender independently, and never share a
            password or OTP.
          </p>
        </div>
      </div>
      <section className="guide-grid">
        {guides.map((guide) => (
          <GuideCard key={guide.title} guide={guide} />
        ))}
      </section>
    </div>
  );
}

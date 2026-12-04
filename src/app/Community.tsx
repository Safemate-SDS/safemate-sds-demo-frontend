import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  BarChart3,
  Bookmark,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Ellipsis,
  Eye,
  FileEdit,
  Flag,
  HelpCircle,
  ImagePlus,
  Link2,
  LockKeyhole,
  Megaphone,
  MessageCircle,
  Phone,
  Search,
  Send,
  Share2,
  Shield,
  ShieldCheck,
  Sparkles,
  ThumbsUp,
  TrendingUp,
  UploadCloud,
  UserRound,
  UsersRound,
  WalletCards,
  X,
} from "lucide-react";
import { createContext, type ReactNode, useContext, useMemo, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import { RiskBadge, SignalBar, type Risk, useApp } from "./SafeMate";

type ReportStatus = "verified" | "review" | "rejected";
type Channel = "SMS" | "Telegram" | "Facebook" | "Phone call" | "Email" | "Website";

export type CommunityReport = {
  id: string;
  risk: Risk;
  score: number;
  scamType: string;
  status: ReportStatus;
  message: string;
  channel: Channel;
  time: string;
  gotToo: number;
  helpful: number;
  comments: number;
  author: string;
  description?: string;
  redFlags: string[];
  screenshots?: string[];
  own?: boolean;
  rejectionReason?: string;
};

const initialReports: CommunityReport[] = [
  {
    id: "cr-1",
    risk: "dangerous",
    score: 96,
    scamType: "Bank phishing",
    status: "verified",
    message:
      "Your ABA account is locked. Verify at http://aba-secure-login.xyz or access will be permanently disabled.",
    channel: "SMS",
    time: "2h ago",
    gotToo: 128,
    helpful: 82,
    comments: 16,
    author: "Anonymous Panda",
    redFlags: ["Urgency", "Fake link", "Impersonation"],
  },
  {
    id: "cr-2",
    risk: "suspicious",
    score: 63,
    scamType: "Fake prize",
    status: "verified",
    message:
      "Congratulations! You won a free iPhone. Pay a $5 delivery fee to +855 12 *** 456 to receive it.",
    channel: "Facebook",
    time: "4h ago",
    gotToo: 74,
    helpful: 51,
    comments: 9,
    author: "User_4821",
    redFlags: ["Unexpected prize", "Payment request"],
  },
  {
    id: "cr-3",
    risk: "dangerous",
    score: 91,
    scamType: "Job scam",
    status: "review",
    message:
      "Part-time job: earn $100/day liking videos. Contact our hiring manager on Telegram @quick_cash_***.",
    channel: "Telegram",
    time: "5h ago",
    gotToo: 46,
    helpful: 29,
    comments: 12,
    author: "Anonymous Gecko",
    redFlags: ["High earnings", "Moves to Telegram", "No interview"],
  },
  {
    id: "cr-4",
    risk: "dangerous",
    score: 94,
    scamType: "Investment",
    status: "verified",
    message:
      "Invest $50 and get $500 in 3 days. Guaranteed return. Message Mr. S*** now before this closes.",
    channel: "Telegram",
    time: "7h ago",
    gotToo: 92,
    helpful: 77,
    comments: 21,
    author: "Anonymous Lotus",
    redFlags: ["Guaranteed profit", "Unrealistic return", "Urgency"],
  },
  {
    id: "cr-5",
    risk: "dangerous",
    score: 89,
    scamType: "Bank phishing",
    status: "verified",
    message:
      "ABA Security: unusual transfer detected. Confirm your OTP at aba-check-***.top immediately.",
    channel: "SMS",
    time: "Yesterday",
    gotToo: 61,
    helpful: 44,
    comments: 8,
    author: "User_1907",
    redFlags: ["OTP request", "Fake link", "Impersonation"],
  },
  {
    id: "cr-6",
    risk: "suspicious",
    score: 58,
    scamType: "Romance",
    status: "review",
    message:
      "I am stuck at the airport and need $200 for a ticket. Please send it to account *** 819 today.",
    channel: "Facebook",
    time: "Yesterday",
    gotToo: 18,
    helpful: 12,
    comments: 7,
    author: "Anonymous Palm",
    redFlags: ["Emergency story", "Money request"],
  },
  {
    id: "cr-7",
    risk: "dangerous",
    score: 86,
    scamType: "Other",
    status: "verified",
    message:
      "Police notice: a case has been opened in your name. Call +855 96 *** 221 and pay the settlement today.",
    channel: "Phone call",
    time: "2d ago",
    gotToo: 38,
    helpful: 32,
    comments: 11,
    author: "Anonymous Cloud",
    redFlags: ["Authority impersonation", "Threat", "Payment request"],
  },
  {
    id: "cr-8",
    risk: "suspicious",
    score: 55,
    scamType: "Fake prize",
    status: "verified",
    message:
      "You have been selected for a $500 shopping voucher. Complete a short form and pay shipping.",
    channel: "Email",
    time: "2d ago",
    gotToo: 27,
    helpful: 19,
    comments: 5,
    author: "User_7754",
    redFlags: ["Unexpected reward", "Fee request"],
  },
  {
    id: "cr-9",
    risk: "dangerous",
    score: 93,
    scamType: "Job scam",
    status: "verified",
    message:
      "Hotel hiring urgently. No experience needed. Deposit $30 for your uniform before interview.",
    channel: "Telegram",
    time: "3d ago",
    gotToo: 53,
    helpful: 39,
    comments: 14,
    author: "Anonymous Krama",
    redFlags: ["Upfront fee", "No interview", "Urgency"],
  },
  {
    id: "cr-10",
    risk: "dangerous",
    score: 88,
    scamType: "Investment",
    status: "review",
    message:
      "Join our private crypto group. Our AI bot returns 20% daily. Limited Cambodia accounts available.",
    channel: "Website",
    time: "3d ago",
    gotToo: 31,
    helpful: 22,
    comments: 6,
    author: "User_2468",
    redFlags: ["Guaranteed return", "Crypto payment", "Artificial scarcity"],
  },
  {
    id: "cr-km-1",
    risk: "dangerous",
    score: 95,
    scamType: "Bank phishing",
    status: "verified",
    message: "សារ ABA៖ គណនីរបស់អ្នកត្រូវបានចាក់សោ។ សូមចុចតំណ aba-verify-***.xyz និងបញ្ចូល OTP។",
    channel: "SMS",
    time: "4h ago",
    gotToo: 67,
    helpful: 49,
    comments: 8,
    author: "Anonymous Angkor",
    redFlags: ["Urgency", "Fake link", "Impersonation"],
  },
  {
    id: "cr-km-2",
    risk: "suspicious",
    score: 61,
    scamType: "Fake prize",
    status: "verified",
    message: "អបអរសាទរ! អ្នកបានឈ្នះរង្វាន់ទូរសព្ទថ្មី។ សូមបង់ $5 សម្រាប់ថ្លៃដឹកជញ្ជូន។",
    channel: "Facebook",
    time: "Yesterday",
    gotToo: 35,
    helpful: 24,
    comments: 5,
    author: "Anonymous Mekong",
    redFlags: ["Unexpected prize", "Payment request"],
  },
  {
    id: "cr-km-3",
    risk: "dangerous",
    score: 88,
    scamType: "Job scam",
    status: "review",
    message: "ការងារក្រៅម៉ោង រកបាន $100 ក្នុងមួយថ្ងៃដោយចុច Like វីដេអូ។ ទាក់ទងតាម Telegram។",
    channel: "Telegram",
    time: "2h ago",
    gotToo: 29,
    helpful: 17,
    comments: 4,
    author: "User_6024",
    redFlags: ["High earnings", "Moves to Telegram", "No interview"],
  },
];

type CommunityContextValue = {
  reports: CommunityReport[];
  addReport: (report: CommunityReport) => void;
  updateReport: (id: string, patch: Partial<CommunityReport>) => void;
};

const CommunityContext = createContext<CommunityContextValue | null>(null);

export function CommunityProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState(initialReports);
  const addReport = (report: CommunityReport) => setReports((items) => [report, ...items]);
  const updateReport = (id: string, patch: Partial<CommunityReport>) =>
    setReports((items) => items.map((item) => (item.id === id ? { ...item, ...patch } : item)));
  return (
    <CommunityContext.Provider value={{ reports, addReport, updateReport }}>
      {children}
    </CommunityContext.Provider>
  );
}

function useCommunity() {
  const value = useContext(CommunityContext);
  if (!value) throw new Error("Community context is unavailable");
  return value;
}

export function StatusBadge({ status }: { status: ReportStatus }) {
  const config = {
    verified: { label: "Verified", Icon: BadgeCheck },
    review: { label: "Under review", Icon: Clock3 },
    rejected: { label: "Rejected", Icon: AlertTriangle },
  }[status];
  return (
    <span className={`status-badge ${status}`}>
      <config.Icon size={13} /> {config.label}
    </span>
  );
}

export function ChannelTag({ channel }: { channel: Channel }) {
  return <span className="channel-tag">{channel}</span>;
}

function ActionButton({
  active,
  icon,
  children,
  onClick,
}: {
  active?: boolean;
  icon: ReactNode;
  children?: ReactNode;
  onClick: () => void;
}) {
  return (
    <button className={`report-action ${active ? "active" : ""}`} onClick={onClick}>
      {icon}
      {children}
    </button>
  );
}

export function ReportCard({
  report,
  compact = false,
  full = false,
}: {
  report: CommunityReport;
  compact?: boolean;
  full?: boolean;
}) {
  const { updateReport } = useCommunity();
  const { toast } = useApp();
  const [gotToo, setGotToo] = useState(false);
  const [helpful, setHelpful] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [menu, setMenu] = useState(false);
  const toggleGot = () => {
    setGotToo(!gotToo);
    updateReport(report.id, { gotToo: report.gotToo + (gotToo ? -1 : 1) });
    toast(gotToo ? "Removed from your reports" : "Thanks for confirming this report");
  };
  const toggleHelpful = () => {
    setHelpful(!helpful);
    updateReport(report.id, { helpful: report.helpful + (helpful ? -1 : 1) });
    toast(helpful ? "Helpful vote removed" : "Marked as helpful");
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(report.message);
    } catch {
      /* Embedded preview fallback. */
    }
    setMenu(false);
    toast("Report text copied");
  };
  return (
    <article className={`panel report-card ${compact ? "compact" : ""} ${full ? "full" : ""}`}>
      <div className="report-card-top">
        <div>
          <RiskBadge risk={report.risk} />
          <span className="type-chip community-type">{report.scamType}</span>
        </div>
        <div className="report-status-menu">
          <StatusBadge status={report.status} />
          {!compact && (
            <div className="more-wrap">
              <button
                className="icon-button"
                aria-label="More actions"
                onClick={() => setMenu(!menu)}
              >
                <Ellipsis size={18} />
              </button>
              {menu && (
                <div className="more-menu panel">
                  <button
                    onClick={() => {
                      setMenu(false);
                      toast("Post reported for moderator review");
                    }}
                  >
                    <Flag size={14} /> Report this post
                  </button>
                  <button onClick={copy}>
                    <Copy size={14} /> Copy text
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <Link to={`/community/report/${report.id}`} className="report-message">
        “{report.message}”
      </Link>
      {full && report.description && <p className="report-description">{report.description}</p>}
      {full && (
        <div className="red-flag-chips">
          {report.redFlags.map((flag) => (
            <span key={flag}>
              <AlertTriangle size={12} /> {flag}
            </span>
          ))}
        </div>
      )}
      <div className="report-meta-primary">
        <ChannelTag channel={report.channel} />
        <span>reported {report.time}</span>
        <span>by {report.author}</span>
      </div>
      {!compact && (
        <>
          <div className="report-meta">
            <span>
              <UsersRound size={14} /> {report.gotToo} people got this too
            </span>
            <span>
              <MessageCircle size={14} /> {report.comments} comments
            </span>
          </div>
          <div className="report-actions">
            <ActionButton active={gotToo} onClick={toggleGot} icon={<UsersRound size={15} />}>
              I got this too
            </ActionButton>
            <ActionButton active={helpful} onClick={toggleHelpful} icon={<ThumbsUp size={15} />}>
              {report.helpful}
            </ActionButton>
            <Link className="report-action" to={`/community/report/${report.id}`}>
              <MessageCircle size={15} /> Comment
            </Link>
            <ActionButton
              active={bookmarked}
              onClick={() => {
                setBookmarked(!bookmarked);
                toast(bookmarked ? "Bookmark removed" : "Report bookmarked");
              }}
              icon={<Bookmark size={16} fill={bookmarked ? "currentColor" : "none"} />}
            />
          </div>
        </>
      )}
    </article>
  );
}

export function TrendingCard({ type, count }: { type: string; count: number }) {
  return (
    <article className="trending-card">
      <span>
        <TrendingUp size={16} />
      </span>
      <div>
        <strong>{type}</strong>
        <small>{count} reports this week</small>
      </div>
      <ArrowRight size={15} />
    </article>
  );
}

export function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="stat-card">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}

function CommunitySidebar() {
  return (
    <aside className="community-sidebar">
      <section className="panel sidebar-section">
        <h3>
          <BarChart3 size={17} /> Community stats
        </h3>
        <div className="stats-grid">
          <StatCard value="42" label="Reports today" />
          <StatCard value="1,284" label="Verified this month" />
        </div>
      </section>
      <section className="panel sidebar-section">
        <h3>
          <UsersRound size={17} /> Top contributors
        </h3>
        {[
          ["AP", "Anonymous Panda", "128 helped"],
          ["UK", "User_Khmer21", "94 helped"],
          ["AL", "Anonymous Lotus", "76 helped"],
        ].map(([initials, name, count]) => (
          <div className="contributor" key={name}>
            <span>{initials}</span>
            <div>
              <strong>{name}</strong>
              <small>{count}</small>
            </div>
            <BadgeCheck size={16} />
          </div>
        ))}
      </section>
      <section className="safety-note">
        <LockKeyhole size={19} />
        <p>
          <strong>Protect your privacy</strong>Never share OTPs or passwords, even with people who
          say they’re from SafeMate.
        </p>
      </section>
    </aside>
  );
}

export function CommunityPage() {
  const { reports } = useCommunity();
  const [filter, setFilter] = useState("All");
  const [sort, setSort] = useState("Newest");
  const [query, setQuery] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const types = [
    "All",
    "Bank phishing",
    "Fake prize",
    "Job scam",
    "Investment",
    "Romance",
    "Other",
  ];
  const visible = useMemo(() => {
    const items = reports.filter(
      (report) =>
        report.status !== "rejected" &&
        (filter === "All" || report.scamType === filter) &&
        (!verifiedOnly || report.status === "verified") &&
        (report.message.toLowerCase().includes(query.toLowerCase()) ||
          report.scamType.toLowerCase().includes(query.toLowerCase())),
    );
    return [...items].sort((a, b) =>
      sort === "Most reported"
        ? b.gotToo - a.gotToo
        : sort === "Most helpful"
          ? b.helpful - a.helpful
          : 0,
    );
  }, [reports, filter, verifiedOnly, query, sort]);
  return (
    <div className="container page community-page">
      <div className="community-heading">
        <div>
          <span className="eyebrow">
            <UsersRound size={15} /> Safer together
          </span>
          <h1>Community Reports</h1>
          <p>Scams reported by people like you. Help others stay safe.</p>
        </div>
        <Link to="/community/report" className="button primary report-cta">
          <Megaphone size={17} /> Report a scam
        </Link>
      </div>
      <section className="trending-section">
        <div className="mini-heading">
          <span>Trending this week</span>
          <small>Based on community reports</small>
        </div>
        <div className="trending-row">
          <TrendingCard type="Fake bank SMS" count={128} />
          <TrendingCard type="Job scams" count={94} />
          <TrendingCard type="Fake prizes" count={76} />
          <TrendingCard type="Investment" count={53} />
        </div>
      </section>
      <section className="community-filters panel">
        <div className="filter-chips">
          {types.map((type) => (
            <button
              key={type}
              className={filter === type ? "active" : ""}
              onClick={() => setFilter(type)}
            >
              {type}
            </button>
          ))}
        </div>
        <div className="filter-tools">
          <label className="verified-toggle">
            <input
              type="checkbox"
              checked={verifiedOnly}
              onChange={(event) => setVerifiedOnly(event.target.checked)}
            />
            <span /> Verified only
          </label>
          <label className="select-wrap">
            <select value={sort} onChange={(event) => setSort(event.target.value)}>
              <option>Newest</option>
              <option>Most reported</option>
              <option>Most helpful</option>
            </select>
            <ChevronDown size={14} />
          </label>
          <label className="search-input community-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reports..."
            />
          </label>
        </div>
      </section>
      <div className="community-layout">
        <main className="feed-grid">
          {visible.length ? (
            visible.map((report) => <ReportCard report={report} key={report.id} />)
          ) : (
            <div className="panel community-empty">
              <Search size={27} />
              <h2>No reports found</h2>
              <p>Try changing your search or filters.</p>
              <button
                onClick={() => {
                  setQuery("");
                  setFilter("All");
                  setVerifiedOnly(false);
                }}
                className="button secondary"
              >
                Clear filters
              </button>
            </div>
          )}
        </main>
        <CommunitySidebar />
      </div>
    </div>
  );
}

export function StepProgress({ step }: { step: number }) {
  const labels = ["What happened", "Details", "Review & submit"];
  return (
    <div className="step-progress">
      {labels.map((label, index) => (
        <div key={label} className={index + 1 < step ? "done" : index + 1 === step ? "active" : ""}>
          <span>{index + 1 < step ? <Check size={14} /> : index + 1}</span>
          <p>{label}</p>
          {index < 2 && <i />}
        </div>
      ))}
    </div>
  );
}

export function ScreenshotUploader({
  images,
  onChange,
}: {
  images: string[];
  onChange: (images: string[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const addFiles = (files?: FileList | null) => {
    if (!files) return;
    onChange([
      ...images,
      ...Array.from(files)
        .slice(0, 3 - images.length)
        .map((file) => URL.createObjectURL(file)),
    ]);
  };
  return (
    <div className="screenshot-uploader">
      <button type="button" onClick={() => input.current?.click()} disabled={images.length >= 3}>
        <ImagePlus size={21} />
        <span>Upload screenshots</span>
        <small>Up to 3 images</small>
      </button>
      <input
        ref={input}
        hidden
        type="file"
        accept="image/*"
        multiple
        onChange={(event) => addFiles(event.target.files)}
      />
      {images.map((image, index) => (
        <div className="screenshot-thumb" key={image}>
          <img src={image} alt={`Uploaded screenshot ${index + 1}`} />
          <button
            type="button"
            aria-label="Remove screenshot"
            onClick={() => onChange(images.filter((item) => item !== image))}
          >
            <X size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export function ConfirmCheckbox({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: ReactNode;
}) {
  return (
    <label className="confirm-check">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
      />
      <span>{checked && <Check size={13} />}</span>
      <p>{children}</p>
    </label>
  );
}

type PrefillState = { scamType?: string; message?: string; risk?: Risk };

export function ReportFormPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { addReport } = useCommunity();
  const { toast } = useApp();
  const prefill = (location.state ?? {}) as PrefillState;
  const [step, setStep] = useState(1);
  const [submitted, setSubmitted] = useState<CommunityReport | null>(null);
  const [scamType, setScamType] = useState(
    prefill.scamType && prefill.scamType !== "Phishing link" ? prefill.scamType : "Bank phishing",
  );
  const [channel, setChannel] = useState<Channel>(
    prefill.message?.startsWith("http") ? "Website" : "SMS",
  );
  const [date, setDate] = useState("");
  const [message, setMessage] = useState(prefill.message ?? "");
  const [images, setImages] = useState<string[]>([]);
  const [lostMoney, setLostMoney] = useState(false);
  const [amount, setAmount] = useState("");
  const [identifier, setIdentifier] = useState("");
  const [description, setDescription] = useState("");
  const [anonymous, setAnonymous] = useState(true);
  const [confirmed, setConfirmed] = useState(false);
  const risk =
    prefill.risk ?? (/(bank|otp|verify|invest|job)/i.test(message) ? "dangerous" : "suspicious");
  const draft: CommunityReport = {
    id: "preview",
    risk,
    score: risk === "dangerous" ? 91 : 58,
    scamType,
    status: "review",
    message: message || "Your message preview will appear here.",
    channel,
    time: "just now",
    gotToo: 0,
    helpful: 0,
    comments: 0,
    author: anonymous ? "Anonymous" : "You",
    description,
    redFlags: ["Urgency", "Unverified sender"],
    screenshots: images,
    own: true,
  };
  const submit = () => {
    const report = { ...draft, id: crypto.randomUUID(), message, time: "just now" };
    addReport(report);
    setSubmitted(report);
    toast("Report submitted");
  };
  if (submitted)
    return (
      <div className="container page success-page">
        <div className="panel success-card">
          <span className="success-icon">
            <CheckCircle2 size={34} />
          </span>
          <span className="eyebrow">Report received</span>
          <h1>Thanks! Your report is under review</h1>
          <p>
            Our moderators will review the details and publish it if it meets the community
            guidelines.
          </p>
          <div className="status-tracker">
            <div className="complete">
              <span>
                <Check size={14} />
              </span>
              <strong>Submitted</strong>
            </div>
            <i />
            <div className="active">
              <span>2</span>
              <strong>Under review</strong>
            </div>
            <i />
            <div>
              <span>3</span>
              <strong>Published</strong>
            </div>
          </div>
          <div className="success-actions">
            <Link className="button primary" to="/community">
              View in feed
            </Link>
            <Link className="button secondary" to="/">
              Analyze another message
            </Link>
          </div>
        </div>
      </div>
    );
  return (
    <div className="container page report-form-page">
      <Link className="back-link" to="/community">
        <ArrowLeft size={14} /> Back to community
      </Link>
      <div className="form-heading">
        <span className="eyebrow">
          <Megaphone size={15} /> Community report
        </span>
        <h1>Report a scam</h1>
        <p>Your report can help someone recognize the same scam.</p>
      </div>
      <StepProgress step={step} />
      <section className="panel report-form">
        {step === 1 && (
          <div className="form-step">
            <div className="form-section-title">
              <span>1</span>
              <div>
                <h2>What happened?</h2>
                <p>Share the basic details. Don’t include passwords or OTPs.</p>
              </div>
            </div>
            <div className="field">
              <label>Scam type</label>
              <div className="choice-chips">
                {["Bank phishing", "Fake prize", "Job scam", "Investment", "Romance", "Other"].map(
                  (type) => (
                    <button
                      className={scamType === type ? "active" : ""}
                      onClick={() => setScamType(type)}
                      key={type}
                    >
                      {type}
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="form-row">
              <label className="field">
                <span>Channel</span>
                <select
                  value={channel}
                  onChange={(event) => setChannel(event.target.value as Channel)}
                >
                  {["SMS", "Telegram", "Facebook", "Phone call", "Email", "Website"].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span>
                  Date received <small>Optional</small>
                </span>
                <input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              </label>
            </div>
            <label className="field">
              <span>Message or URL</span>
              <textarea
                value={message}
                onChange={(event) => setMessage(event.target.value)}
                placeholder="Paste the scam message or suspicious URL..."
              />
              <small>{message.length} / 1,200</small>
            </label>
            <div className="field">
              <label>
                Screenshots <small>Optional</small>
              </label>
              <ScreenshotUploader images={images} onChange={setImages} />
            </div>
          </div>
        )}
        {step === 2 && (
          <div className="form-step">
            <div className="form-section-title">
              <span>2</span>
              <div>
                <h2>Add helpful details</h2>
                <p>These details help moderators understand the report.</p>
              </div>
            </div>
            <div className="field">
              <label>Did you lose money?</label>
              <div className="segmented">
                <button className={!lostMoney ? "active" : ""} onClick={() => setLostMoney(false)}>
                  No
                </button>
                <button className={lostMoney ? "active" : ""} onClick={() => setLostMoney(true)}>
                  Yes
                </button>
              </div>
            </div>
            {lostMoney && (
              <>
                <label className="field">
                  <span>
                    Approximate amount <small>Optional</small>
                  </span>
                  <select value={amount} onChange={(event) => setAmount(event.target.value)}>
                    <option value="">Select a range</option>
                    <option>Under $25</option>
                    <option>$25–$100</option>
                    <option>$100–$500</option>
                    <option>Over $500</option>
                  </select>
                </label>
                <div className="help-box">
                  <Shield size={19} />
                  <p>
                    <strong>Act quickly to protect your funds</strong>If you lost money, contact
                    your bank and local police immediately. <a href="#">Get help</a>
                  </p>
                </div>
              </>
            )}
            <label className="field">
              <span>
                Scammer’s phone number / account / URL <small>Optional</small>
              </span>
              <input
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                placeholder="e.g. +855 12 *** 456"
              />
              <small>Visible to others only after review.</small>
            </label>
            <label className="field">
              <span>
                What did they ask you to do? <small>Optional</small>
              </span>
              <textarea
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the request, payment method, or pressure they used..."
              />
            </label>
          </div>
        )}
        {step === 3 && (
          <div className="form-step">
            <div className="form-section-title">
              <span>3</span>
              <div>
                <h2>Review your report</h2>
                <p>This is how it will appear after moderator approval.</p>
              </div>
            </div>
            <ReportCard report={draft} />
            <div className="privacy-banner">
              <ShieldCheck size={20} />
              <p>
                <strong>Privacy check complete</strong>We detected a phone number and a name.
                They’ll be masked before publishing. <button>Review masks</button>
              </p>
            </div>
            <div className="confirm-list">
              <ConfirmCheckbox checked={anonymous} onChange={setAnonymous}>
                Post anonymously
              </ConfirmCheckbox>
              <ConfirmCheckbox checked={confirmed} onChange={setConfirmed}>
                I confirm this is a real report and contains no false accusations.
              </ConfirmCheckbox>
            </div>
          </div>
        )}
        <div className="form-footer">
          {step > 1 ? (
            <button className="button secondary" onClick={() => setStep(step - 1)}>
              <ArrowLeft size={16} /> Back
            </button>
          ) : (
            <span />
          )}
          {step < 3 ? (
            <button
              className="button primary"
              disabled={step === 1 && !message.trim()}
              onClick={() => setStep(step + 1)}
            >
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button
              className="button primary"
              disabled={!confirmed || !message.trim()}
              onClick={submit}
            >
              <Send size={16} /> Submit report
            </button>
          )}
        </div>
      </section>
    </div>
  );
}

type Comment = { id: string; name: string; time: string; text: string; moderator?: boolean };
const initialComments: Comment[] = [
  {
    id: "c1",
    name: "SafeMate Moderator",
    time: "1h ago",
    text: "We verified that this domain is not affiliated with ABA Bank. Do not open the link or enter any account information.",
    moderator: true,
  },
  {
    id: "c2",
    name: "Anonymous Gecko",
    time: "48m ago",
    text: "My family received the same SMS this morning. The wording was exactly the same.",
  },
  {
    id: "c3",
    name: "User_2841",
    time: "22m ago",
    text: "I reported the sender to my mobile provider and blocked the number.",
  },
];

export function CommentItem({ comment }: { comment: Comment }) {
  const [helpful, setHelpful] = useState(false);
  return (
    <article className={`comment-item ${comment.moderator ? "moderator" : ""}`}>
      <span className="comment-avatar">
        {comment.moderator ? <ShieldCheck size={18} /> : <UserRound size={18} />}
      </span>
      <div>
        <div className="comment-author">
          <strong>{comment.name}</strong>
          {comment.moderator && <span>Moderator</span>}
          <small>{comment.time}</small>
        </div>
        <p>{comment.text}</p>
        <div>
          <button className={helpful ? "active" : ""} onClick={() => setHelpful(!helpful)}>
            <ThumbsUp size={13} /> Helpful{helpful ? " · 1" : ""}
          </button>
          <button>Reply</button>
        </div>
      </div>
    </article>
  );
}

export function ReportDetailPage() {
  const { id } = useParams();
  const { reports } = useCommunity();
  const { toast } = useApp();
  const report = reports.find((item) => item.id === id) ?? reports[0];
  const [comments, setComments] = useState(initialComments);
  const [comment, setComment] = useState("");
  const [gotToo, setGotToo] = useState(false);
  const [helpful, setHelpful] = useState(false);
  const related = reports
    .filter((item) => item.id !== report.id && item.scamType === report.scamType)
    .slice(0, 3);
  const post = () => {
    if (!comment.trim()) return;
    setComments([
      ...comments,
      { id: crypto.randomUUID(), name: "You", time: "just now", text: comment },
    ]);
    setComment("");
    toast("Comment posted");
  };
  return (
    <div className="container page report-detail-page">
      <Link className="back-link" to="/community">
        <ArrowLeft size={14} /> Back to community
      </Link>
      <div className="detail-grid">
        <div>
          <ReportCard report={report} full />
          {report.screenshots?.length ? (
            <div className="screenshot-gallery">
              {report.screenshots.map((image) => (
                <img src={image} alt="Report evidence" key={image} />
              ))}
            </div>
          ) : null}
        </div>
        <section className="panel analysis-panel">
          <div className="analysis-panel-head">
            <span>
              <Sparkles size={17} />
            </span>
            <div>
              <h2>SafeMate analysis</h2>
              <p>Automated signal assessment</p>
            </div>
          </div>
          <div className="mini-score">
            <strong>{report.score}</strong>
            <div>
              <RiskBadge risk={report.risk} />
              <span>Risk score out of 100</span>
            </div>
          </div>
          <div className="signals">
            <SignalBar
              label="Rule-based checks"
              value={report.score + 2 > 100 ? 100 : report.score + 2}
              risk={report.risk}
            />
            <SignalBar label="AI classifier (SCAMBERT)" value={report.score} risk={report.risk} />
            <SignalBar
              label="Link reputation"
              value={Math.max(report.score - 6, 48)}
              risk={report.risk}
            />
          </div>
          <p className="analysis-note">
            <HelpCircle size={14} /> Automated assessments may not be 100% accurate.
          </p>
        </section>
      </div>
      <section className="similar-section">
        <div className="section-title-row">
          <h2>Similar reports</h2>
          <Link to="/community">
            View all <ArrowRight size={14} />
          </Link>
        </div>
        <div className="similar-row">
          {related.length
            ? related.map((item) => <ReportCard key={item.id} report={item} compact />)
            : reports.slice(0, 3).map((item) => <ReportCard key={item.id} report={item} compact />)}
        </div>
      </section>
      <section className="panel comments-section">
        <div className="comments-heading">
          <div>
            <h2>Community discussion</h2>
            <p>{comments.length} comments</p>
          </div>
          <MessageCircle size={20} />
        </div>
        <div className="comment-compose">
          <span>
            <UserRound size={18} />
          </span>
          <textarea
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Add a helpful comment..."
          />
          <button onClick={post} disabled={!comment.trim()}>
            <Send size={16} />
          </button>
        </div>
        <div className="comment-list">
          {comments.map((item) => (
            <CommentItem comment={item} key={item.id} />
          ))}
        </div>
      </section>
      <div className="sticky-report-actions panel">
        <ActionButton
          active={gotToo}
          onClick={() => {
            setGotToo(!gotToo);
            toast(gotToo ? "Removed" : "Thanks for confirming");
          }}
          icon={<UsersRound size={16} />}
        >
          I got this too
        </ActionButton>
        <ActionButton
          active={helpful}
          onClick={() => setHelpful(!helpful)}
          icon={<ThumbsUp size={16} />}
        >
          Helpful
        </ActionButton>
        <ActionButton onClick={() => toast("Share link copied")} icon={<Share2 size={16} />}>
          Share
        </ActionButton>
        <ActionButton onClick={() => toast("Post reported for review")} icon={<Flag size={16} />}>
          Report this post
        </ActionButton>
      </div>
    </div>
  );
}

export function MyReportsPage() {
  const { reports } = useCommunity();
  const mine = reports.filter((report) => report.own);
  const display = [
    ...mine,
    { ...initialReports[2], id: "mine-1", own: true },
    { ...initialReports[0], id: "mine-2", own: true },
    {
      ...initialReports[7],
      id: "mine-3",
      status: "rejected" as const,
      rejectionReason: "Not enough information",
      own: true,
    },
  ];
  return (
    <div className="container page">
      <div className="community-heading">
        <div>
          <span className="eyebrow">
            <FileEdit size={15} /> Your contributions
          </span>
          <h1>My Reports</h1>
          <p>Track reviews and see how your reports help the community.</p>
        </div>
        <Link className="button primary" to="/community/report">
          <Megaphone size={16} /> New report
        </Link>
      </div>
      <div className="my-report-stats">
        <StatCard
          value={String(
            display
              .filter((item) => item.status === "verified")
              .reduce((total, item) => total + item.gotToo, 0),
          )}
          label="People helped"
        />
        <StatCard
          value={String(display.filter((item) => item.status === "verified").length)}
          label="Reports published"
        />
      </div>
      <section className="panel my-reports-list">
        {display.map((report) => (
          <div className="my-report-row" key={report.id}>
            <div className="my-report-main">
              <StatusBadge status={report.status} />
              <strong>{report.scamType}</strong>
              <p>{report.message}</p>
              {report.rejectionReason && (
                <span className="rejection-reason">
                  <AlertTriangle size={14} /> {report.rejectionReason}
                </span>
              )}
            </div>
            <div className="my-report-side">
              <span>{report.time}</span>
              {report.status === "rejected" ? (
                <Link
                  className="button secondary"
                  to="/community/report"
                  state={{ scamType: report.scamType, message: report.message, risk: report.risk }}
                >
                  <FileEdit size={14} /> Edit and resubmit
                </Link>
              ) : (
                <Link className="button ghost" to={`/community/report/${report.id}`}>
                  <Eye size={14} /> View
                </Link>
              )}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

export function ModerationRow({ report }: { report: CommunityReport }) {
  const { updateReport } = useCommunity();
  const { toast } = useApp();
  const [reason, setReason] = useState("Not enough information");
  return (
    <tr>
      <td>
        <p>{report.message}</p>
        <small>{report.author}</small>
      </td>
      <td>
        <span className="type-chip">{report.scamType}</span>
      </td>
      <td>
        <span className={`risk-score-text ${report.risk}`}>{report.score}</span>
      </td>
      <td>{report.gotToo}</td>
      <td>{report.time}</td>
      <td>
        <div className="moderation-actions">
          <button
            className="approve"
            onClick={() => {
              updateReport(report.id, { status: "verified" });
              toast("Report approved and published");
            }}
          >
            <Check size={13} /> Approve
          </button>
          <select
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            aria-label="Rejection reason"
          >
            <option>Not enough information</option>
            <option>Cannot verify claim</option>
            <option>Contains personal data</option>
          </select>
          <button
            onClick={() => {
              updateReport(report.id, { status: "rejected", rejectionReason: reason });
              toast("Report rejected");
            }}
          >
            Reject
          </button>
          <button onClick={() => toast("Marked as duplicate")}>Duplicate</button>
          <button onClick={() => toast("Report merged")}>Merge</button>
        </div>
      </td>
    </tr>
  );
}

export function ModerationPage() {
  const { reports } = useCommunity();
  const pending = reports.filter((report) => report.status === "review");
  return (
    <div className="container page moderation-page">
      <div className="community-heading">
        <div>
          <span className="eyebrow">
            <ShieldCheck size={15} /> Moderator demo
          </span>
          <h1>Review queue</h1>
          <p>Review community submissions before they are published.</p>
        </div>
        <span className="count-pill">{pending.length} pending</span>
      </div>
      <section className="panel moderation-table-wrap">
        {pending.length ? (
          <table className="moderation-table">
            <thead>
              <tr>
                <th>Preview</th>
                <th>Scam type</th>
                <th>AI risk</th>
                <th>Reports</th>
                <th>Submitted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((report) => (
                <ModerationRow report={report} key={report.id} />
              ))}
            </tbody>
          </table>
        ) : (
          <div className="community-empty">
            <CheckCircle2 size={28} />
            <h2>Queue cleared</h2>
            <p>There are no reports waiting for review.</p>
          </div>
        )}
      </section>
    </div>
  );
}

import { browser } from "$app/env";
import type {
  AdviceCode,
  AnalysisFlag,
  AnalysisResult,
  AnalysisSignal,
  Comment,
  FlagCode,
  InputKind,
  Report,
  RiskLevel,
  SafeMateApi,
  ScamTypeCode,
  SubmitReportInput,
  TextSpan,
} from "./types";

const ANALYSES_STORAGE_KEY = "safemate-mock-analyses-v1";
const REPORTS_STORAGE_KEY = "safemate-mock-reports-v1";
const COMMENTS_STORAGE_KEY = "safemate-mock-comments-v1";

const now = Date.now();
const hoursAgo = (h: number) => new Date(now - h * 3_600_000).toISOString();
const minsAgo = (m: number) => new Date(now - m * 60_000).toISOString();
const daysAgo = (d: number) => new Date(now - d * 86_400_000).toISOString();

function extractUrls(text: string): string[] {
  const matches = text.match(/https?:\/\/[^\s]+/gi);
  return matches ? Array.from(new Set(matches)) : [];
}

function findSpans(content: string, riskLevel: RiskLevel): TextSpan[] {
  const pattern =
    riskLevel === "SCAM"
      ? /(urgent|bank|account has been suspended|verify now|otp|http\S+|24h|ធនាគារ|ចុចតំណ)/gi
      : riskLevel === "WARNING"
        ? /(congratulations|winner|free|prize|limited offer|រង្វាន់|ឈ្នះ)/gi
        : null;

  if (!pattern) return [];
  const spans: TextSpan[] = [];
  for (const match of content.matchAll(pattern)) {
    if (match.index !== undefined) {
      spans.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
      });
    }
  }
  return spans;
}

function classify(content: string, kind: InputKind): RiskLevel {
  const text = content.trim().toLowerCase();
  if (kind === "screenshot") return "SCAM";
  if (text.length < 4) return "UNKNOWN";
  if (kind === "url") {
    if (text.includes("google.com") || text.includes("wikipedia.org")) return "LOW_RISK";
    if (/bit\.ly|free|login|\.xyz|\.top|\.click/.test(text)) return "SCAM";
    return "WARNING";
  }
  if (/verify|account suspended|otp|bank|bit\.ly|urgent|click here|ធនាគារ|ចុចតំណ/.test(text)) {
    return "SCAM";
  }
  if (/congratulations|winner|prize|free|limited offer|រង្វាន់|ឈ្នះ|ការងារ/.test(text)) {
    return "WARNING";
  }
  return "LOW_RISK";
}

function buildAssessment(
  id: string,
  content: string,
  kind: InputKind,
  forcedRisk?: RiskLevel,
  createdAt = new Date().toISOString(),
  imageUrl?: string,
): AnalysisResult {
  const riskLevel = forcedRisk ?? classify(content, kind);
  const spans = findSpans(content, riskLevel);
  const urls = extractUrls(content);
  const ocrText =
    kind === "screenshot"
      ? "Your account has been suspended. Verify now: http://abc-bank-secure.xyz"
      : undefined;

  const mapSpan = (index: number): TextSpan | undefined => spans[index];

  const templates: Record<
    RiskLevel,
    {
      score: number;
      confidence: number;
      scamType: ScamTypeCode;
      flags: AnalysisFlag[];
      signals: AnalysisSignal[];
      advice: AdviceCode[];
    }
  > = {
    SCAM: {
      score: 92,
      confidence: 0.94,
      scamType: kind === "url" ? "PHISHING_LINK" : "BANK_PHISHING",
      flags: [
        { code: "CREATES_URGENCY", span: mapSpan(0) },
        { code: "IMPERSONATES_ORG", span: mapSpan(1) },
        { code: "SUSPICIOUS_DOMAIN", span: mapSpan(2) },
        { code: "REQUESTS_SENSITIVE", span: mapSpan(3) },
      ],
      signals: [
        { code: "RULES", value: 96 },
        { code: "SCAMBERT", value: 91 },
        { code: "LINK_REPUTATION", value: 89 },
      ],
      advice: ["DO_NOT_CLICK", "NO_OTP_PASSWORD", "CONTACT_BANK_APP", "BLOCK_REPORT"],
    },
    WARNING: {
      score: 58,
      confidence: 0.78,
      scamType: /job|position|weekly|ការងារ/i.test(content) ? "JOB_SCAM" : "FAKE_PRIZE",
      flags: [
        { code: "TOO_GOOD_TRUE", span: mapSpan(0) },
        { code: "PROMO_PRESSURE", span: mapSpan(1) },
        { code: "UNVERIFIED_SENDER" },
      ],
      signals: [
        { code: "RULES", value: 64 },
        { code: "SCAMBERT", value: 58 },
        { code: "LINK_REPUTATION", value: 38 },
      ],
      advice: ["NO_UPFRONT_FEE", "VERIFY_SENDER", "SEARCH_OFFICIAL", "STOP_IF_PERSONAL"],
    },
    LOW_RISK: {
      score: 8,
      confidence: 0.91,
      scamType: "NONE",
      flags: [{ code: "NO_PRESSURE" }, { code: "NO_SENSITIVE_REQUEST" }],
      signals: [
        { code: "RULES", value: 6 },
        { code: "SCAMBERT", value: 9 },
        { code: "LINK_REPUTATION", value: kind === "url" ? 10 : 4 },
      ],
      advice: ["CONFIRM_SENDER", "KEEP_PRIVATE", "STAY_ALERT"],
    },
    UNKNOWN: {
      score: 42,
      confidence: 0.31,
      scamType: "OTHER",
      flags: [{ code: "INSUFFICIENT_CONTEXT" }],
      signals: [
        { code: "RULES", value: 30 },
        { code: "SCAMBERT", value: 42 },
        { code: "LINK_REPUTATION", value: 25 },
      ],
      advice: ["CONFIRM_SENDER", "VERIFY_SENDER", "KEEP_PRIVATE"],
    },
  };

  const preset = templates[riskLevel];
  return {
    id,
    kind,
    content: ocrText ?? content,
    imageUrl,
    status: "DONE",
    riskLevel,
    score: preset.score,
    confidence: preset.confidence,
    scamType: preset.scamType,
    flags: preset.flags,
    signals: preset.signals,
    advice: preset.advice,
    source: {
      ocr: ocrText,
      urls: ocrText ? extractUrls(ocrText) : urls,
    },
    createdAt,
  };
}

const seedAnalyses: AnalysisResult[] = [
  buildAssessment(
    "sample-1",
    "URGENT: Your bank account has been suspended. Verify now at http://abc-bank-secure.xyz or it will be closed in 24h.",
    "message",
    "SCAM",
    hoursAgo(2),
  ),
  buildAssessment(
    "sample-2",
    "Congratulations! You are our lucky winner. Claim your free prize today.",
    "message",
    "WARNING",
    hoursAgo(4),
  ),
  buildAssessment("sample-3", "https://www.google.com/security", "url", "LOW_RISK", daysAgo(1)),
  buildAssessment(
    "sample-4",
    "Earn $5,000 weekly from home. Limited positions—apply now!",
    "message",
    "WARNING",
    daysAgo(1),
  ),
  buildAssessment("sample-5", "https://bit.ly/secure-login-now", "url", "SCAM", daysAgo(3)),
  buildAssessment(
    "sample-6",
    "Dinner is at 7. See you at the usual place!",
    "message",
    "LOW_RISK",
    daysAgo(4),
  ),
  buildAssessment(
    "sample-km-1",
    "ធនាគារ៖ គណនីរបស់អ្នកត្រូវបានផ្អាក។ សូមចុចតំណ និងបញ្ចូល OTP ឥឡូវនេះ។",
    "message",
    "SCAM",
    hoursAgo(5),
  ),
  buildAssessment(
    "sample-km-2",
    "អបអរសាទរ! អ្នកបានឈ្នះរង្វាន់ទូរសព្ទថ្មី។ សូមបង់ថ្លៃដឹកជញ្ជូន។",
    "message",
    "WARNING",
    daysAgo(1),
  ),
  buildAssessment(
    "sample-km-3",
    "សួស្តី! យើងជួបគ្នានៅម៉ោង 7 ល្ងាចដូចធម្មតា។",
    "message",
    "LOW_RISK",
    daysAgo(5),
  ),
];

const seedReports: Report[] = [
  {
    id: "cr-1",
    riskLevel: "SCAM",
    score: 96,
    scamType: "BANK_PHISHING",
    status: "verified",
    message:
      "Your ABA account is locked. Verify at http://aba-secure-login.xyz or access will be permanently disabled.",
    channel: "SMS",
    createdAt: hoursAgo(2),
    gotToo: 128,
    helpful: 82,
    commentsCount: 16,
    author: "Anonymous Panda",
    redFlags: ["URGENCY", "FAKE_LINK", "IMPERSONATION"],
  },
  {
    id: "cr-2",
    riskLevel: "WARNING",
    score: 63,
    scamType: "FAKE_PRIZE",
    status: "verified",
    message:
      "Congratulations! You won a free iPhone. Pay a $5 delivery fee to +855 12 *** 456 to receive it.",
    channel: "Facebook",
    createdAt: hoursAgo(4),
    gotToo: 74,
    helpful: 51,
    commentsCount: 9,
    author: "User_4821",
    redFlags: ["UNEXPECTED_PRIZE", "PAYMENT_REQUEST"],
  },
  {
    id: "cr-3",
    riskLevel: "SCAM",
    score: 91,
    scamType: "JOB_SCAM",
    status: "review",
    message:
      "Part-time job: earn $100/day liking videos. Contact our hiring manager on Telegram @quick_cash_***.",
    channel: "Telegram",
    createdAt: hoursAgo(5),
    gotToo: 46,
    helpful: 29,
    commentsCount: 12,
    author: "Anonymous Gecko",
    redFlags: ["HIGH_EARNINGS", "MOVES_TELEGRAM", "NO_INTERVIEW"],
    own: true,
  },
  {
    id: "cr-4",
    riskLevel: "SCAM",
    score: 94,
    scamType: "INVESTMENT",
    status: "verified",
    message:
      "Invest $50 and get $500 in 3 days. Guaranteed return. Message Mr. S*** now before this closes.",
    channel: "Telegram",
    createdAt: hoursAgo(7),
    gotToo: 92,
    helpful: 77,
    commentsCount: 21,
    author: "Anonymous Lotus",
    redFlags: ["GUARANTEED_PROFIT", "UNREALISTIC_RETURN", "URGENCY"],
  },
  {
    id: "cr-5",
    riskLevel: "SCAM",
    score: 89,
    scamType: "BANK_PHISHING",
    status: "verified",
    message:
      "ABA Security: unusual transfer detected. Confirm your OTP at aba-check-***.top immediately.",
    channel: "SMS",
    createdAt: daysAgo(1),
    gotToo: 61,
    helpful: 44,
    commentsCount: 8,
    author: "User_1907",
    redFlags: ["OTP_REQUEST", "FAKE_LINK", "IMPERSONATION"],
    own: true,
  },
  {
    id: "cr-6",
    riskLevel: "WARNING",
    score: 58,
    scamType: "ROMANCE",
    status: "review",
    message:
      "I am stuck at the airport and need $200 for a ticket. Please send it to account *** 819 today.",
    channel: "Facebook",
    createdAt: daysAgo(1),
    gotToo: 18,
    helpful: 12,
    commentsCount: 7,
    author: "Anonymous Palm",
    redFlags: ["EMERGENCY_STORY", "MONEY_REQUEST"],
  },
  {
    id: "cr-7",
    riskLevel: "SCAM",
    score: 86,
    scamType: "OTHER",
    status: "verified",
    message:
      "Police notice: a case has been opened in your name. Call +855 96 *** 221 and pay the settlement today.",
    channel: "Phone call",
    createdAt: daysAgo(2),
    gotToo: 38,
    helpful: 32,
    commentsCount: 11,
    author: "Anonymous Cloud",
    redFlags: ["AUTHORITY_IMPERSONATION", "THREAT", "PAYMENT_REQUEST"],
  },
  {
    id: "cr-8",
    riskLevel: "WARNING",
    score: 55,
    scamType: "FAKE_PRIZE",
    status: "verified",
    message:
      "You have been selected for a $500 shopping voucher. Complete a short form and pay shipping.",
    channel: "Email",
    createdAt: daysAgo(2),
    gotToo: 27,
    helpful: 19,
    commentsCount: 5,
    author: "User_7754",
    redFlags: ["UNEXPECTED_REWARD", "FEE_REQUEST"],
  },
  {
    id: "cr-9",
    riskLevel: "SCAM",
    score: 93,
    scamType: "JOB_SCAM",
    status: "verified",
    message:
      "Hotel hiring urgently. No experience needed. Deposit $30 for your uniform before interview.",
    channel: "Telegram",
    createdAt: daysAgo(3),
    gotToo: 53,
    helpful: 39,
    commentsCount: 14,
    author: "Anonymous Krama",
    redFlags: ["UPFRONT_FEE", "NO_INTERVIEW", "URGENCY"],
  },
  {
    id: "cr-10",
    riskLevel: "SCAM",
    score: 88,
    scamType: "INVESTMENT",
    status: "review",
    message:
      "Join our private crypto group. Our AI bot returns 20% daily. Limited Cambodia accounts available.",
    channel: "Website",
    createdAt: daysAgo(3),
    gotToo: 31,
    helpful: 22,
    commentsCount: 6,
    author: "User_2468",
    redFlags: ["GUARANTEED_PROFIT", "CRYPTO_PAYMENT", "ARTIFICIAL_SCARCITY"],
  },
  {
    id: "cr-km-1",
    riskLevel: "SCAM",
    score: 95,
    scamType: "BANK_PHISHING",
    status: "verified",
    message: "សារ ABA៖ គណនីរបស់អ្នកត្រូវបានចាក់សោ។ សូមចុចតំណ aba-verify-***.xyz និងបញ្ចូល OTP។",
    channel: "SMS",
    createdAt: hoursAgo(4),
    gotToo: 67,
    helpful: 49,
    commentsCount: 8,
    author: "Anonymous Angkor",
    redFlags: ["URGENCY", "FAKE_LINK", "IMPERSONATION"],
  },
  {
    id: "cr-km-2",
    riskLevel: "WARNING",
    score: 61,
    scamType: "FAKE_PRIZE",
    status: "verified",
    message: "អបអរសាទរ! អ្នកបានឈ្នះរង្វាន់ទូរសព្ទថ្មី។ សូមបង់ $5 សម្រាប់ថ្លៃដឹកជញ្ជូន។",
    channel: "Facebook",
    createdAt: daysAgo(1),
    gotToo: 35,
    helpful: 24,
    commentsCount: 5,
    author: "Anonymous Mekong",
    redFlags: ["UNEXPECTED_PRIZE", "PAYMENT_REQUEST"],
  },
  {
    id: "cr-km-3",
    riskLevel: "SCAM",
    score: 88,
    scamType: "JOB_SCAM",
    status: "review",
    message: "ការងារក្រៅម៉ោង រកបាន $100 ក្នុងមួយថ្ងៃដោយចុច Like វីដេអូ។ ទាក់ទងតាម Telegram។",
    channel: "Telegram",
    createdAt: hoursAgo(2),
    gotToo: 29,
    helpful: 17,
    commentsCount: 4,
    author: "User_6024",
    redFlags: ["HIGH_EARNINGS", "MOVES_TELEGRAM", "NO_INTERVIEW"],
  },
  {
    id: "mine-rejected-1",
    riskLevel: "WARNING",
    score: 55,
    scamType: "FAKE_PRIZE",
    status: "rejected",
    message:
      "You have been selected for a $500 shopping voucher. Complete a short form and pay shipping.",
    channel: "Email",
    createdAt: daysAgo(2),
    gotToo: 27,
    helpful: 19,
    commentsCount: 5,
    author: "You",
    redFlags: ["UNEXPECTED_REWARD", "FEE_REQUEST"],
    own: true,
    rejectionReason: "NOT_ENOUGH_INFO",
  },
];

const seedComments: Comment[] = [
  {
    id: "c1",
    reportId: "cr-1",
    author: "SafeMate Moderator",
    createdAt: hoursAgo(1),
    text: "We verified that this domain is not affiliated with ABA Bank. Do not open the link or enter any account information.",
    moderator: true,
    helpfulCount: 14,
  },
  {
    id: "c2",
    reportId: "cr-1",
    author: "Anonymous Gecko",
    createdAt: minsAgo(48),
    text: "My family received the same SMS this morning. The wording was exactly the same.",
    helpfulCount: 6,
  },
  {
    id: "c3",
    reportId: "cr-1",
    author: "User_2841",
    createdAt: minsAgo(22),
    text: "I reported the sender to my mobile provider and blocked the number.",
    helpfulCount: 3,
  },
];

// Tracks creation timestamp for mock PENDING -> RUNNING -> DONE polling
const pendingStartTimes = new Map<string, number>();

function loadFromSession<T>(key: string, fallback: T): T {
  if (!browser) return fallback;
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) return JSON.parse(raw) as T;
  } catch {
    // Ignore parse/storage errors.
  }
  return fallback;
}

function saveToSession<T>(key: string, value: T) {
  if (!browser) return;
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors.
  }
}

let analysesCache: AnalysisResult[] | null = null;
let reportsCache: Report[] | null = null;
let commentsCache: Comment[] | null = null;

function getAnalysesStore(): AnalysisResult[] {
  if (!analysesCache) {
    analysesCache = loadFromSession<AnalysisResult[]>(ANALYSES_STORAGE_KEY, [...seedAnalyses]);
  }
  return analysesCache;
}

function setAnalysesStore(next: AnalysisResult[]) {
  analysesCache = next;
  saveToSession(ANALYSES_STORAGE_KEY, next);
}

function getReportsStore(): Report[] {
  if (!reportsCache) {
    reportsCache = loadFromSession<Report[]>(REPORTS_STORAGE_KEY, [...seedReports]);
  }
  return reportsCache;
}

function setReportsStore(next: Report[]) {
  reportsCache = next;
  saveToSession(REPORTS_STORAGE_KEY, next);
}

function getCommentsStore(): Comment[] {
  if (!commentsCache) {
    commentsCache = loadFromSession<Comment[]>(COMMENTS_STORAGE_KEY, [...seedComments]);
  }
  return commentsCache;
}

function setCommentsStore(next: Comment[]) {
  commentsCache = next;
  saveToSession(COMMENTS_STORAGE_KEY, next);
}

function createPendingAnalysis(content: string, kind: InputKind, imageUrl?: string): AnalysisResult {
  const id = `an-${crypto.randomUUID().slice(0, 8)}`;
  pendingStartTimes.set(id, Date.now());
  const pending: AnalysisResult = {
    id,
    kind,
    content,
    imageUrl,
    status: "PENDING",
    riskLevel: "UNKNOWN",
    score: 0,
    confidence: 0,
    scamType: "NONE",
    flags: [],
    signals: [],
    advice: [],
    source: { urls: extractUrls(content) },
    createdAt: new Date().toISOString(),
  };
  setAnalysesStore([pending, ...getAnalysesStore()]);
  return pending;
}

export const mockApi: SafeMateApi = {
  async analyzeText(text: string) {
    return createPendingAnalysis(text, "message");
  },

  async analyzeUrl(url: string) {
    return createPendingAnalysis(url, "url");
  },

  async analyzeImage(file: File, previewUrl?: string) {
    return createPendingAnalysis(file.name, "screenshot", previewUrl);
  },

  async getAnalysis(id: string) {
    const store = getAnalysesStore();
    const index = store.findIndex((item) => item.id === id);
    if (index === -1) return null;

    const current = store[index];
    if (current.status === "DONE" || current.status === "FAILED") {
      return current;
    }

    const startedAt = pendingStartTimes.get(id) ?? new Date(current.createdAt).getTime();
    const elapsed = Date.now() - startedAt;
    const totalDuration = current.kind === "screenshot" ? 2300 : 1850;

    if (elapsed < 450) {
      return current;
    }
    if (elapsed < totalDuration) {
      const running: AnalysisResult = { ...current, status: "RUNNING" };
      const updated = [...store];
      updated[index] = running;
      setAnalysesStore(updated);
      return running;
    }

    if (current.content.toLowerCase().includes("simulate-error")) {
      const failed: AnalysisResult = {
        ...current,
        status: "FAILED",
        errorCode: "ANALYSIS_FAILED",
      };
      const updated = [...store];
      updated[index] = failed;
      setAnalysesStore(updated);
      return failed;
    }

    const done = buildAssessment(
      current.id,
      current.content,
      current.kind,
      undefined,
      current.createdAt,
      current.imageUrl,
    );
    const updated = [...store];
    updated[index] = done;
    setAnalysesStore(updated);
    return done;
  },

  async listHistory() {
    return getAnalysesStore().filter((item) => item.status === "DONE");
  },

  async listReports() {
    return getReportsStore();
  },

  async getReport(id: string) {
    return getReportsStore().find((item) => item.id === id) ?? null;
  },

  async submitReport(input: SubmitReportInput) {
    const inferredRisk: RiskLevel =
      input.riskLevel ??
      (/(bank|otp|verify|invest|job)/i.test(input.message) ? "SCAM" : "WARNING");
    const created: Report = {
      id: `cr-${crypto.randomUUID().slice(0, 8)}`,
      riskLevel: inferredRisk,
      score: inferredRisk === "SCAM" ? 91 : 58,
      scamType: input.scamType,
      status: "review",
      message: input.message,
      channel: input.channel,
      createdAt: new Date().toISOString(),
      gotToo: 0,
      helpful: 0,
      commentsCount: 0,
      author: input.anonymous ? "Anonymous" : "You",
      description: input.description || undefined,
      redFlags: ["URGENCY", "UNVERIFIED_SENDER"],
      screenshots: input.screenshots,
      own: true,
    };
    setReportsStore([created, ...getReportsStore()]);
    return created;
  },

  async updateReport(id: string, patch: Partial<Report>) {
    const store = getReportsStore();
    const index = store.findIndex((item) => item.id === id);
    if (index === -1) return null;
    const next = { ...store[index], ...patch };
    const updated = [...store];
    updated[index] = next;
    setReportsStore(updated);
    return next;
  },

  async listComments(reportId: string) {
    const all = getCommentsStore();
    const matching = all.filter((c) => c.reportId === reportId);
    if (matching.length > 0) return matching;
    // Show sample thread on seeded reports so every detail page feels alive
    if (reportId.startsWith("cr-")) {
      return seedComments.map((c) => ({ ...c, id: `${reportId}-${c.id}`, reportId }));
    }
    return [];
  },

  async addComment(reportId: string, text: string) {
    const created: Comment = {
      id: `cm-${crypto.randomUUID().slice(0, 8)}`,
      reportId,
      author: "You",
      createdAt: new Date().toISOString(),
      text,
      helpfulCount: 0,
    };
    setCommentsStore([...getCommentsStore(), created]);
    return created;
  },
};

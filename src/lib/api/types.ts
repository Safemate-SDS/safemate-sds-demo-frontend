export type RiskLevel = "SCAM" | "WARNING" | "LOW_RISK" | "UNKNOWN";
export type AnalysisStatus = "PENDING" | "RUNNING" | "DONE" | "FAILED";
export type InputKind = "message" | "url" | "screenshot";

export type ScamTypeCode =
  | "BANK_PHISHING"
  | "PHISHING_LINK"
  | "FAKE_PRIZE"
  | "JOB_SCAM"
  | "INVESTMENT"
  | "ROMANCE"
  | "OTHER"
  | "NONE";

export type FlagCode =
  | "CREATES_URGENCY"
  | "IMPERSONATES_ORG"
  | "SUSPICIOUS_DOMAIN"
  | "REQUESTS_SENSITIVE"
  | "TOO_GOOD_TRUE"
  | "PROMO_PRESSURE"
  | "UNVERIFIED_SENDER"
  | "NO_PRESSURE"
  | "NO_SENSITIVE_REQUEST"
  | "INSUFFICIENT_CONTEXT";

export type SignalCode = "RULES" | "SCAMBERT" | "LINK_REPUTATION";

export type AdviceCode =
  | "DO_NOT_CLICK"
  | "NO_OTP_PASSWORD"
  | "CONTACT_BANK_APP"
  | "BLOCK_REPORT"
  | "NO_UPFRONT_FEE"
  | "VERIFY_SENDER"
  | "SEARCH_OFFICIAL"
  | "STOP_IF_PERSONAL"
  | "CONFIRM_SENDER"
  | "KEEP_PRIVATE"
  | "STAY_ALERT";

export interface TextSpan {
  start: number;
  end: number;
  text: string;
}

export interface AnalysisFlag {
  code: FlagCode;
  span?: TextSpan;
}

export interface AnalysisSignal {
  code: SignalCode;
  value: number;
}

export interface AnalysisSource {
  ocr?: string;
  urls: string[];
}

export interface AnalysisResult {
  id: string;
  kind: InputKind;
  content: string;
  imageUrl?: string;
  status: AnalysisStatus;
  riskLevel: RiskLevel;
  score: number;
  confidence: number;
  scamType: ScamTypeCode;
  flags: AnalysisFlag[];
  signals: AnalysisSignal[];
  advice: AdviceCode[];
  source: AnalysisSource;
  createdAt: string;
  errorCode?: string;
}

export type ReportStatus = "verified" | "review" | "rejected";
export type ChannelCode = "SMS" | "Telegram" | "Facebook" | "Phone call" | "Email" | "Website";

export type RedFlagCode =
  | "URGENCY"
  | "FAKE_LINK"
  | "IMPERSONATION"
  | "UNEXPECTED_PRIZE"
  | "PAYMENT_REQUEST"
  | "HIGH_EARNINGS"
  | "MOVES_TELEGRAM"
  | "NO_INTERVIEW"
  | "GUARANTEED_PROFIT"
  | "UNREALISTIC_RETURN"
  | "OTP_REQUEST"
  | "EMERGENCY_STORY"
  | "MONEY_REQUEST"
  | "AUTHORITY_IMPERSONATION"
  | "THREAT"
  | "UNEXPECTED_REWARD"
  | "FEE_REQUEST"
  | "UPFRONT_FEE"
  | "CRYPTO_PAYMENT"
  | "ARTIFICIAL_SCARCITY"
  | "UNVERIFIED_SENDER";

export type RejectionReasonCode = "NOT_ENOUGH_INFO" | "CANNOT_VERIFY" | "PERSONAL_DATA";

export interface Report {
  id: string;
  riskLevel: RiskLevel;
  score: number;
  scamType: Exclude<ScamTypeCode, "NONE" | "PHISHING_LINK">;
  status: ReportStatus;
  message: string;
  channel: ChannelCode;
  createdAt: string;
  gotToo: number;
  helpful: number;
  commentsCount: number;
  author: string;
  description?: string;
  redFlags: RedFlagCode[];
  screenshots?: string[];
  own?: boolean;
  rejectionReason?: RejectionReasonCode;
}

export interface SubmitReportInput {
  scamType: Report["scamType"];
  channel: ChannelCode;
  date?: string;
  message: string;
  screenshots?: string[];
  lostMoney?: boolean;
  amount?: string;
  identifier?: string;
  description?: string;
  anonymous: boolean;
  riskLevel?: RiskLevel;
}

export interface Comment {
  id: string;
  reportId: string;
  author: string;
  createdAt: string;
  text: string;
  moderator?: boolean;
  helpfulCount: number;
}

export type RiskCssClass = "dangerous" | "suspicious" | "safe" | "unknown";

export function riskToClass(riskLevel: RiskLevel): RiskCssClass {
  switch (riskLevel) {
    case "SCAM":
      return "dangerous";
    case "WARNING":
      return "suspicious";
    case "LOW_RISK":
      return "safe";
    case "UNKNOWN":
      return "unknown";
  }
}

export interface SafeMateApi {
  analyzeText(text: string): Promise<AnalysisResult>;
  analyzeUrl(url: string): Promise<AnalysisResult>;
  analyzeImage(file: File, previewUrl?: string): Promise<AnalysisResult>;
  getAnalysis(id: string): Promise<AnalysisResult | null>;
  listHistory(): Promise<AnalysisResult[]>;
  listReports(): Promise<Report[]>;
  getReport(id: string): Promise<Report | null>;
  submitReport(input: SubmitReportInput): Promise<Report>;
  updateReport(id: string, patch: Partial<Report>): Promise<Report | null>;
  listComments(reportId: string): Promise<Comment[]>;
  addComment(reportId: string, text: string): Promise<Comment>;
}

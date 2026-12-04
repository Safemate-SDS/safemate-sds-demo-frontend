import {
  Clipboard,
  Image,
  Link2,
  Megaphone,
  MessageSquareText,
  Plus,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useLocation, useNavigate } from "react-router";
import { useLanguage } from "./I18n";

type Risk = "dangerous" | "suspicious" | "safe";
type AnalysisCheck = {
  id: string;
  risk: Risk;
  scamType: string;
  content: string;
};

type QuickAction = {
  id: "message" | "url" | "screenshot" | "report";
  label: string;
  hint: string;
  Icon: LucideIcon;
  primary?: boolean;
};

const standardActions: QuickAction[] = [
  {
    id: "message",
    label: "Check a message",
    hint: "Paste text to analyze",
    Icon: MessageSquareText,
  },
  { id: "url", label: "Check a link", hint: "Scan a URL", Icon: Link2 },
  { id: "screenshot", label: "Upload screenshot", hint: "Read text from an image", Icon: Image },
  { id: "report", label: "Report a scam", hint: "Warn the community", Icon: Megaphone },
];

export function ContextLabel() {
  return <div className="quick-context">Quick actions</div>;
}

export function FirstTimeHint({ visible }: { visible: boolean }) {
  return visible ? <span className="fab-first-hint">Start here</span> : null;
}

export function QuickActionItem({
  action,
  onSelect,
  itemRef,
}: {
  action: QuickAction;
  onSelect: () => void;
  itemRef?: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button
      ref={itemRef}
      className={`quick-action-item ${action.primary ? "primary" : ""}`}
      onClick={onSelect}
      role="menuitem"
    >
      <span>
        <action.Icon size={19} />
      </span>
      <div>
        <strong>{action.label}</strong>
        <small>{action.hint}</small>
      </div>
    </button>
  );
}

type MenuProps = {
  actions: QuickAction[];
  onAction: (action: QuickAction) => void;
  onPaste: () => void;
  onClose: () => void;
  firstItemRef: RefObject<HTMLButtonElement | null>;
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void;
};

function PasteAction({
  onPaste,
  itemRef,
}: {
  onPaste: () => void;
  itemRef: RefObject<HTMLButtonElement | null>;
}) {
  return (
    <button ref={itemRef} className="quick-paste-action" onClick={onPaste} role="menuitem">
      <span>
        <Clipboard size={19} />
      </span>
      <div>
        <strong>Paste &amp; analyze</strong>
        <small>Use copied text</small>
      </div>
    </button>
  );
}

export function QuickActionMenu({
  actions,
  onAction,
  onPaste,
  firstItemRef,
  onKeyDown,
}: MenuProps) {
  return (
    <section className="quick-action-menu panel" role="menu" onKeyDown={onKeyDown}>
      <ContextLabel />
      <PasteAction onPaste={onPaste} itemRef={firstItemRef} />
      <div className="quick-menu-divider" />
      {actions.map((action, index) => (
        <div
          className="quick-stagger"
          style={{ "--quick-index": index } as CSSProperties}
          key={action.id}
        >
          <QuickActionItem action={action} onSelect={() => onAction(action)} />
        </div>
      ))}
    </section>
  );
}

export function QuickActionSheet({
  actions,
  onAction,
  onPaste,
  onClose,
  firstItemRef,
  onKeyDown,
}: MenuProps) {
  return (
    <section className="quick-action-sheet panel" role="menu" onKeyDown={onKeyDown}>
      <span className="sheet-handle" />
      <div className="sheet-heading">
        <ContextLabel />
        <button onClick={onClose} aria-label="Close quick actions">
          <X size={19} />
        </button>
      </div>
      <PasteAction onPaste={onPaste} itemRef={firstItemRef} />
      <div className="quick-sheet-grid">
        {actions.map((action, index) => (
          <div
            className="quick-stagger"
            style={{ "--quick-index": index } as CSSProperties}
            key={action.id}
          >
            <QuickActionItem action={action} onSelect={() => onAction(action)} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function FAB({
  checks,
  toast,
}: {
  checks: AnalysisCheck[];
  toast: (message: string) => void;
}) {
  const location = useLocation();
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [open, setOpen] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analyzeTab, setAnalyzeTab] = useState<"message" | "url" | "screenshot">("message");
  const [scrollHidden, setScrollHidden] = useState(false);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const [firstHint, setFirstHint] = useState(() => !sessionStorage.getItem("safemate-fab-seen"));
  const firstItemRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const lastScroll = useRef(0);

  const formOpen = location.pathname === "/community/report";
  const hidden = analyzing || formOpen || keyboardOpen || scrollHidden;
  const resultId = location.pathname.match(/^\/result\/(.+)$/)?.[1];
  const result = resultId ? checks.find((check) => check.id === resultId) : undefined;

  useEffect(() => {
    if (!firstHint) return;
    sessionStorage.setItem("safemate-fab-seen", "true");
    const timer = window.setTimeout(() => setFirstHint(false), 5000);
    return () => window.clearTimeout(timer);
  }, [firstHint]);

  useEffect(() => {
    const onAnalyzing = (event: Event) =>
      setAnalyzing((event as CustomEvent<{ active: boolean }>).detail.active);
    const onTab = (event: Event) =>
      setAnalyzeTab((event as CustomEvent<{ tab: "message" | "url" | "screenshot" }>).detail.tab);
    window.addEventListener("safemate-analyzing", onAnalyzing);
    window.addEventListener("safemate-analyze-tab", onTab);
    return () => {
      window.removeEventListener("safemate-analyzing", onAnalyzing);
      window.removeEventListener("safemate-analyze-tab", onTab);
    };
  }, []);

  useEffect(() => {
    const viewport = window.visualViewport;
    if (!viewport) return;
    const checkKeyboard = () => setKeyboardOpen(window.innerHeight - viewport.height > 150);
    viewport.addEventListener("resize", checkKeyboard);
    return () => viewport.removeEventListener("resize", checkKeyboard);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (window.innerWidth > 760 || open) return setScrollHidden(false);
      const next = window.scrollY;
      setScrollHidden(next > lastScroll.current && next > 90);
      lastScroll.current = next;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      const isTyping = /INPUT|TEXTAREA|SELECT/.test(target.tagName) || target.isContentEditable;
      if (event.key.toLowerCase() === "n" && !isTyping && window.innerWidth > 760 && !hidden) {
        event.preventDefault();
        setOpen(true);
      }
      if (event.key === "Escape" && open) {
        event.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hidden, open]);

  useEffect(() => {
    if (open) window.setTimeout(() => firstItemRef.current?.focus(), 20);
  }, [open]);

  useEffect(() => setOpen(false), [location.pathname]);

  const actions = useMemo(() => {
    let order = [...standardActions];
    const prioritize = (id: QuickAction["id"]) => {
      const selected = order.find((action) => action.id === id);
      if (!selected) return;
      order = [{ ...selected, primary: true }, ...order.filter((action) => action.id !== id)];
    };
    if (location.pathname === "/") {
      order = order.filter((action) => action.id !== analyzeTab);
      prioritize(order.some((action) => action.id === "screenshot") ? "screenshot" : order[0].id);
    } else if (result) {
      prioritize("report");
      const message = order.find((action) => action.id === "message");
      if (message) message.label = "Check another message";
    } else if (
      location.pathname.startsWith("/community") ||
      location.pathname === "/my-reports" ||
      location.pathname === "/moderation"
    ) {
      prioritize("report");
    } else {
      prioritize("message");
    }
    return order;
  }, [analyzeTab, location.pathname, result]);

  const close = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  const runAction = (action: QuickAction) => {
    close();
    if (action.id === "report") {
      navigate("/community/report", {
        state: result
          ? { scamType: result.scamType, message: result.content, risk: result.risk }
          : undefined,
      });
      return;
    }
    navigate("/", { state: { quickTab: action.id, focusInput: true } });
  };

  const pasteAndAnalyze = () => {
    const text =
      "URGENT: Your bank account has been suspended. Verify now at http://abc-bank-secure.xyz";
    close();
    toast("Pasted from clipboard");
    navigate("/", {
      state: { quickTab: "message", quickValue: text, autoAnalyze: true },
    });
  };

  const trapKeys = (event: ReactKeyboardEvent<HTMLElement>) => {
    const items = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>("button:not(:disabled)"),
    );
    const current = items.indexOf(document.activeElement as HTMLButtonElement);
    if (event.key === "ArrowDown" || event.key === "ArrowRight") {
      event.preventDefault();
      items[(current + 1 + items.length) % items.length]?.focus();
    } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
      event.preventDefault();
      items[(current - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Tab") {
      event.preventDefault();
      items[(current + (event.shiftKey ? -1 : 1) + items.length) % items.length]?.focus();
    }
  };

  if (formOpen) return null;

  return (
    <>
      {open && (
        <button className="quick-overlay" aria-label="Close quick actions" onClick={close} />
      )}
      <div className={`fab-root ${hidden ? "hidden" : ""} ${open ? "open" : ""}`}>
        {open && (
          <>
            <QuickActionMenu
              actions={actions}
              onAction={runAction}
              onPaste={pasteAndAnalyze}
              onClose={close}
              firstItemRef={firstItemRef}
              onKeyDown={trapKeys}
            />
            <QuickActionSheet
              actions={actions}
              onAction={runAction}
              onPaste={pasteAndAnalyze}
              onClose={close}
              firstItemRef={firstItemRef}
              onKeyDown={trapKeys}
            />
          </>
        )}
        <FirstTimeHint visible={firstHint && !open} />
        <span className="fab-tooltip">
          Quick actions <kbd>N</kbd>
        </span>
        <button
          ref={triggerRef}
          className={`fab-button ${firstHint ? "first-visit" : ""}`}
          aria-label={language === "km" ? "សកម្មភាពរហ័ស" : "Quick actions"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          <Plus size={26} />
        </button>
      </div>
    </>
  );
}

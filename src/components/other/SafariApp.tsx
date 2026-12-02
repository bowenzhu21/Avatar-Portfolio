"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import { parseSafariContent } from "@/utils/safari-content";
import type { SafariHistoryEntry, SafariQueryResponse, SafariSource } from "@/types";

const startSuggestions = [
  "What projects has Bowen built?",
  "Tell me about Bowen’s experience",
  "What does Bowen enjoy outside of work?",
];

const favorites = [
  { label: "Projects", href: "/projects", icon: "projects", color: "bg-[#e5edff] text-[#4678d9]" },
  { label: "Experience", href: "/experience", icon: "work", color: "bg-[#eae7f7] text-[#8a76c8]" },
  { label: "Resume", href: "/resume", icon: "document", color: "bg-[#faecdd] text-[#c18b4c]" },
] as const;

function isSafariQueryResponse(payload: unknown): payload is SafariQueryResponse {
  return Boolean(payload && typeof payload === "object" && ["title", "url", "content", "query"].every(
    (key) => typeof (payload as Record<string, unknown>)[key] === "string",
  ));
}

function getExternalUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : null;
  } catch {
    return null;
  }
}

export function SafariApp() {
  const [inputValue, setInputValue] = useState("");
  const [history, setHistory] = useState<SafariHistoryEntry[]>([]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const requestRef = useRef<AbortController | null>(null);
  const reduceMotion = useReducedMotionPreference();
  const currentPage = currentIndex >= 0 ? history[currentIndex] ?? null : null;
  const pageType = isLoading ? "loading" : currentPage?.type ?? "home";

  useEffect(() => () => requestRef.current?.abort(), []);

  async function submitQuery(nextQuery?: string, replaceCurrent = false) {
    const query = (nextQuery ?? inputValue).trim();
    if (!query || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setInputValue(query);
    setIsLoading(true);

    function commitEntry(entry: SafariHistoryEntry) {
      setHistory((entries) => replaceCurrent && currentIndex >= 0
        ? entries.map((item, index) => index === currentIndex ? entry : item)
        : [...entries.slice(0, currentIndex + 1), entry]);
      if (!replaceCurrent || currentIndex < 0) setCurrentIndex((index) => index + 1);
    }

    try {
      const response = await fetch("/api/safari-query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query, currentUrl: currentPage?.url ?? null }),
        signal: controller.signal,
      });
      const payload: unknown = await response.json().catch(() => null);
      const payloadError = payload && typeof payload === "object" && "error" in payload && typeof payload.error === "string" ? payload.error : null;
      if (!response.ok || payloadError || !isSafariQueryResponse(payload)) {
        throw new Error(payloadError || "The page could not be loaded right now.");
      }
      const nextEntry: SafariHistoryEntry = {
        title: payload.title,
        url: payload.url,
        content: payload.content,
        query: payload.query,
        sources: Array.isArray(payload.sources) ? payload.sources.filter((source) => source && typeof source.url === "string" && typeof source.title === "string") : [],
        type: "result",
      };
      commitEntry(nextEntry);
    } catch (error) {
      if (controller.signal.aborted) return;
      const message = error instanceof Error ? error.message : "The page could not be loaded right now.";
      const nextEntry: SafariHistoryEntry = {
        title: "This page couldn’t load",
        url: "bowen.ai/error",
        query,
        type: "error",
        errorMessage: message,
        content: "Try again, or search with a shorter question.",
      };
      commitEntry(nextEntry);
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }
  }

  function goToHistory(index: number) {
    if (isLoading) return;
    setCurrentIndex(index);
    setInputValue(index >= 0 ? history[index]?.query ?? "" : "");
  }

  function reload() {
    if (currentPage?.query) void submitQuery(currentPage.query, true);
  }

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[2.45rem] bg-[#f5f5f8] text-[#202027]">
      <div className="relative min-h-0 flex-1 overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${pageType}-${currentIndex}-${currentPage?.query ?? "home"}`}
            initial={reduceMotion ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: reduceMotion ? 0 : -4 }}
            transition={{ duration: reduceMotion ? 0 : 0.18, ease: [0.22, 1, 0.36, 1] }}
            className="h-full"
          >
            {pageType === "home" ? <SafariStartPage onSuggestionClick={(query) => void submitQuery(query)} />
              : pageType === "loading" ? <SafariLoadingPage query={inputValue} />
              : currentPage?.type === "error" ? <SafariErrorPage page={currentPage} onRetry={reload} />
              : currentPage ? <SafariResultPage page={currentPage} onOpenSource={(url) => void submitQuery(url)} /> : null}
          </motion.div>
        </AnimatePresence>
      </div>
      <SafariChrome
        inputValue={inputValue}
        onChange={setInputValue}
        onSubmit={() => void submitQuery()}
        onBack={() => goToHistory(Math.max(-1, currentIndex - 1))}
        onForward={() => goToHistory(Math.min(history.length - 1, currentIndex + 1))}
        onHome={() => goToHistory(-1)}
        onReload={reload}
        canGoBack={currentIndex >= 0}
        canGoForward={currentIndex < history.length - 1}
        canReload={Boolean(currentPage)}
        isLoading={isLoading}
      />
    </div>
  );
}

function SafariChrome({ inputValue, onChange, onSubmit, onBack, onForward, onHome, onReload, canGoBack, canGoForward, canReload, isLoading }: {
  inputValue: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  onBack: () => void;
  onForward: () => void;
  onHome: () => void;
  onReload: () => void;
  canGoBack: boolean;
  canGoForward: boolean;
  canReload: boolean;
  isLoading: boolean;
}) {
  return (
    <div className="relative shrink-0 px-3 pb-4 pt-2">
      <div className="glass-surface-light overflow-hidden rounded-[1.6rem] border bg-white/85 px-2 pt-2 shadow-[0_4px_20px_rgba(40,44,65,0.08)]">
        <form onSubmit={(event) => { event.preventDefault(); onSubmit(); }} className="flex min-h-12 items-center gap-2 rounded-[1.1rem] bg-[#ebebf0]/80 pl-3 pr-1">
          <span className="shrink-0 text-[#9999a3]"><SafariIcon name="search" /></span>
          <input
            aria-label="Search or enter a website URL"
            value={inputValue}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Search or enter a URL"
            maxLength={400}
            enterKeyHint="go"
            autoCapitalize="none"
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent py-2 text-[16px] text-[#33333c] outline-none placeholder:text-[#93939e]"
          />
          <button type="submit" aria-label="Search" disabled={!inputValue.trim() || isLoading} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#007aff] transition-colors hover:bg-white/70 disabled:opacity-35">
            <SafariIcon name="forward" />
          </button>
        </form>
        <nav aria-label="Browser navigation" className="flex items-center justify-between px-2 py-0.5">
          <BrowserButton label="Back" icon="back" onClick={onBack} disabled={!canGoBack || isLoading} />
          <BrowserButton label="Forward" icon="forward" onClick={onForward} disabled={!canGoForward || isLoading} />
          <BrowserButton label="Start page" icon="home" onClick={onHome} disabled={isLoading} />
          <BrowserButton label="Reload page" icon="reload" onClick={onReload} disabled={!canReload || isLoading} />
        </nav>
      </div>
    </div>
  );
}

function BrowserButton({ label, icon, onClick, disabled }: { label: string; icon: SafariIconName; onClick: () => void; disabled?: boolean }) {
  return <button type="button" aria-label={label} onClick={onClick} disabled={disabled} className="flex h-11 w-11 items-center justify-center rounded-full text-[#007aff] transition-colors hover:bg-[#ecf2ff] disabled:text-[#c9c9d1] disabled:hover:bg-transparent"><SafariIcon name={icon} /></button>;
}

function SafariStartPage({ onSuggestionClick }: { onSuggestionClick: (query: string) => void }) {
  return (
    <div className="h-full overflow-y-auto overscroll-contain px-6 pb-6 pt-9">
      <p className="text-[0.67rem] font-semibold uppercase tracking-[0.18em] text-[#9a9aa4]">Safari</p>
      <h1 className="mt-1 text-[2rem] font-semibold tracking-[-0.055em]">Start page</h1>
      <section className="mt-7" aria-labelledby="safari-favorites">
        <h2 id="safari-favorites" className="text-[0.92rem] font-semibold tracking-[-0.025em]">Favorites</h2>
        <div className="mt-4 grid grid-cols-3 gap-3">
          {favorites.map((favorite) => (
            <Link key={favorite.href} href={favorite.href} className="flex flex-col items-center gap-2.5 rounded-xl py-1 transition-opacity hover:opacity-75">
              <span className={`flex h-14 w-14 items-center justify-center rounded-[1.15rem] shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] ${favorite.color}`}><SafariIcon name={favorite.icon} large /></span>
              <span className="text-[0.73rem] font-medium text-[#70707b]">{favorite.label}</span>
            </Link>
          ))}
        </div>
      </section>
      <section className="mt-8" aria-labelledby="safari-explore">
        <h2 id="safari-explore" className="text-[0.92rem] font-semibold tracking-[-0.025em]">Explore Bowen’s world</h2>
        <div className="mt-3 divide-y divide-[#e9e9ef]">
          {startSuggestions.map((suggestion) => (
            <button key={suggestion} type="button" onClick={() => onSuggestionClick(suggestion)} className="flex min-h-14 w-full items-center justify-between gap-4 py-3 text-left text-[0.84rem] leading-5 text-[#72727d] transition-colors hover:text-[#007aff]">
              {suggestion}<span className="shrink-0 text-[#b0b0ba]"><SafariIcon name="forward" /></span>
            </button>
          ))}
        </div>
      </section>
      <p className="mt-5 text-[0.73rem] leading-5 text-[#a1a1ab]">Ask about Bowen, or enter a website to read a simple page preview.</p>
    </div>
  );
}

function SafariLoadingPage({ query }: { query: string }) {
  const reduceMotion = useReducedMotionPreference();
  return (
    <div role="status" aria-live="polite" className="flex h-full flex-col justify-center px-7">
      <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#e9edf5] text-[#94a4bf]"><SafariIcon name="search" /></div>
      <h1 className="text-[1.25rem] font-semibold tracking-[-0.04em]">Finding your page</h1>
      <p className="mt-2 break-words text-[0.85rem] leading-6 text-[#8a8a95]">{query}</p>
      <div aria-hidden="true" className={`mt-7 space-y-3 ${reduceMotion ? "" : "animate-pulse"}`}>
        <div className="h-2 w-full rounded-full bg-[#e5e5ed]" /><div className="h-2 w-[88%] rounded-full bg-[#e5e5ed]" /><div className="h-2 w-[65%] rounded-full bg-[#e5e5ed]" />
      </div>
    </div>
  );
}

function SafariErrorPage({ page, onRetry }: { page: SafariHistoryEntry; onRetry: () => void }) {
  return (
    <div className="flex h-full flex-col items-start justify-center overflow-y-auto px-7 py-7">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eeeef4] text-[#9c9ca7]"><SafariIcon name="document" /></span>
      <h1 className="text-[1.5rem] font-semibold tracking-[-0.045em]">{page.title}</h1>
      <p className="mt-3 text-[0.86rem] leading-6 text-[#868690]">{page.errorMessage ?? page.content}</p>
      <button type="button" onClick={onRetry} className="mt-5 flex min-h-11 items-center gap-2 rounded-full bg-[#e8efff] px-4 text-[0.82rem] font-semibold text-[#007aff]"><SafariIcon name="reload" />Try again</button>
    </div>
  );
}

function SafariResultPage({ page, onOpenSource }: { page: SafariHistoryEntry; onOpenSource: (url: string) => void }) {
  const blocks = useMemo(() => parseSafariContent(page.content), [page.content]);
  const externalUrl = getExternalUrl(page.url);
  return (
    <article className="h-full overflow-y-auto overscroll-contain bg-[#fdfdfe] px-6 pb-7 pt-7">
      <header className="border-b border-[#e9e9ef] pb-5">
        <p className="text-[0.66rem] font-semibold uppercase tracking-[0.15em] text-[#a0a0ab]">{externalUrl ? "Reader preview" : "Portfolio answer"}</p>
        <h1 className="mt-3 text-[1.65rem] font-semibold leading-tight tracking-[-0.045em]">{page.title}</h1>
        {externalUrl ? <a href={externalUrl} target="_blank" rel="noreferrer" className="mt-3 inline-flex items-center gap-1.5 break-all text-[0.72rem] text-[#007aff] hover:underline">{new URL(externalUrl).hostname.replace(/^www\./, "")}<SafariIcon name="external" /></a> : null}
      </header>
      <div className="space-y-5 pt-5">
        {blocks.map((block, index) => block.type === "heading" ? (
          <h2 key={`${block.type}-${index}`} className="text-[1rem] font-semibold tracking-[-0.025em]"><ReaderText text={block.content} /></h2>
        ) : block.type === "list" ? (
          <ul key={`${block.type}-${index}`} className="space-y-2 pl-4 text-[0.88rem] leading-6 text-[#686874]">{block.items.map((item, itemIndex) => <li key={`${itemIndex}-${item}`} className="list-disc marker:text-[#b0b0bb]"><ReaderText text={item} /></li>)}</ul>
        ) : <p key={`${block.type}-${index}`} className="whitespace-pre-line break-words text-[0.9rem] leading-7 text-[#686874]"><ReaderText text={block.content} /></p>)}
        {page.sources?.length ? (
          <section className="border-t border-[#e9e9ef] pt-5" aria-label="Sources">
            <h2 className="mb-3 text-[0.75rem] font-semibold text-[#a0a0ab]">Sources</h2>
            <div className="divide-y divide-[#ececf1]">
              {page.sources.map((source) => <SafariSourceRow key={`${source.url}-${source.title}`} source={source} onOpen={() => onOpenSource(source.url)} />)}
            </div>
          </section>
        ) : null}
      </div>
    </article>
  );
}

function SafariSourceRow({ source, onOpen }: { source: SafariSource; onOpen: () => void }) {
  const externalUrl = getExternalUrl(source.url);
  return (
    <div className="flex items-start gap-2 py-3 first:pt-0">
      <button type="button" onClick={onOpen} className="min-w-0 flex-1 text-left">
        <p className="truncate text-[0.7rem] text-[#a0a0aa]">{source.displayUrl || source.url}</p>
        <p className="mt-1 text-[0.85rem] font-semibold leading-5 text-[#007aff]">{source.title}</p>
        {source.snippet ? <p className="mt-1 text-[0.78rem] leading-5 text-[#8c8c96]">{source.snippet}</p> : null}
      </button>
      {externalUrl ? <a href={externalUrl} target="_blank" rel="noreferrer" aria-label={`Open ${source.title} in a new tab`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[#a0a0aa] transition-colors hover:bg-[#f0f0f6] hover:text-[#007aff]"><SafariIcon name="external" /></a> : null}
    </div>
  );
}

type SafariIconName = "search" | "back" | "forward" | "home" | "reload" | "projects" | "work" | "document" | "external";
function SafariIcon({ name, large = false }: { name: SafariIconName; large?: boolean }) {
  return (
    <svg width={large ? 25 : 18} height={large ? 25 : 18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {name === "search" ? <><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 4 4" /></> : null}
      {name === "back" ? <path d="m14 5-7 7 7 7" /> : null}
      {name === "forward" ? <path d="m10 5 7 7-7 7" /> : null}
      {name === "home" ? <><path d="m3 10 9-7 9 7M5 9v12h14V9M9 21v-8h6v8" /></> : null}
      {name === "reload" ? <><path d="M20 8a8.5 8.5 0 1 0 .5 7M20 3v5h-5" /></> : null}
      {name === "projects" ? <><path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z" /></> : null}
      {name === "work" ? <><rect x="3" y="7" width="18" height="14" rx="3" /><path d="M8 7V4h8v3M3 12c5 3 13 3 18 0M12 12v4" /></> : null}
      {name === "document" ? <><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6ZM14 3v6h6M8 13h8M8 17h5" /></> : null}
      {name === "external" ? <><path d="M14 3h7v7M21 3 10 14M10 5H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5" /></> : null}
    </svg>
  );
}

function ReaderText({ text }: { text: string }) {
  return text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={index} className="font-semibold text-[#444451]">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`")) {
      return <code key={index} className="rounded bg-[#f0f0f5] px-1 text-[0.85em]">{part.slice(1, -1)}</code>;
    }
    return part;
  });
}

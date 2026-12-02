"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { allChatContacts, getChatContactById } from "@/data/chatContacts";
import { useReducedMotionPreference } from "@/hooks/useReducedMotionPreference";
import type { ChatContactId, MessagesChatMessage } from "@/types";
import styles from "./MessagesApp.module.css";

export type MessagesThreads = Record<ChatContactId, MessagesChatMessage[]>;

interface MessagesAppProps {
  selectedContactId: ChatContactId | null;
  threads: MessagesThreads;
  onOpenThread: (contactId: ChatContactId) => void;
  onCloseThread: () => void;
  onSendMessage: (contactId: ChatContactId, text: string) => Promise<void>;
  sendingContactId: ChatContactId | null;
  error: string | null;
}

function formatConversationTime(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(timestamp);
}

function formatThreadDay(timestamp: number) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    hour: "numeric",
    minute: "2-digit",
  }).format(timestamp);
}

export function MessagesApp({
  selectedContactId,
  threads,
  onOpenThread,
  onCloseThread,
  onSendMessage,
  sendingContactId,
  error,
}: MessagesAppProps) {
  const [draft, setDraft] = useState("");
  const reduceMotion = useReducedMotionPreference();
  const selectedContact = selectedContactId ? getChatContactById(selectedContactId) : null;
  const selectedMessages = selectedContactId ? threads[selectedContactId] ?? [] : [];
  const isSending = Boolean(selectedContactId && sendingContactId === selectedContactId);
  const inboxThreads = useMemo(
    () =>
      allChatContacts.map((contact) => {
        const latestMessage = threads[contact.id][threads[contact.id].length - 1];

        return {
          contact,
          preview: latestMessage?.text ?? "Start chatting",
          previewTime: latestMessage ? formatConversationTime(latestMessage.timestamp) : "",
          latestTimestamp: latestMessage?.timestamp ?? 0,
        };
      }),
    [threads],
  );
  const pinnedContacts = inboxThreads.filter((entry) => entry.contact.id === "bowen");
  const conversationRows = [...inboxThreads].sort(
    (left, right) => right.latestTimestamp - left.latestTimestamp,
  );

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-[2.45rem] bg-[#f6f6f8] text-[#111111]">
      <AnimatePresence mode="wait" initial={false}>
        {selectedContact ? (
          <motion.div
            key={`thread-${selectedContact.id}`}
            initial={reduceMotion ? false : { opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduceMotion ? 0 : -18 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full min-h-0 flex-col"
          >
            <MessagesThreadHeader contactName={selectedContact.name} avatar={selectedContact.avatar} onBack={onCloseThread} />
            <MessageHistory messages={selectedMessages} isSending={isSending} reduceMotion={reduceMotion} />
            <MessageComposer
              draft={draft}
              onChange={setDraft}
              onSend={async () => {
                if (!draft.trim()) {
                  return;
                }

                const nextDraft = draft;
                setDraft("");
                await onSendMessage(selectedContact.id, nextDraft);
              }}
              disabled={isSending}
              error={error}
            />
          </motion.div>
        ) : (
          <motion.div
            key="inbox"
            initial={reduceMotion ? false : { opacity: 0, x: -18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: reduceMotion ? 0 : 18 }}
            transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="flex h-full min-h-0 flex-col bg-[#f6f6f8]"
          >
            <MessagesInbox
              pinnedContacts={pinnedContacts}
              conversationRows={conversationRows}
              onOpenThread={onOpenThread}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function MessagesInbox({
  pinnedContacts,
  conversationRows,
  onOpenThread,
}: {
  pinnedContacts: Array<{
    contact: NonNullable<ReturnType<typeof getChatContactById>>;
    preview: string;
    previewTime: string;
  }>;
  conversationRows: Array<{
    contact: NonNullable<ReturnType<typeof getChatContactById>>;
    preview: string;
    previewTime: string;
  }>;
  onOpenThread: (contactId: ChatContactId) => void;
}) {
  return (
    <>
      <div className="glass-surface-light border-b bg-white/60 px-4 pb-3 pt-4">
        <h1 className="mt-2 text-[2rem] font-semibold tracking-[-0.05em] text-[#111111]">Messages</h1>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6 pt-4">
        <section>
          <p className="mb-3 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-[#8b8b92]">
            Pinned
          </p>
          <div className="flex gap-5 overflow-x-auto pb-1">
            {pinnedContacts.map(({ contact }) => (
              <button key={contact.id} type="button" onClick={() => onOpenThread(contact.id)} className="text-center">
                <div className="relative mx-auto h-[4.25rem] w-[4.25rem] overflow-hidden rounded-full border border-black/8 bg-[#e8ebf0] shadow-[0_8px_16px_rgba(0,0,0,0.06)]">
                  <Image src={contact.avatar} alt={contact.name} fill sizes="68px" className="object-cover" />
                </div>
                <p className="mt-2 text-[0.8rem] font-medium text-[#1a1a1d]">{contact.name}</p>
              </button>
            ))}
          </div>
        </section>

        <section className="mt-8">
          <div className="overflow-hidden rounded-[1.25rem] bg-white">
            {conversationRows.map(({ contact, preview, previewTime }) => (
              <ConversationRow
                key={contact.id}
                contactId={contact.id}
                preview={preview}
                previewTime={previewTime}
                onOpenThread={onOpenThread}
              />
            ))}
          </div>
        </section>
      </div>
    </>
  );
}

function ConversationRow({
  contactId,
  preview,
  previewTime,
  onOpenThread,
}: {
  contactId: ChatContactId;
  preview: string;
  previewTime: string;
  onOpenThread: (contactId: ChatContactId) => void;
}) {
  const contact = getChatContactById(contactId);

  if (!contact) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={() => onOpenThread(contactId)}
      className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-[#f8f8fb]"
    >
      <div className="relative h-[3rem] w-[3rem] shrink-0 overflow-hidden rounded-full bg-[#e5e8ee]">
        <Image src={contact.avatar} alt={contact.name} fill sizes="48px" className="object-cover" />
      </div>
      <div className="min-w-0 flex-1 border-b border-black/6 pb-0.5">
        <div className="flex items-center justify-between gap-3">
          <p className="truncate text-[0.96rem] font-semibold text-[#111111]">{contact.name}</p>
          <p className="shrink-0 text-[0.72rem] text-[#8b8b92]">{previewTime}</p>
        </div>
        <p className="mt-0.5 truncate text-[0.8rem] text-[#6d6d74]">{preview}</p>
      </div>
    </button>
  );
}

function MessagesThreadHeader({
  contactName,
  avatar,
  onBack,
}: {
  contactName: string;
  avatar: string;
  onBack: () => void;
}) {
  return (
    <div className="glass-surface-light border-b bg-white/65 px-3 pb-2 pt-2">
      <div className="grid grid-cols-[auto_1fr_auto] items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          className="flex items-center gap-1 text-[1rem] font-medium text-[#007aff]"
        >
          <span className="text-[1.25rem] leading-none">&#8249;</span>
          <span>Messages</span>
        </button>

        <div className="flex min-w-0 flex-col items-center justify-center">
          <div className="relative h-[2rem] w-[2rem] overflow-hidden rounded-full bg-[#e7eaf0]">
            <Image src={avatar} alt={contactName} fill sizes="32px" className="object-cover" />
          </div>
          <p className="mt-0.5 truncate text-[0.78rem] font-semibold text-[#111111]">{contactName}</p>
        </div>

        <div className="w-[4.5rem]" />
      </div>
    </div>
  );
}

function MessageHistory({
  messages,
  isSending,
  reduceMotion,
}: {
  messages: MessagesChatMessage[];
  isSending: boolean;
  reduceMotion: boolean;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const hasScrolled = useRef(false);

  useEffect(() => {
    const scroll = scrollRef.current;
    if (!scroll) return;

    // Open history already at its latest message; only new activity scrolls gently.
    const behavior = reduceMotion || !hasScrolled.current ? "auto" : "smooth";
    const frame = window.requestAnimationFrame(() => {
      scroll.scrollTo({ top: scroll.scrollHeight, behavior });
      hasScrolled.current = true;
    });
    return () => window.cancelAnimationFrame(frame);
  }, [messages, isSending, reduceMotion]);

  return (
    <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto bg-[#ffffff] px-3 pb-4 pt-2">
      <div className="pb-2 text-center text-[0.72rem] text-[#8b8b92]">
        {formatThreadDay(messages[0]?.timestamp ?? Date.now())}
      </div>
      <div>
        {/* A new thread mounts without replaying entrances for its saved history. */}
        <AnimatePresence initial={false}>
          {messages.map((message, index) => {
            const previous = messages[index - 1];
            const next = messages[index + 1];
            const continuesGroup = Boolean(previous && previous.sender === message.sender && message.timestamp - previous.timestamp < 5 * 60 * 1000);
            const endsGroup = !next || next.sender !== message.sender || next.timestamp - message.timestamp >= 5 * 60 * 1000;
            return <MessageBubble key={message.id} message={message} reduceMotion={reduceMotion} continuesGroup={continuesGroup} endsGroup={endsGroup} isFirst={index === 0} />;
          })}
          {isSending ? <TypingBubble key="typing" reduceMotion={reduceMotion} /> : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MessageBubble({ message, reduceMotion, continuesGroup, endsGroup, isFirst }: {
  message: MessagesChatMessage;
  reduceMotion: boolean;
  continuesGroup: boolean;
  endsGroup: boolean;
  isFirst: boolean;
}) {
  const outgoing = message.sender === "user";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`flex ${outgoing ? "justify-end" : "justify-start"} ${isFirst ? "" : continuesGroup ? "mt-1" : "mt-3"}`}
    >
      <div
        className={[
          "max-w-[84%] whitespace-pre-wrap break-words rounded-[1.25rem] px-3.5 py-2.5 text-[0.9rem] leading-[1.4rem]",
          outgoing
            ? `bg-[#0a84ff] text-white ${endsGroup ? "rounded-br-[0.4rem]" : ""}`
            : `bg-[#ededf0] text-[#111111] ${endsGroup ? "rounded-bl-[0.4rem]" : ""}`,
        ].join(" ")}
      >
        {message.text}
      </div>
    </motion.div>
  );
}

function TypingBubble({ reduceMotion }: { reduceMotion: boolean }) {
  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: reduceMotion ? 0 : 0.12 } }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="mt-3 flex justify-start"
      role="status"
    >
      <span className="sr-only">Typing</span>
      <div className="rounded-[1.35rem] rounded-bl-[0.45rem] bg-[#e9e9eb] px-3 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`${styles.typingDot} ${reduceMotion ? styles.stillDot : ""} h-1.5 w-1.5 rounded-full bg-[#8b8b92]`}
              style={{ animationDelay: `${index * 160}ms` }}
            />
          ))}
        </div>
      </div>
    </motion.div>
  );
}

function MessageComposer({
  draft,
  onChange,
  onSend,
  disabled,
  error,
}: {
  draft: string;
  onChange: (value: string) => void;
  onSend: () => void | Promise<void>;
  disabled: boolean;
  error: string | null;
}) {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "0px";
    textarea.style.height = `${Math.min(textarea.scrollHeight, 112)}px`;
    textarea.style.overflowY = textarea.scrollHeight > 112 ? "auto" : "hidden";
  }, [draft]);

  function handleKeyDown(event: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key !== "Enter" || event.shiftKey || event.nativeEvent.isComposing) {
      return;
    }

    event.preventDefault();

    if (!draft.trim() || disabled) {
      return;
    }

    void onSend();
  }

  return (
    <div className="glass-surface-light border-t bg-white/80 px-3 pb-4 pt-2.5">
      {error ? <p role="alert" className="px-2 pb-2 text-[0.72rem] text-[#c24b4b]">{error}</p> : null}
      <form
        className="flex min-h-[3rem] items-end gap-2 rounded-[1.6rem] border border-black/10 bg-white py-1 pl-4 pr-1 shadow-[0_1px_3px_rgba(0,0,0,0.025)] transition focus-within:border-[#0a84ff]/40"
        onSubmit={(event) => {
          event.preventDefault();
          if (draft.trim() && !disabled) void onSend();
        }}
      >
        <div className="min-w-0 flex-1 py-2">
          <textarea
            ref={textareaRef}
            value={draft}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="iMessage"
            aria-label="Message"
            rows={1}
            className="block max-h-28 min-h-[1.4rem] w-full resize-none bg-transparent text-base leading-[1.4rem] text-[#111111] outline-none placeholder:text-[#9a9aa1]"
          />
        </div>
        <button
          type="submit"
          disabled={!draft.trim() || disabled}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0a84ff] text-white transition duration-150 hover:brightness-105 active:scale-95 disabled:bg-[#ededf0] disabled:text-[#aaaab0] disabled:active:scale-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007aff]"
          aria-label="Send message"
        >
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5" aria-hidden="true"><path d="M10 15.5v-11m-4 4 4-4 4 4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </form>
    </div>
  );
}

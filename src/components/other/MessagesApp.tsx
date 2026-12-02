"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { allChatContacts, getChatContactById } from "@/data/chatContacts";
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
  const reduceMotion = useReducedMotion() ?? false;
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
      <div className="space-y-1.5">
        {/* A new thread mounts without replaying entrances for its saved history. */}
        <AnimatePresence initial={false}>
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} reduceMotion={reduceMotion} />
          ))}
          {isSending ? <TypingBubble key="typing" reduceMotion={reduceMotion} /> : null}
        </AnimatePresence>
      </div>
    </div>
  );
}

function MessageBubble({ message, reduceMotion }: { message: MessagesChatMessage; reduceMotion: boolean }) {
  const outgoing = message.sender === "user";

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduceMotion ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      className={`flex ${outgoing ? "justify-end" : "justify-start"}`}
    >
      <div
        className={[
          "max-w-[78%] rounded-[1.45rem] px-3.5 py-2.5 text-[0.9rem] leading-5 shadow-[0_1px_0_rgba(0,0,0,0.04)]",
          outgoing
            ? "rounded-br-[0.45rem] bg-[#0a84ff] text-white"
            : "rounded-bl-[0.45rem] bg-[#e9e9eb] text-[#111111]",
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
      className="flex justify-start"
      role="status"
    >
      <span className="sr-only">Typing</span>
      <div className="rounded-[1.35rem] rounded-bl-[0.45rem] bg-[#e9e9eb] px-3 py-3">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {[0, 1, 2].map((index) => (
            <span
              key={index}
              className={`${styles.typingDot} h-1.5 w-1.5 rounded-full bg-[#8b8b92]`}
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
    <div className="glass-surface-light border-t bg-white/70 px-3 pb-4 pt-2">
      {error ? <p className="pb-2 text-[0.72rem] text-[#c24b4b]">{error}</p> : null}
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          void onSend();
        }}
      >
        <div className="flex min-h-[2.7rem] flex-1 items-end rounded-[1.45rem] border border-black/8 bg-white px-3 py-2 shadow-[inset_0_1px_0_rgba(255,255,255,0.4)]">
          <textarea
            value={draft}
            onChange={(event) => onChange(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="iMessage"
            rows={1}
            className="max-h-28 min-h-[1.2rem] w-full resize-none bg-transparent text-[0.9rem] leading-5 text-[#111111] outline-none placeholder:text-[#9a9aa1]"
          />
        </div>
        <button
          type="submit"
          disabled={!draft.trim() || disabled}
          className="flex h-[2.5rem] w-[2.5rem] items-center justify-center rounded-full bg-[#0a84ff] text-[1rem] text-white transition hover:brightness-105 disabled:bg-[#c7d8ee]"
          aria-label="Send message"
        >
          ↑
        </button>
      </form>
    </div>
  );
}

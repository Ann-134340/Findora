import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../auth/context/AuthContext";
import {
  subscribeUserMessages,
  subscribeConversation,
  sendMessage,
  markConversationRead,
  getUser,
} from "../../../services/messageService";
import { getItemById } from "../../../services/itemService";
import Icon from "../../../components/ui/Icon";

/**
 * Floating Personal Messages panel (Member 3 design, Member 1 tokens).
 * Real data: Firestore messages collection via live subscriptions.
 * Mounted in Layout; renders nothing for signed-out users.
 */
export default function ChatPanel() {
  const { currentUser } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [activeConv, setActiveConv] = useState(null); // { itemId, otherUid, otherName }

  // Listen to every message involving the current user
  useEffect(() => {
    if (!currentUser) {
      setMessages([]);
      return;
    }
    return subscribeUserMessages(currentUser.uid, setMessages);
  }, [currentUser]);

  // Listen for "open chat for item X" requests from item cards / detail page
  useEffect(() => {
    const handler = async (e) => {
      const item = await getItemById(e.detail.itemId);
      if (!item) return;
      if (item.userId === currentUser?.uid) return; // own item — nothing to chat about
      setOpen(true);
      setActiveConv({
        itemId: item.id,
        otherUid: item.userId,
        otherName: item.userName || "Anonymous",
      });
    };
    window.addEventListener("findora:open-chat", handler);
    return () => window.removeEventListener("findora:open-chat", handler);
  }, [currentUser]);

  const conversations = useMemo(() => {
    // Group messages into conversations keyed by itemId + other participant
    const map = new Map();
    for (const m of messages) {
      const otherUid =
        m.senderId === currentUser?.uid ? m.receiverId : m.senderId;
      const key = `${m.itemId}__${otherUid}`;
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    }
    return [...map.entries()].map(([key, msgs]) => {
      const last = msgs[0]; // messages arrive sorted newest-first
      return {
        key,
        itemId: last.itemId,
        otherUid: last.senderId === currentUser?.uid ? last.receiverId : last.senderId,
        otherName:
          last.senderId === currentUser?.uid
            ? null // receiver's name unknown from this doc; resolved lazily below
            : last.senderName || "Anonymous",
        lastText: last.content,
        lastTime: last.createdAt,
        unread: msgs.filter((m) => m.receiverId === currentUser?.uid && !m.read)
          .length,
        messages: [...msgs].sort(
          (a, b) =>
            (a.createdAt?.toMillis ?? 0) - (b.createdAt?.toMillis ?? 0)
        ),
      };
    });
  }, [messages, currentUser]);

  const totalUnread = conversations.reduce((s, c) => s + c.unread, 0);

  if (!currentUser) return null;

  return (
    <>
      {open && (
        <div className="fixed inset-0 z-[150] flex h-full w-full flex-col overflow-hidden rounded-none bg-white shadow-[0_16px_48px_rgba(18,59,70,0.25)] sm:inset-auto sm:bottom-0 sm:right-0 sm:h-[calc(100vh-90px)] sm:w-[460px] sm:rounded-tl-[18px]">
          {/* Header (M3 design, M1 tokens) */}
          <div className="flex items-center gap-3 bg-secondary px-4 py-3.5 text-white max-sm:px-4 sm:px-5 sm:py-4">
            <Icon name="chat" className="h-6 w-6 max-sm:h-5 max-sm:w-5" />
            <h3 className="flex-1 truncate text-lg font-bold text-white max-sm:text-base">Personal Messages</h3>
            {totalUnread > 0 && (
              <span className="flex h-6 min-w-6 items-center justify-center rounded-full bg-white/25 px-1.5 text-[13px] font-semibold">
                {totalUnread}
              </span>
            )}
            <button
              onClick={() => setOpen(false)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-lg transition hover:bg-white/20"
              aria-label="Close messages"
            >
              ✕
            </button>
          </div>

          {activeConv ? (
            <ConversationView
              conv={activeConv}
              currentUid={currentUser.uid}
              senderName={currentUser.displayName || "Anonymous"}
              onBack={() => setActiveConv(null)}
            />
          ) : (
            /* ---- Chat list ---- */
            <div className="flex min-h-0 flex-1 flex-col">
              {conversations.length === 0 ? (
                <div className="flex flex-1 flex-col items-center justify-center gap-4 p-6 text-center text-gray-500">
                  <Icon name="chat" className="h-12 w-12 text-secondary opacity-80" />
                  <p className="text-[14.5px] leading-relaxed">
                    No conversations yet.
                    <br />
                    Contact an owner from any item's details page and your
                    messages will appear here.
                  </p>
                  <Link
                    to="/browse"
                    onClick={() => setOpen(false)}
                    className="rounded-btn bg-secondary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary-dark"
                  >
                    Browse Items
                  </Link>
                </div>
              ) : (
                <div className="min-h-0 flex-1 overflow-y-auto py-2">
                  {conversations.map((c) => (
                    <ChatListItem
                      key={c.key}
                      conv={c}
                      onOpen={() => setActiveConv(c)}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* FAB launcher (M3 design, M1 tokens) */}
      {!open && (
        <button
          onClick={() => setOpen(true)}
          className="fixed bottom-24 right-7 z-[140] flex h-16 w-16 items-center justify-center rounded-full shadow-[0_8px_24px_rgba(13,148,136,0.45)] transition hover:scale-105"
          style={{ background: "linear-gradient(135deg, #0D9488, #0B7C72)" }}
          aria-label="Open messages"
        >
          <Icon name="chat" className="h-7 w-7 text-white" />
          {totalUnread > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-[11px] font-semibold text-white">
              {totalUnread}
            </span>
          )}
        </button>
      )}
    </>
  );
}

/* ---------- One row in the chat list ---------- */
function ChatListItem({ conv, onOpen }) {
  const [name, setName] = useState(conv.otherName);

  // The receiver's display name isn't stored on their messages — look it up
  useEffect(() => {
    if (conv.otherName) return;
    let alive = true;
    getUser(conv.otherUid).then((u) => {
      if (alive) setName(u?.displayName || "Anonymous");
    });
    return () => (alive = false);
  }, [conv.otherUid, conv.otherName]);

  const time = conv.lastTime?.toDate
    ? conv.lastTime.toDate().toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      })
    : "";

  return (
    <button
      onClick={onOpen}
      className={`flex w-full items-center gap-3 border-l-4 px-4 py-3 text-left transition hover:bg-[#f7fbfb] sm:gap-3.5 sm:px-5 sm:py-3.5 ${
        conv.unread > 0 ? "border-secondary bg-[#e9f5f4]" : "border-transparent"
      }`}
    >
      <div className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#cfe3e2] to-[#a9c7c5] font-semibold text-[#123B46]">
        {(name || "?").charAt(0).toUpperCase()}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between">
          <span className="text-[15px] font-semibold text-primary">{name}</span>
          <span className="text-xs text-gray-400">{time}</span>
        </div>
        <div className="mt-0.5 flex items-center justify-between">
          <span className="max-w-[240px] truncate text-[13.5px] text-gray-500 max-sm:max-w-none sm:max-w-[240px]">
            {conv.lastText}
          </span>
          {conv.unread > 0 && (
            <span className="flex h-[22px] min-w-[22px] shrink-0 items-center justify-center rounded-full bg-secondary px-1.5 text-[11.5px] font-semibold text-white">
              {conv.unread}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

/* ---------- Live conversation view ---------- */
function ConversationView({ conv, currentUid, senderName, onBack }) {
  const [messages, setMessages] = useState(conv.messages);
  const [itemName, setItemName] = useState("");
  const [otherName, setOtherName] = useState(conv.otherName || "");
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  // Resolve the other user's display name (unknown when we sent first message)
  useEffect(() => {
    if (conv.otherName) {
      setOtherName(conv.otherName);
      return;
    }
    let alive = true;
    getUser(conv.otherUid).then((u) => {
      if (alive) setOtherName(u?.displayName || "Anonymous");
    });
    return () => (alive = false);
  }, [conv.otherUid, conv.otherName]);

  // Live updates for this conversation
  useEffect(() => {
    return subscribeConversation(
      conv.itemId,
      currentUid,
      conv.otherUid,
      setMessages
    );
  }, [conv.itemId, conv.otherUid, currentUid]);

  // Show the item being discussed
  useEffect(() => {
    getItemById(conv.itemId).then((item) =>
      setItemName(item?.itemName || "an item")
    );
  }, [conv.itemId]);

  // Mark received messages read while the conversation is open
  useEffect(() => {
    markConversationRead(messages, currentUid).catch(() => {});
  }, [messages, currentUid]);

  // Auto-scroll to newest
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || sending) return;
    setSending(true);
    try {
      await sendMessage({
        itemId: conv.itemId,
        senderId: currentUid,
        receiverId: conv.otherUid,
        content,
        senderName,
      });
      setText("");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col border-l border-gray-100">
      {/* Conversation header */}
      <div className="flex items-center gap-3 border-b border-gray-100 px-4 py-3.5">
        <button
          onClick={onBack}
          className="flex h-9 w-9 items-center justify-center rounded-lg text-xl text-gray-500 transition hover:bg-secondary-light hover:text-secondary"
          aria-label="Back to conversations"
        >
          ←
        </button>
        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-[#cfe3e2] to-[#a9c7c5] text-[15px] font-semibold text-[#123B46]">
          {(otherName || "?").charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0">
          <div className="truncate text-base font-bold text-primary">
            {otherName}
          </div>
          <div className="truncate text-xs text-gray-500">{itemName}</div>
        </div>
      </div>

      {/* Messages */}
      <div className="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto bg-white px-4 py-4">
        {messages.length === 0 && (
          <p className="my-auto text-center text-sm text-gray-500">
            No messages yet — say hello!
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === currentUid;
          return (
            <div
              key={m.id}
              className={`mt-1.5 max-w-[78%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                mine
                  ? "ml-auto self-end rounded-br-sm bg-secondary text-white"
                  : "mr-auto self-start rounded-bl-sm bg-[#eef1f6] text-gray-800"
              }`}
            >
              {m.content}
              <span
                className={`mt-1.5 block text-[11.5px] ${
                  mine ? "text-white/70" : "text-gray-400"
                } ${mine ? "text-right" : ""}`}
              >
                {m.createdAt?.toDate?.().toLocaleTimeString("en-US", {
                  hour: "numeric",
                  minute: "2-digit",
                }) || ""}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <form
        onSubmit={handleSend}
        className="flex items-center gap-2.5 border-t border-gray-100 px-4 py-3.5"
      >
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          className="min-w-0 flex-1 rounded-full border-[1.5px] border-gray-200 px-4.5 py-2.5 text-[13.5px] outline-none transition focus:border-secondary"
        />
        <button
          type="submit"
          disabled={sending || !text.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-white transition hover:bg-secondary-dark disabled:opacity-50"
          aria-label="Send"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
            <line x1="22" y1="2" x2="11" y2="13" />
            <path d="M22 2 15 22l-4-9-9-4z" />
          </svg>
        </button>
      </form>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getItemById } from "../services/itemService";
import { sendMessage } from "../services/messageService";
import { useAuth } from "../features/auth/context/AuthContext";
import Icon from "../components/ui/Icon";
import {
  StatusBadge,
  CategoryBadge,
  EmptyState,
  LoadingSpinner,
} from "../components/ui/ItemCard";
import { CATEGORY_IMAGES, formatDate } from "../utils/constants";

export default function ItemDetailPage() {
  const { id } = useParams();
  const { currentUser } = useAuth();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showContact, setShowContact] = useState(false);
  const [messageText, setMessageText] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    getItemById(id)
      .then(setItem)
      .catch(() => setItem(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="mx-auto max-w-[1180px] px-6 py-10"><LoadingSpinner /></div>;

  if (!item) {
    return (
      <div className="mx-auto max-w-[1180px] px-6 py-16">
        <EmptyState
          title="Item not found"
          message="This item may have been removed or the link is incorrect. Browse all items to find what you are looking for."
          to="/browse"
          btnText="Browse Items"
        />
      </div>
    );
  }

  const img = item.imageUrl || CATEGORY_IMAGES[item.category] || CATEGORY_IMAGES.Other;

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const text = messageText.trim();
    if (!text || !currentUser) return;

    setSending(true);
    setSendError("");
    try {
      await sendMessage({
        itemId: item.id,
        senderId: currentUser.uid,
        receiverId: item.userId,
        content: text,
        senderName: currentUser.displayName || "Anonymous",
      });
      setSent(true);
      setMessageText("");
    } catch (err) {
      setSendError("Failed to send the message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="mx-auto max-w-[1180px] px-6 pb-12 pt-10">
      <Link to="/browse" className="btn-ghost mb-2.5 inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-primary transition hover:bg-secondary-light">
        <Icon name="back" className="h-4 w-4" /> Back to Browse Items
      </Link>

      <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:grid-cols-[1.1fr_1fr]">
        <div className="overflow-hidden rounded-card border border-gray-200 bg-secondary-light shadow-md2">
          <img src={img} alt={item.itemName} className="aspect-[4/3] w-full object-cover" />
        </div>

        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <StatusBadge reportType={item.reportType} />
            <CategoryBadge category={item.category} />
          </div>
          <h1 className="mb-3.5 mt-3 text-3xl">{item.itemName}</h1>
          <p className="my-4 text-gray-700">{item.description}</p>

          <ul className="mb-6 flex flex-col gap-3 text-[15px]">
            <li className="flex items-start gap-3">
              <Icon name="pin" className="mt-1 h-5 w-5 shrink-0 text-secondary" />
              <span><b className="text-primary">Location:</b>&nbsp;{item.location}{item.specificLocation ? ` — ${item.specificLocation}` : ""}</span>
            </li>
            <li className="flex items-start gap-3">
              <Icon name="calendar" className="mt-1 h-5 w-5 shrink-0 text-secondary" />
              <span><b className="text-primary">Date Found:</b>&nbsp;{formatDate(item.date)}</span>
            </li>
            <li className="flex items-start gap-3">
              <Icon name="tag" className="mt-1 h-5 w-5 shrink-0 text-secondary" />
              <span><b className="text-primary">Category:</b>&nbsp;{item.category}</span>
            </li>
            <li className="flex items-start gap-3">
              <Icon name="user" className="mt-1 h-5 w-5 shrink-0 text-secondary" />
              <span><b className="text-primary">Reported by:</b>&nbsp;{item.userName || "Anonymous"}</span>
            </li>
          </ul>

          <div className="mb-5 rounded-card border border-gray-200 bg-white p-6 shadow-sm2">
            <h3 className="mb-1.5 text-base font-semibold">Reporter Contact</h3>
            <p className="mb-3.5 text-sm text-gray-500">
              Contact only to verify ownership of the item. Be cautious and meet
              in public campus areas.
            </p>
            <div className="flex items-center gap-2.5 text-[14.5px]">
              <Icon name="user" className="h-4 w-4 text-accent" /> {item.userName || "Anonymous"}
            </div>
          </div>

          {currentUser && item.userId === currentUser.uid ? (
            <div className="rounded-card bg-secondary-light p-4 text-sm font-medium text-secondary-dark">
              This is your own report. You can manage it from your dashboard.
            </div>
          ) : !currentUser ? (
            <Link
              to="/login"
              className="inline-flex items-center justify-center gap-2 rounded-btn bg-primary px-[30px] py-3.5 text-base font-semibold text-white transition hover:bg-primary-dark"
            >
              <Icon name="mail" className="h-5 w-5" /> Sign in to contact me
            </Link>
          ) : (
            <button
              onClick={() => setShowContact(true)}
              className="inline-flex items-center justify-center gap-2 rounded-btn bg-secondary px-[30px] py-3.5 text-base font-semibold text-white transition hover:bg-secondary-dark"
            >
              <Icon name="mail" className="h-5 w-5" /> Contact Me
            </button>
          )}
        </div>
      </div>

      {/* Contact modal — sends a message via the Firestore messages collection */}
      {showContact && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-primary/55 p-5"
          onClick={(e) => e.target === e.currentTarget && setShowContact(false)}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-[420px] rounded-card bg-white p-[30px] shadow-lg2">
            {sent ? (
              <div className="py-4 text-center">
                <Icon name="found" className="mx-auto mb-3 h-10 w-10 text-secondary" />
                <h3 className="mb-2 text-lg font-semibold">Message sent!</h3>
                <p className="mb-5 text-sm text-gray-500">
                  {item.userName || "The reporter"} will receive your message
                  and reply about "{item.itemName}".
                </p>
                <button
                  onClick={() => { setShowContact(false); setSent(false); }}
                  className="rounded-btn bg-secondary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-secondary-dark"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSendMessage}>
                <h3 className="mb-2 text-lg font-semibold">
                  Contact Me
                </h3>
                <p className="mb-4 text-sm text-gray-500">
                  Your message is sent through Findora to{" "}
                  <b className="text-primary">{item.userName || "the reporter"}</b>.
                  Verify ownership and meet in public campus areas.
                </p>
                {sendError && (
                  <div role="alert" className="mb-3 rounded-btn border border-red-200 bg-red-50 px-4 py-2.5 text-sm font-medium text-red-600">
                    {sendError}
                  </div>
                )}
                <textarea
                  className="input"
                  rows={4}
                  maxLength={500}
                  placeholder={`e.g. Hi! I think I found your ${item.itemName.toLowerCase()}. Can we meet to verify?`}
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  autoFocus
                />
                <div className="mt-3 flex justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => setShowContact(false)}
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-primary transition hover:bg-secondary-light"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={sending || !messageText.trim()}
                    className="inline-flex items-center gap-2 rounded-btn bg-secondary px-4 py-2 text-sm font-semibold text-white transition hover:bg-secondary-dark disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {sending ? "Sending…" : "Send Message"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </section>
  );
}

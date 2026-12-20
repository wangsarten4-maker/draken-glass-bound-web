import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ImagePlus,
  MessageSquare,
  Send,
  ShieldCheck,
  Star,
  ThumbsUp,
  Trash2,
  X,
} from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  increment,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../../firebase';
import { useStore } from '../../context/StoreContext';
import { BrandId, ProductReview, ReviewReply } from '../../types/store';

interface ProductReviewsSectionProps {
  productId: string;
  brand: BrandId;
  designName: string;
}

type ReviewSort = 'newest' | 'highest' | 'lowest';

const HELPFUL_STORAGE_KEY = 'tdc_helpful_reviews_v1';

function readHelpfulSet(): Set<string> {
  try {
    const raw = localStorage.getItem(HELPFUL_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return new Set(parsed.filter((x): x is string => typeof x === 'string'));
      }
    }
  } catch {
    // ignore storage errors
  }
  return new Set();
}

function saveHelpfulSet(set: Set<string>): void {
  try {
    localStorage.setItem(HELPFUL_STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // ignore storage errors
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'C';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function formatReviewDate(value: unknown): string {
  if (!value) return 'Recently';
  try {
    if (
      typeof value === 'object' &&
      value !== null &&
      'toDate' in value &&
      typeof (value as { toDate: () => Date }).toDate === 'function'
    ) {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
    if (typeof value === 'object' && value !== null && 'seconds' in value) {
      const secs = Number((value as { seconds: number }).seconds);
      if (!Number.isNaN(secs)) {
        return new Date(secs * 1000).toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        });
      }
    }
    const d = new Date(value as string | number);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    }
  } catch {
    // ignore invalid dates
  }
  return 'Recently';
}

function getReviewTimestamp(review: ProductReview): number {
  const v = review.createdAt;
  if (!v) return 0;
  if (
    typeof v === 'object' &&
    v !== null &&
    'toMillis' in v &&
    typeof (v as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (v as { toMillis: () => number }).toMillis();
  }
  if (typeof v === 'object' && v !== null && 'seconds' in v) {
    return Number((v as { seconds: number }).seconds) * 1000;
  }
  if (typeof v === 'number') return v;
  const parsed = Date.parse(String(v));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function makeReplyId(): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `rpl-${Date.now().toString(36)}-${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function ProductReviewsSection({
  productId,
  brand,
  designName,
}: ProductReviewsSectionProps) {
  const { reviews, submitReview, uploadReviewPhoto, user, isAdmin } = useStore();
  const isLight = brand === 'glasskin';
  const isDraken = brand === 'draken';

  const accentText = isLight
    ? 'text-[#8d733e]'
    : isDraken
      ? 'text-[#c9a24d]'
      : 'text-[#d4b078]';
  const barFill = isLight
    ? 'bg-[#b89b5e]'
    : isDraken
      ? 'bg-[#c9a24d]'
      : 'bg-[#b89258]';
  const accentBtn = isLight
    ? 'bg-[#221d15] hover:bg-[#383022] text-[#faf7f1] font-semibold'
    : isDraken
      ? 'bg-[#c9a24d] hover:bg-[#dab560] text-[#090608] font-bold'
      : 'bg-[#b89258] hover:bg-[#cca468] text-[#090807] font-bold';
  const cardSurface = isLight
    ? 'bg-[#f4eee3] border-[#dfd3bc] text-[#221d15]'
    : isDraken
      ? 'bg-[#12090c] border-[#c9a24d]/20 text-[#f0e6d2]'
      : 'bg-[#0f0d0b] border-[#b89258]/20 text-[#f0e7d8]';
  const inputSurface = isLight
    ? 'bg-[#faf7f1] border-[#d7c9ad] text-[#221d15] focus:border-[#b89b5e]'
    : isDraken
      ? 'bg-[#090608] border-[#c9a24d]/25 text-[#f0e6d2] focus:border-[#c9a24d]'
      : 'bg-[#080706] border-[#b89258]/25 text-[#f0e7d8] focus:border-[#b89258]';
  const avatarBg = isLight
    ? 'bg-[#e6dac3] text-[#3a3020] border-[#d4c3a3]'
    : isDraken
      ? 'bg-[#1c0c10] text-[#e3c06e] border-[#c9a24d]/35'
      : 'bg-[#191511] text-[#d4b078] border-[#b89258]/35';

  const [sortBy, setSortBy] = useState<ReviewSort>('newest');
  const [formOpen, setFormOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState(() => user?.displayName || '');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);

  // Helpful likes state (optimistic + persisted in localStorage & Firestore)
  const [helpfulIds, setHelpfulIds] = useState<Set<string>>(() => readHelpfulSet());
  const [helpfulDelta, setHelpfulDelta] = useState<Record<string, number>>({});
  const [likingIds, setLikingIds] = useState<Record<string, boolean>>({});

  // Reply state per reviewId
  const [openReplyReviewId, setOpenReplyReviewId] = useState<string | null>(null);
  const [repliesByReview, setRepliesByReview] = useState<Record<string, ReviewReply[]>>({});
  const [loadingReplies, setLoadingReplies] = useState<Record<string, boolean>>({});
  const [replyDrafts, setReplyDrafts] = useState<Record<string, { name: string; text: string }>>({});
  const [submittingReply, setSubmittingReply] = useState<Record<string, boolean>>({});
  const [replyErrors, setReplyErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (user?.displayName && !authorName) {
      setAuthorName(user.displayName);
    }
  }, [user?.displayName, authorName]);

  const productReviews = useMemo(() => {
    const filtered = reviews.filter((r) => r.productId === productId);
    const copy = [...filtered];
    if (sortBy === 'highest') {
      copy.sort((a, b) => b.rating - a.rating || getReviewTimestamp(b) - getReviewTimestamp(a));
    } else if (sortBy === 'lowest') {
      copy.sort((a, b) => a.rating - b.rating || getReviewTimestamp(b) - getReviewTimestamp(a));
    } else {
      copy.sort((a, b) => getReviewTimestamp(b) - getReviewTimestamp(a));
    }
    return copy;
  }, [reviews, productId, sortBy]);

  const stats = useMemo(() => {
    const total = productReviews.length;
    const sum = productReviews.reduce((acc, r) => acc + r.rating, 0);
    const avg = total > 0 ? sum / total : 0;
    const breakdown = [5, 4, 3, 2, 1].map((stars) => {
      const count = productReviews.filter((r) => Math.round(r.rating) === stars).length;
      return {
        stars,
        count,
        pct: total > 0 ? Math.round((count / total) * 100) : 0,
      };
    });
    return { total, avg, breakdown };
  }, [productReviews]);

  const loadReplies = useCallback(async (reviewId: string) => {
    setLoadingReplies((prev) => ({ ...prev, [reviewId]: true }));
    try {
      const q = query(
        collection(db, 'reviews', reviewId, 'replies'),
        orderBy('createdAt', 'asc')
      );
      const snap = await getDocs(q);
      const list: ReviewReply[] = snap.docs.map((d) => ({
        id: d.id,
        ...(d.data() as Omit<ReviewReply, 'id'>),
      }));
      setRepliesByReview((prev) => ({ ...prev, [reviewId]: list }));
    } catch {
      setRepliesByReview((prev) => ({ ...prev, [reviewId]: prev[reviewId] || [] }));
    } finally {
      setLoadingReplies((prev) => ({ ...prev, [reviewId]: false }));
    }
  }, []);

  const toggleRepliesPanel = (reviewId: string) => {
    if (openReplyReviewId === reviewId) {
      setOpenReplyReviewId(null);
      return;
    }
    setOpenReplyReviewId(reviewId);
    if (!repliesByReview[reviewId]) {
      void loadReplies(reviewId);
    }
    if (!replyDrafts[reviewId]) {
      setReplyDrafts((prev) => ({
        ...prev,
        [reviewId]: { name: user?.displayName || '', text: '' },
      }));
    }
  };

  const handleToggleHelpful = async (review: ProductReview) => {
    if (likingIds[review.id]) return;
    const alreadyLiked = helpfulIds.has(review.id);
    const step = alreadyLiked ? -1 : 1;

    const currentCount = Math.max(0, (review.helpfulCount ?? 0) + (helpfulDelta[review.id] ?? 0));
    if (step === -1 && currentCount === 0) return;

    const nextSet = new Set(helpfulIds);
    if (alreadyLiked) nextSet.delete(review.id);
    else nextSet.add(review.id);

    setLikingIds((prev) => ({ ...prev, [review.id]: true }));
    setHelpfulIds(nextSet);
    saveHelpfulSet(nextSet);
    setHelpfulDelta((prev) => ({ ...prev, [review.id]: (prev[review.id] ?? 0) + step }));

    try {
      await updateDoc(doc(db, 'reviews', review.id), {
        helpfulCount: increment(step),
        updatedAt: serverTimestamp(),
      });
    } catch {
      // Revert optimistic update on failure
      const reverted = new Set(nextSet);
      if (alreadyLiked) reverted.add(review.id);
      else reverted.delete(review.id);
      setHelpfulIds(reverted);
      saveHelpfulSet(reverted);
      setHelpfulDelta((prev) => ({ ...prev, [review.id]: (prev[review.id] ?? 0) - step }));
    } finally {
      setLikingIds((prev) => ({ ...prev, [review.id]: false }));
    }
  };

  const handleSubmitReply = async (e: React.FormEvent, reviewId: string) => {
    e.preventDefault();
    const draft = replyDrafts[reviewId] || { name: '', text: '' };
    const cleanName = draft.name.trim();
    const cleanText = draft.text.trim();
    if (!cleanName) {
      setReplyErrors((prev) => ({ ...prev, [reviewId]: 'Please enter your name.' }));
      return;
    }
    if (cleanText.length < 3) {
      setReplyErrors((prev) => ({ ...prev, [reviewId]: 'Reply must be at least 3 characters.' }));
      return;
    }
    setReplyErrors((prev) => ({ ...prev, [reviewId]: '' }));
    setSubmittingReply((prev) => ({ ...prev, [reviewId]: true }));
    const replyId = makeReplyId();
    const payload = {
      reviewId,
      authorName: cleanName.slice(0, 80),
      authorUid: user ? user.uid : 'guest',
      comment: cleanText.slice(0, 800),
      isAdminReply: Boolean(isAdmin),
    };
    try {
      await setDoc(doc(db, 'reviews', reviewId, 'replies', replyId), {
        ...payload,
        createdAt: serverTimestamp(),
      });
      const localReply: ReviewReply = {
        id: replyId,
        ...payload,
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      setRepliesByReview((prev) => ({
        ...prev,
        [reviewId]: [...(prev[reviewId] || []), localReply],
      }));
      setReplyDrafts((prev) => ({
        ...prev,
        [reviewId]: { name: cleanName, text: '' },
      }));
    } catch {
      setReplyErrors((prev) => ({
        ...prev,
        [reviewId]: 'Could not post reply right now. Please try again.',
      }));
    } finally {
      setSubmittingReply((prev) => ({ ...prev, [reviewId]: false }));
    }
  };

  const handlePhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    if (photoUrls.length >= 4) {
      setFormError('Maximum 4 photos per review.');
      return;
    }
    setFormError(null);
    setUploadingPhoto(true);
    try {
      const remaining = Math.max(1, 4 - photoUrls.length);
      const selected = Array.from(files).slice(0, remaining);
      const uploaded: string[] = [];
      for (const file of selected) {
        const url = await uploadReviewPhoto(file);
        uploaded.push(url);
      }
      setPhotoUrls((prev) => [...prev, ...uploaded].slice(0, 4));
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(false);
    if (!authorName.trim()) {
      setFormError('Please enter your name.');
      return;
    }
    if (comment.trim().length < 8) {
      setFormError('Please write a short review (at least 8 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitReview({
        productId,
        brand,
        authorName: authorName.trim(),
        authorPhotoUrl: user?.photoURL || undefined,
        rating,
        title: title.trim() || `${rating}-star review`,
        comment: comment.trim(),
        photoUrls,
      });
      setTitle('');
      setComment('');
      setPhotoUrls([]);
      setRating(5);
      setFormSuccess(true);
      setFormOpen(false);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Could not publish your review.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews"
      className="border-t border-current/15 pt-14 space-y-8 scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-[11px] uppercase tracking-[0.26em] ${accentText}`}>
            Verified Impressions
          </p>
          <h2
            className={`${
              brand === 'hellbound'
                ? 'font-biker text-3xl sm:text-4xl uppercase'
                : 'font-luxury text-3xl sm:text-4xl'
            } font-semibold mt-1`}
          >
            Customer Reviews
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            setFormOpen((v) => !v);
            setFormSuccess(false);
          }}
          className={`px-5 py-3 text-xs uppercase tracking-[0.18em] transition-colors shrink-0 ${
            formOpen ? 'border border-current/30 text-current' : accentBtn
          }`}
        >
          {formOpen ? 'Close Review Form' : 'Write a Review'}
        </button>
      </div>

      {formSuccess && (
        <div
          className={`p-4 border text-xs flex items-center gap-2 ${
            isLight
              ? 'border-emerald-700/40 bg-emerald-50 text-emerald-800'
              : 'border-emerald-700/60 bg-emerald-950/30 text-emerald-300'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Thank you for reviewing {designName}. Your feedback is now live below.</span>
        </div>
      )}

      {/* Summary Grid */}
      <div className={`p-6 sm:p-7 border grid grid-cols-1 md:grid-cols-12 gap-8 items-center ${cardSurface}`}>
        <div className="md:col-span-4 space-y-2 md:border-r md:border-current/15 md:pr-6">
          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-semibold tabular-nums">
              {stats.total > 0 ? stats.avg.toFixed(1) : '—'}
            </span>
            <span className="text-xs uppercase tracking-[0.16em] opacity-65">out of 5</span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`w-4 h-4 ${
                  stats.total > 0 && star <= Math.round(stats.avg)
                    ? `${accentText} fill-current`
                    : 'opacity-25'
                }`}
              />
            ))}
          </div>
          <p className="text-xs opacity-70 tabular-nums">
            {stats.total === 0
              ? 'No customer reviews yet'
              : `Based on ${stats.total} ${stats.total === 1 ? 'review' : 'reviews'}`}
          </p>
        </div>

        <div className="md:col-span-5 space-y-2">
          {stats.breakdown.map((row) => (
            <div key={row.stars} className="flex items-center gap-3 text-xs tabular-nums">
              <span className="w-10 opacity-75">{row.stars} ★</span>
              <div className="flex-1 h-1.5 bg-current/10 overflow-hidden">
                <div
                  className={`h-full transition-all ${barFill}`}
                  style={{ width: `${row.pct}%` }}
                />
              </div>
              <span className="w-8 text-right opacity-65">{row.count}</span>
            </div>
          ))}
        </div>

        <div className="md:col-span-3 flex flex-col gap-2">
          <label className="text-[11px] uppercase tracking-[0.16em] opacity-70">
            Sort Reviews
          </label>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as ReviewSort)}
            className={`w-full px-3 py-2.5 border text-xs focus:outline-none ${inputSurface}`}
          >
            <option value="newest">Newest First</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>
      </div>

      {/* Write a Review Form */}
      {formOpen && (
        <form onSubmit={handleSubmit} className={`p-6 border space-y-5 ${cardSurface}`}>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em]">
              Share Your Experience with {designName}
            </h3>
            <p className="text-xs opacity-70">
              Honest impressions help fellow collectors choose the right fit and finish.
            </p>
          </div>

          <div className="space-y-2">
            <span className="block text-[11px] uppercase tracking-[0.16em] opacity-75">
              Your Rating *
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => {
                const active = star <= (hoverRating ?? rating);
                return (
                  <button
                    key={star}
                    type="button"
                    aria-label={`Rate ${star} stars`}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(null)}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={`w-6 h-6 ${active ? `${accentText} fill-current` : 'opacity-25'}`}
                    />
                  </button>
                );
              })}
              <span className="ml-2 text-xs opacity-70 tabular-nums">{rating} / 5</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-[11px] uppercase tracking-[0.16em] opacity-75">
                Your Name *
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
                placeholder="e.g. Aarav S."
                className={`w-full px-3.5 py-2.5 border text-xs focus:outline-none ${inputSurface}`}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-[11px] uppercase tracking-[0.16em] opacity-75">
                Review Headline
              </label>
              <input
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Exceptional quality and finish"
                className={`w-full px-3.5 py-2.5 border text-xs focus:outline-none ${inputSurface}`}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] uppercase tracking-[0.16em] opacity-75">
              Written Review *
            </label>
            <textarea
              required
              rows={4}
              maxLength={1500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share details on quality, sizing, texture, or delivery..."
              className={`w-full px-3.5 py-2.5 border text-xs focus:outline-none ${inputSurface}`}
            />
          </div>

          {/* Photo Uploads */}
          <div className="space-y-2.5">
            <span className="block text-[11px] uppercase tracking-[0.16em] opacity-75">
              Add Photos (Optional · Up to 4, JPEG/PNG/WebP max 2 MB each)
            </span>
            <div className="flex flex-wrap items-center gap-3">
              {photoUrls.map((url, idx) => (
                <div key={url} className="relative w-16 h-16 border border-current/25 bg-black">
                  <img
                    src={url}
                    alt={`Uploaded review photo ${idx + 1}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setPhotoUrls((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove uploaded photo"
                    className="absolute -top-2 -right-2 p-1 bg-black border border-white/25 text-zinc-200 hover:text-red-400"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
              {photoUrls.length < 4 && (
                <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2.5 border border-dashed border-current/35 hover:border-current text-xs transition-colors">
                  <ImagePlus className="w-4 h-4" />
                  <span>{uploadingPhoto ? 'Uploading...' : 'Upload Photos'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={uploadingPhoto}
                    onChange={(e) => void handlePhotoUpload(e.target.files)}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {formError && (
            <p className="text-xs text-red-500 bg-red-500/10 border border-red-500/30 px-3 py-2">
              {formError}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-end gap-3 pt-2 border-t border-current/15">
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              className="px-5 py-2.5 border border-current/25 text-xs uppercase tracking-[0.16em]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || uploadingPhoto}
              className={`px-6 py-2.5 text-xs uppercase tracking-[0.18em] disabled:opacity-50 ${accentBtn}`}
            >
              {submitting ? 'Publishing...' : 'Publish Review'}
            </button>
          </div>
        </form>
      )}

      {/* Review List */}
      {productReviews.length === 0 ? (
        <div className={`p-10 border text-center space-y-3 ${cardSurface}`}>
          <p className="text-sm font-medium">Be the first to review {designName}.</p>
          <p className="text-xs opacity-65 max-w-md mx-auto">
            Own this piece? Share photos and impressions to help other customers decide confidently.
          </p>
          {!formOpen && (
            <button
              type="button"
              onClick={() => setFormOpen(true)}
              className="mt-2 inline-flex px-5 py-2.5 border border-current/30 hover:border-current text-xs uppercase tracking-[0.18em]"
            >
              Write the First Review
            </button>
          )}
        </div>
      ) : (
        <div className="divide-y divide-current/10 border-t border-b border-current/10">
          {productReviews.map((rev) => {
            const helpfulCount = Math.max(
              0,
              (rev.helpfulCount ?? 0) + (helpfulDelta[rev.id] ?? 0)
            );
            const liked = helpfulIds.has(rev.id);
            const repliesOpen = openReplyReviewId === rev.id;
            const replies = repliesByReview[rev.id] || [];
            const draft = replyDrafts[rev.id] || { name: user?.displayName || '', text: '' };

            return (
              <article key={rev.id} className="py-7 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-start gap-3.5">
                    {rev.authorPhotoUrl ? (
                      <img
                        src={rev.authorPhotoUrl}
                        alt={rev.authorName}
                        referrerPolicy="no-referrer"
                        className="w-10 h-10 rounded-full object-cover border border-current/20 shrink-0"
                      />
                    ) : (
                      <div
                        className={`w-10 h-10 rounded-full border flex items-center justify-center text-xs font-semibold shrink-0 ${avatarBg}`}
                      >
                        {getInitials(rev.authorName)}
                      </div>
                    )}

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold">{rev.authorName}</span>
                        {rev.verifiedPurchase && (
                          <span
                            className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] font-semibold ${
                              isLight ? 'text-emerald-700' : 'text-emerald-400'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Verified Buyer</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-3.5 h-3.5 ${
                              star <= rev.rating ? `${accentText} fill-current` : 'opacity-25'
                            }`}
                          />
                        ))}
                      </div>
                      <h4 className="text-sm font-semibold pt-0.5">{rev.title}</h4>
                    </div>
                  </div>
                  <span className="text-xs opacity-55 tabular-nums">
                    {formatReviewDate(rev.createdAt)}
                  </span>
                </div>

                <p className="text-sm opacity-85 leading-relaxed max-w-3xl pl-0 sm:pl-[54px]">
                  {rev.comment}
                </p>

                {rev.photoUrls && rev.photoUrls.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1 pl-0 sm:pl-[54px]">
                    {rev.photoUrls.map((url, idx) => (
                      <button
                        key={url}
                        type="button"
                        onClick={() => setLightboxPhoto(url)}
                        className="w-16 h-16 border border-current/20 hover:border-current overflow-hidden bg-black"
                        aria-label={`View customer photo ${idx + 1}`}
                      >
                        <img
                          src={url}
                          alt={`Review photo by ${rev.authorName}`}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {/* Helpful Likes & Reply Actions */}
                <div className="flex flex-wrap items-center gap-5 pt-1 pl-0 sm:pl-[54px] text-xs">
                  <button
                    type="button"
                    disabled={Boolean(likingIds[rev.id])}
                    onClick={() => void handleToggleHelpful(rev)}
                    className={`inline-flex items-center gap-1.5 transition-colors ${
                      liked ? `${accentText} font-semibold` : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <ThumbsUp className={`w-3.5 h-3.5 ${liked ? 'fill-current' : ''}`} />
                    <span className="tabular-nums">
                      Helpful{helpfulCount > 0 ? ` (${helpfulCount})` : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => toggleRepliesPanel(rev.id)}
                    className={`inline-flex items-center gap-1.5 transition-colors ${
                      repliesOpen ? `${accentText} font-semibold` : 'opacity-65 hover:opacity-100'
                    }`}
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>
                      {repliesOpen
                        ? 'Hide Replies'
                        : replies.length > 0
                          ? `Replies (${replies.length})`
                          : 'Reply'}
                    </span>
                  </button>
                </div>

                {/* Replies Thread & Form */}
                {repliesOpen && (
                  <div className="sm:pl-[54px] pt-2">
                    <div className={`border-l-2 pl-4 sm:pl-5 space-y-4 ${isLight ? 'border-[#d8c8aa]' : isDraken ? 'border-[#c9a24d]/40' : 'border-[#b89258]/40'}`}>
                      {loadingReplies[rev.id] ? (
                        <p className="text-xs opacity-60">Loading replies...</p>
                      ) : replies.length === 0 ? (
                        <p className="text-xs opacity-55">No replies yet. Add a note below.</p>
                      ) : (
                        <div className="space-y-3">
                          {replies.map((rpl) => (
                            <div key={rpl.id} className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="font-semibold">{rpl.authorName}</span>
                                {rpl.isAdminReply && (
                                  <span className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] font-semibold ${accentText}`}>
                                    <ShieldCheck className="w-3 h-3" />
                                    <span>Official Store</span>
                                  </span>
                                )}
                                <span className="opacity-45">·</span>
                                <span className="opacity-55 tabular-nums">
                                  {formatReviewDate(rpl.createdAt)}
                                </span>
                              </div>
                              <p className="text-xs sm:text-sm opacity-85 leading-relaxed">
                                {rpl.comment}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      <form
                        onSubmit={(e) => void handleSubmitReply(e, rev.id)}
                        className="space-y-2.5 pt-1 max-w-xl"
                      >
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={draft.name}
                          onChange={(e) =>
                            setReplyDrafts((prev) => ({
                              ...prev,
                              [rev.id]: { ...draft, name: e.target.value },
                            }))
                          }
                          placeholder="Your name"
                          className={`w-full sm:w-56 px-3 py-2 border text-xs focus:outline-none ${inputSurface}`}
                        />
                        <div className="flex gap-2">
                          <input
                            type="text"
                            required
                            maxLength={800}
                            value={draft.text}
                            onChange={(e) =>
                              setReplyDrafts((prev) => ({
                                ...prev,
                                [rev.id]: { ...draft, text: e.target.value },
                              }))
                            }
                            placeholder="Write a helpful reply..."
                            className={`flex-1 px-3 py-2 border text-xs focus:outline-none ${inputSurface}`}
                          />
                          <button
                            type="submit"
                            disabled={Boolean(submittingReply[rev.id])}
                            className={`px-4 py-2 text-xs uppercase tracking-[0.14em] inline-flex items-center gap-1.5 disabled:opacity-50 ${accentBtn}`}
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>Post</span>
                          </button>
                        </div>
                        {replyErrors[rev.id] && (
                          <p className="text-xs text-red-500">{replyErrors[rev.id]}</p>
                        )}
                      </form>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Review Photo Lightbox */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxPhoto(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxPhoto(null)}
            aria-label="Close review photo"
            className="absolute top-4 right-4 p-2.5 border border-white/25 bg-black text-white"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxPhoto}
            alt="Customer review photo"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] object-contain border border-white/15"
          />
        </div>
      )}
    </section>
  );
}

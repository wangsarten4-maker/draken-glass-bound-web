import { useMemo, useState } from 'react';
import { CheckCircle2, ImagePlus, Star, Trash2, X } from 'lucide-react';
import { useStore } from '../../context/StoreContext';
import { ProductReview } from '../../types/store';

interface ProductReviewsSectionProps {
  productId: string;
  brand: 'hellbound' | 'draken';
  designName: string;
}

type ReviewSort = 'newest' | 'highest' | 'lowest';

function formatReviewDate(value: unknown): string {
  if (!value) return 'Recently';
  try {
    if (typeof value === 'object' && value !== null && 'toDate' in value && typeof (value as { toDate: () => Date }).toDate === 'function') {
      return (value as { toDate: () => Date }).toDate().toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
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
  if (typeof v === 'object' && v !== null && 'toMillis' in v && typeof (v as { toMillis: () => number }).toMillis === 'function') {
    return (v as { toMillis: () => number }).toMillis();
  }
  if (typeof v === 'number') return v;
  const parsed = Date.parse(String(v));
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function ProductReviewsSection({
  productId,
  brand,
  designName,
}: ProductReviewsSectionProps) {
  const { reviews, submitReview, uploadReviewPhoto } = useStore();
  const isDraken = brand === 'draken';
  const accentText = isDraken ? 'text-[#c9a24d]' : 'text-red-500';
  const accentBtn = isDraken
    ? 'bg-[#c9a24d] hover:bg-[#d8b463] text-[#090807] font-bold'
    : 'bg-red-700 hover:bg-red-600 text-white font-semibold';
  const cardSurface = isDraken
    ? 'bg-[#110f0d] border-[#2e2618]'
    : 'bg-[#121216] border-zinc-800';

  const [sortBy, setSortBy] = useState<ReviewSort>('newest');
  const [formOpen, setFormOpen] = useState(false);
  const [lightboxPhoto, setLightboxPhoto] = useState<string | null>(null);

  // Review form state
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [photoUrls, setPhotoUrls] = useState<string[]>([]);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState(false);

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
        rating,
        title: title.trim() || `${rating}-star review`,
        comment: comment.trim(),
        photoUrls,
      });
      setAuthorName('');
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
      className="border-t border-current/15 pt-12 space-y-8 scroll-mt-24"
    >
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className={`text-xs uppercase tracking-[0.22em] ${accentText}`}>
            Community Impressions
          </p>
          <h2
            className={`${
              isDraken ? 'font-luxury text-3xl sm:text-4xl' : 'font-biker text-3xl sm:text-4xl uppercase'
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
        <div className="p-4 border border-emerald-700/60 bg-emerald-950/30 text-emerald-300 text-xs flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>Thank you for reviewing {designName}. Your feedback is now live below.</span>
        </div>
      )}

      {/* Summary Grid */}
      <div className={`p-6 border grid grid-cols-1 md:grid-cols-12 gap-8 items-center ${cardSurface}`}>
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
                    : 'text-zinc-700'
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
                  className={`h-full transition-all ${
                    isDraken ? 'bg-[#c9a24d]' : 'bg-red-600'
                  }`}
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
            className="w-full px-3 py-2.5 bg-black/50 border border-current/25 text-xs focus:outline-none focus:border-current"
          >
            <option value="newest">Newest First</option>
            <option value="highest">Highest Rating</option>
            <option value="lowest">Lowest Rating</option>
          </select>
        </div>
      </div>

      {/* Write a Review Form */}
      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className={`p-6 border space-y-5 ${cardSurface}`}
        >
          <div className="space-y-1">
            <h3 className="text-sm font-semibold uppercase tracking-[0.16em]">
              Share Your Experience with {designName}
            </h3>
            <p className="text-xs opacity-70">
              Reviews help fellow streetwear collectors choose the right fit and weight.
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
                      className={`w-6 h-6 ${
                        active ? `${accentText} fill-current` : 'text-zinc-700'
                      }`}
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
                className="w-full px-3.5 py-2.5 bg-black/50 border border-current/25 text-xs focus:outline-none focus:border-current"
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
                placeholder="Heavyweight feel, sharp back print"
                className="w-full px-3.5 py-2.5 bg-black/50 border border-current/25 text-xs focus:outline-none focus:border-current"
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
              maxLength={2000}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share details on sizing, fabric weight, print crispness, or delivery..."
              className="w-full px-3.5 py-2.5 bg-black/50 border border-current/25 text-xs focus:outline-none focus:border-current"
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
            <p className="text-xs text-red-400 bg-red-950/30 border border-red-800/50 px-3 py-2">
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
            Own this piece? Share photos and sizing notes to help other customers build their fit.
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
          {productReviews.map((rev) => (
            <article key={rev.id} className="py-6 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`w-3.5 h-3.5 ${
                            star <= rev.rating ? `${accentText} fill-current` : 'text-zinc-700'
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold">{rev.authorName}</span>
                    {rev.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.14em] text-emerald-400">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Verified Purchase</span>
                      </span>
                    )}
                  </div>
                  <h4 className="text-sm font-semibold">{rev.title}</h4>
                </div>
                <span className="text-xs opacity-55 tabular-nums">
                  {formatReviewDate(rev.createdAt)}
                </span>
              </div>

              <p className="text-sm opacity-85 leading-relaxed max-w-3xl">{rev.comment}</p>

              {rev.photoUrls && rev.photoUrls.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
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
            </article>
          ))}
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

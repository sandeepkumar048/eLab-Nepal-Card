import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Star, X } from 'lucide-react';
import { CustomerReview, ReviewValidationErrors } from '../types/links';
import { computeAverageRating, formatShortDate, validateReviewInput } from '../utils/linkLogic';

interface ReviewModalProps {
  open: boolean;
  initialTab?: 'write' | 'list';
  initialRating: number;
  brandName: string;
  googleMapsUrl: string;
  reviews: CustomerReview[];
  onClose: () => void;
  onSubmitReview: (authorName: string, rating: number, comment: string) => CustomerReview;
  onTrackGooglePost: () => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Needs Improvement',
  2: 'Fair',
  3: 'Good',
  4: 'Very Good',
  5: 'Excellent',
};

export function ReviewModal({
  open,
  initialTab = 'write',
  initialRating,
  brandName,
  googleMapsUrl,
  reviews,
  onClose,
  onSubmitReview,
  onTrackGooglePost,
}: ReviewModalProps) {
  const [activeTab, setActiveTab] = useState<'write' | 'list'>(initialTab);
  const [rating, setRating] = useState<number>(initialRating);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [authorName, setAuthorName] = useState('');
  const [comment, setComment] = useState('');
  const [errors, setErrors] = useState<ReviewValidationErrors>({});
  const [submittedReview, setSubmittedReview] = useState<CustomerReview | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setActiveTab(initialTab);
    setRating(initialRating || 5);
    setHoverRating(null);
    setAuthorName('');
    setComment('');
    setErrors({});
    setSubmittedReview(null);
    setCopiedId(null);
  }, [open, initialTab, initialRating]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const displayedStars = hoverRating ?? rating;
  const averageRating = computeAverageRating(reviews);

  const copyReviewText = (text: string, key: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(key);
    window.setTimeout(() => setCopiedId((curr) => (curr === key ? null : curr)), 2000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateReviewInput({ authorName, rating, comment });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }

    const created = onSubmitReview(authorName.trim(), rating, comment.trim());
    setSubmittedReview(created);
    setErrors({});
    copyReviewText(created.comment, 'submitted');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F172A]/45 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="review-modal-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[460px] bg-white rounded-3xl border border-[#DCEAF6] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between px-6 pt-5 pb-4 border-b border-[#EDF3F9]">
          <div>
            <h2
              id="review-modal-title"
              className="font-display text-[19px] font-bold text-[#162042]"
            >
              Review {brandName}
            </h2>
            <p className="text-[12.5px] text-[#5B6F8A] mt-0.5">
              Submit your rating right here on this page.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close review dialog"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full text-[#64748B] hover:bg-[#EAF3FC] hover:text-[#162042] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switch Tabs */}
        <div className="px-6 pt-4">
          <div
            role="tablist"
            aria-label="Review sections"
            className="grid grid-cols-2 p-1 rounded-xl bg-[#F2F7FC] border border-[#E2EEF8]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'write'}
              onClick={() => setActiveTab('write')}
              className={`py-2 px-3 rounded-lg text-[13px] font-semibold transition-colors ${
                activeTab === 'write'
                  ? 'bg-white text-[#2E357D] shadow-xs'
                  : 'text-[#5B6F8A] hover:text-[#2E357D]'
              }`}
            >
              Write Review
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'list'}
              onClick={() => setActiveTab('list')}
              className={`py-2 px-3 rounded-lg text-[13px] font-semibold transition-colors ${
                activeTab === 'list'
                  ? 'bg-white text-[#2E357D] shadow-xs'
                  : 'text-[#5B6F8A] hover:text-[#2E357D]'
              }`}
            >
              Reviews ({reviews.length})
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="px-6 py-5 overflow-y-auto">
          {activeTab === 'write' ? (
            submittedReview ? (
              /* Submitted Confirmation View */
              <div data-testid="review-submitted-state" className="space-y-4">
                <div className="flex flex-col items-center text-center pt-1">
                  <div className="h-12 w-12 rounded-full bg-[#DCFCE7] text-[#15803D] flex items-center justify-center">
                    <Check className="h-6 w-6" strokeWidth={2.4} />
                  </div>
                  <h3 className="mt-3 font-display text-[17px] font-bold text-[#162042]">
                    Thank you, {submittedReview.authorName}!
                  </h3>
                  <p className="mt-1 text-[13px] text-[#5B6F8A]">
                    Your {submittedReview.rating}-star review has been saved to {brandName}.
                  </p>
                </div>

                {/* Saved Review Preview */}
                <div className="rounded-2xl bg-[#F7FAFE] border border-[#DCEAF6] p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-0.5" aria-label={`${submittedReview.rating} out of 5 stars`}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-4 w-4 ${
                            star <= submittedReview.rating
                              ? 'text-[#F7B500] fill-[#F7B500]'
                              : 'text-[#CBD5E1] fill-[#E2E8F0]'
                          }`}
                        />
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => copyReviewText(submittedReview.comment, 'submitted')}
                      className="inline-flex items-center gap-1 text-[12px] font-medium text-[#2E357D] hover:underline"
                    >
                      {copiedId === 'submitted' ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#15803D]" />
                          <span className="text-[#15803D]">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy text</span>
                        </>
                      )}
                    </button>
                  </div>
                  <p className="text-[13.5px] text-[#1E293B] leading-relaxed">
                    “{submittedReview.comment}”
                  </p>
                </div>

                {/* Optional Google Maps Cross-Post Step */}
                <div className="rounded-2xl bg-[#FFFBEB] border border-[#FDE68A] p-3.5 space-y-2.5">
                  <p className="text-[12.5px] text-[#78350F] leading-relaxed">
                    Want this review on <strong>Google Maps</strong> too? Your text is copied — tap below to paste &amp; publish on your Google account.
                  </p>
                  <a
                    href={googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="post-to-google-maps-link"
                    onClick={onTrackGooglePost}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-white border border-[#162042] text-[13px] font-semibold text-[#162042] hover:bg-[#2E357D] hover:text-white hover:border-[#2E357D] transition-colors"
                  >
                    <span className="font-display text-[15px] font-extrabold leading-none" aria-hidden="true">
                      G
                    </span>
                    <span>Also Post on Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => setActiveTab('list')}
                    className="text-[13px] font-semibold text-[#2E357D] hover:underline"
                  >
                    View all reviews ({reviews.length})
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-2 rounded-full text-[13px] font-semibold text-white bg-[#2E357D] hover:bg-[#232964] transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              /* In-Page Review Form */
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="rounded-2xl bg-[#F7FAFE] border border-[#E5EFF8] px-4 py-4 text-center">
                  <div
                    role="group"
                    aria-label="Choose your star rating"
                    className="flex items-center justify-center gap-2"
                    onMouseLeave={() => setHoverRating(null)}
                  >
                    {[1, 2, 3, 4, 5].map((starValue) => {
                      const filled = starValue <= displayedStars;
                      return (
                        <button
                          key={starValue}
                          type="button"
                          onMouseEnter={() => setHoverRating(starValue)}
                          onClick={() => setRating(starValue)}
                          aria-label={`Select ${starValue} out of 5 stars`}
                          aria-pressed={rating === starValue}
                          className="p-0.5 transition-transform duration-150 hover:scale-110 rounded-md"
                        >
                          <Star
                            className={`h-8 w-8 ${
                              filled
                                ? 'text-[#F7B500] fill-[#F7B500]'
                                : 'text-[#CBD5E1] fill-[#E2E8F0]'
                            }`}
                            strokeWidth={1.6}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <p className="mt-2 text-[13px] font-semibold text-[#2E357D]">
                    {RATING_LABELS[displayedStars] ?? 'Excellent'} ({displayedStars}/5)
                  </p>
                  {errors.rating && (
                    <p className="mt-1 text-[12px] text-[#DC2626]">{errors.rating}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="review-author-name"
                    className="block text-[12.5px] font-semibold text-[#334155] mb-1.5"
                  >
                    Your Name
                  </label>
                  <input
                    id="review-author-name"
                    type="text"
                    value={authorName}
                    onChange={(e) => {
                      setAuthorName(e.target.value);
                      if (errors.authorName) setErrors((prev) => ({ ...prev, authorName: undefined }));
                    }}
                    placeholder="e.g. Sandeep Prajapati"
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none ${
                      errors.authorName
                        ? 'border-[#DC2626] focus:border-[#DC2626]'
                        : 'border-[#CBD5E1] focus:border-[#2E357D]'
                    }`}
                  />
                  {errors.authorName && (
                    <p className="mt-1 text-[12px] text-[#DC2626]">{errors.authorName}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="review-comment"
                    className="block text-[12.5px] font-semibold text-[#334155] mb-1.5"
                  >
                    Your Review
                  </label>
                  <textarea
                    id="review-comment"
                    rows={3}
                    value={comment}
                    onChange={(e) => {
                      setComment(e.target.value);
                      if (errors.comment) setErrors((prev) => ({ ...prev, comment: undefined }));
                    }}
                    placeholder="Tell us about your home lab service or test report experience..."
                    className={`w-full rounded-xl border bg-white px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none resize-none ${
                      errors.comment
                        ? 'border-[#DC2626] focus:border-[#DC2626]'
                        : 'border-[#CBD5E1] focus:border-[#2E357D]'
                    }`}
                  />
                  {errors.comment && (
                    <p className="mt-1 text-[12px] text-[#DC2626]">{errors.comment}</p>
                  )}
                </div>

                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 rounded-full text-[13px] font-medium text-[#475569] hover:bg-[#EAF3FC] transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full text-[13.5px] font-semibold text-white bg-[#2E357D] hover:bg-[#232964] transition-colors"
                  >
                    Submit Review
                  </button>
                </div>
              </form>
            )
          ) : (
            /* Reviews List View */
            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-[#F7FAFE] border border-[#E5EFF8] px-4 py-3">
                <div className="flex items-center gap-2.5">
                  <span className="font-display text-[24px] font-extrabold text-[#162042] tabular-nums">
                    {reviews.length > 0 ? averageRating.toFixed(1) : '—'}
                  </span>
                  <div>
                    <div className="flex items-center gap-0.5">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            reviews.length > 0 && star <= Math.round(averageRating)
                              ? 'text-[#F7B500] fill-[#F7B500]'
                              : 'text-[#CBD5E1] fill-[#E2E8F0]'
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-[12px] text-[#5B6F8A] mt-0.5">
                      {reviews.length === 0
                        ? 'No reviews yet'
                        : `${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'} submitted`}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSubmittedReview(null);
                    setActiveTab('write');
                  }}
                  className="px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold text-white bg-[#2E357D] hover:bg-[#232964] transition-colors"
                >
                  Write Review
                </button>
              </div>

              {reviews.length === 0 ? (
                <p className="py-6 text-center text-[13.5px] text-[#5B6F8A]">
                  No reviews yet. Be the first to rate {brandName}!
                </p>
              ) : (
                <ul className="space-y-3" data-testid="reviews-list">
                  {reviews.map((item) => (
                    <li
                      key={item.id}
                      className="rounded-2xl border border-[#E5EFF8] bg-white p-4 space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-[14px] font-semibold text-[#162042]">
                          {item.authorName}
                        </span>
                        <span className="text-[11.5px] text-[#64748B]">
                          {formatShortDate(item.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-0.5" aria-label={`${item.rating} out of 5 stars`}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3.5 w-3.5 ${
                              star <= item.rating
                                ? 'text-[#F7B500] fill-[#F7B500]'
                                : 'text-[#CBD5E1] fill-[#E2E8F0]'
                            }`}
                          />
                        ))}
                      </div>
                      <p className="text-[13.5px] text-[#334155] leading-relaxed">
                        {item.comment}
                      </p>
                    </li>
                  ))}
                </ul>
              )}

              <div className="pt-2 border-t border-[#EDF3F9] flex items-center justify-between gap-2">
                <span className="text-[12px] text-[#5B6F8A]">Also see Google profile:</span>
                <a
                  href={googleMapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onTrackGooglePost}
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#2E357D] hover:underline"
                >
                  <span>Google Maps Reviews</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

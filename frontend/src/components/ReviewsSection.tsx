'use client';

import React, { useEffect, useRef, useState } from 'react';
import {
  Star,
  MessageSquarePlus,
  CheckCircle2,
  AlertCircle,
  MapPin,
  Loader2,
} from 'lucide-react';
import { fetchReviews, submitReview } from '../lib/api';
import { ReviewItem, ReviewsListResponse } from '../lib/types';

interface ReviewsSectionProps {
  currentLang: string;
}

const REVIEW_CATEGORIES = [
  'Overall Platform',
  'Eligibility Engine',
  'Kisan AI Assistant',
  'Mandi & Weather',
  'CSC Locator',
  'Document Scanner',
] as const;

const URL_SPAM_RE = /(https?:\/\/|www\.)/i;
const HTML_BRACKET_RE = /[<>]/;

const EMPTY_BREAKDOWN: Record<string, number> = {
  '5': 0,
  '4': 0,
  '3': 0,
  '2': 0,
  '1': 0,
};

function validateFormInputs(fields: {
  reviewer_name: string;
  location: string;
  rating: number;
  category: string;
  comment: string;
}): string | null {
  const name = fields.reviewer_name.trim().replace(/\s+/g, ' ');
  const location = fields.location.trim().replace(/\s+/g, ' ');
  const comment = fields.comment.trim().replace(/\s+/g, ' ');

  if (name.length < 2 || name.length > 80) {
    return 'Please enter your name (2 to 80 characters).';
  }
  if (HTML_BRACKET_RE.test(name) || URL_SPAM_RE.test(name)) {
    return 'Name cannot contain HTML brackets or website links.';
  }
  if (location.length > 80) {
    return 'District/State must be 80 characters or fewer.';
  }
  if (location && (HTML_BRACKET_RE.test(location) || URL_SPAM_RE.test(location))) {
    return 'Location cannot contain HTML brackets or website links.';
  }
  if (!Number.isInteger(fields.rating) || fields.rating < 1 || fields.rating > 5) {
    return 'Please select a star rating between 1 and 5.';
  }
  if (!REVIEW_CATEGORIES.includes(fields.category as (typeof REVIEW_CATEGORIES)[number])) {
    return 'Please choose a valid feature category.';
  }
  if (comment.length < 10) {
    return 'Please write at least 10 characters in your review.';
  }
  if (comment.length > 600) {
    return 'Review comment must be 600 characters or fewer.';
  }
  if (HTML_BRACKET_RE.test(comment) || URL_SPAM_RE.test(comment)) {
    return 'Review comment cannot include HTML tags or external links.';
  }
  return null;
}

function formatReviewDate(iso?: string | null): string {
  if (!iso) return 'Just now';
  try {
    const dt = new Date(iso);
    if (Number.isNaN(dt.getTime())) return 'Recent';
    return dt.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

export const ReviewsSection: React.FC<ReviewsSectionProps> = ({ currentLang }) => {
  const isGujarati = currentLang === 'Gujarati';

  const [reviewsData, setReviewsData] = useState<ReviewsListResponse>({
    average_rating: 0,
    total_reviews: 0,
    rating_breakdown: EMPTY_BREAKDOWN,
    items: [],
  });
  const [isLoadingList, setIsLoadingList] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('All');

  // Form states
  const [reviewerName, setReviewerName] = useState<string>('');
  const [location, setLocation] = useState<string>('');
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [category, setCategory] = useState<string>('Overall Platform');
  const [comment, setComment] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null);

  const sectionRef = useRef<HTMLElement | null>(null);
  const [hasLoadedOnce, setHasLoadedOnce] = useState<boolean>(false);

  const loadReviews = async () => {
    setIsLoadingList(true);
    setLoadError(null);
    try {
      const data = await fetchReviews(18);
      setReviewsData(data);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load reviews.');
    } finally {
      setIsLoadingList(false);
    }
  };

  useEffect(() => {
    if (hasLoadedOnce) return;
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setHasLoadedOnce(true);
      loadReviews();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasLoadedOnce(true);
          loadReviews();
          observer.disconnect();
        }
      },
      { rootMargin: '400px 0px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasLoadedOnce]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setSubmitSuccess(null);

    const validationError = validateFormInputs({
      reviewer_name: reviewerName,
      location,
      rating,
      category,
      comment,
    });
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setIsSubmitting(true);
    try {
      const created: ReviewItem = await submitReview({
        reviewer_name: reviewerName.trim().replace(/\s+/g, ' '),
        location: location.trim() ? location.trim().replace(/\s+/g, ' ') : undefined,
        rating,
        category,
        comment: comment.trim().replace(/\s+/g, ' '),
      });

      setReviewerName('');
      setLocation('');
      setRating(5);
      setCategory('Overall Platform');
      setComment('');
      setSubmitSuccess(
        isGujarati
          ? 'આભાર! તમારો પ્રતિભાવ સફળતાપૂર્વક ઉમેરવામાં આવ્યો છે.'
          : 'Thank you. Your review has been published.'
      );

      // Refresh full summary from backend; optimistically keep created item visible immediately
      setReviewsData((prev) => {
        const nextTotal = prev.total_reviews + 1;
        const nextBreakdown = {
          ...prev.rating_breakdown,
          [String(created.rating)]: (prev.rating_breakdown[String(created.rating)] || 0) + 1,
        };
        const weightedSum = [5, 4, 3, 2, 1].reduce(
          (acc, star) => acc + star * (nextBreakdown[String(star)] || 0),
          0
        );
        return {
          average_rating: Number((weightedSum / nextTotal).toFixed(1)),
          total_reviews: nextTotal,
          rating_breakdown: nextBreakdown,
          items: [created, ...prev.items.filter((i) => i.id !== created.id)].slice(0, 18),
        };
      });
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Submission failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const visibleItems =
    selectedCategoryFilter === 'All'
      ? reviewsData.items
      : reviewsData.items.filter((item) => item.category === selectedCategoryFilter);

  const activeStarValue = hoverRating || rating;

  return (
    <section
      ref={sectionRef}
      id="reviews-section"
      className="py-16 sm:py-20 bg-white dark:bg-[#0b101b] border-t border-slate-200/80 dark:border-slate-800/80"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
              {isGujarati ? 'ખેડૂત અને વપરાશકર્તા પ્રતિભાવ' : 'Community Feedback'}
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              {isGujarati
                ? 'ખેડૂતો અને VCE ઓપરેટરોના અનુભવો'
                : 'Verified reviews from farmers & field users'}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300">
              {isGujarati
                ? 'તમારો અનુભવ શેર કરો જેથી અન્ય ખેડૂતોને પણ સચોટ માર્ગદર્શન મળી શકે.'
                : 'Share how Setu AI helped you discover subsidies, verify land documents, or check mandi rates.'}
            </p>
          </div>

          <div className="inline-flex items-center space-x-3 px-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start md:self-auto">
            <div className="flex items-center space-x-1">
              <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
              <span className="text-xl font-bold text-slate-900 dark:text-white">
                {reviewsData.total_reviews > 0 ? reviewsData.average_rating.toFixed(1) : 'New'}
              </span>
            </div>
            <div className="h-6 w-px bg-slate-200 dark:bg-slate-700" />
            <div className="text-xs text-slate-600 dark:text-slate-300">
              <span className="font-semibold text-slate-900 dark:text-white">
                {reviewsData.total_reviews}
              </span>{' '}
              {reviewsData.total_reviews === 1 ? 'review' : 'reviews'}
            </div>
          </div>
        </div>

        {/* Two-Column Layout: Submission Form + Live Feed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Summary Breakdown + Submit Form */}
          <div className="lg:col-span-5 space-y-6">
            {/* Rating Breakdown Card */}
            <div className="p-5 rounded-2xl bg-[#fafaf9] dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {isGujarati ? 'રેટિંગ વિતરણ' : 'Rating Distribution'}
              </h3>
              <div className="space-y-2">
                {([5, 4, 3, 2, 1] as const).map((star) => {
                  const count = reviewsData.rating_breakdown[String(star)] || 0;
                  const pct =
                    reviewsData.total_reviews > 0
                      ? Math.round((count / reviewsData.total_reviews) * 100)
                      : 0;
                  return (
                    <div key={star} className="flex items-center space-x-2.5 text-xs">
                      <span className="w-8 font-medium text-slate-700 dark:text-slate-300 flex items-center space-x-0.5 shrink-0">
                        <span>{star}</span>
                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                      </span>
                      <div className="flex-1 h-2 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-600 dark:bg-emerald-500 rounded-full transition-all duration-300"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="w-8 text-right text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Review Submission Form */}
            <form
              onSubmit={handleSubmit}
              noValidate
              className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4"
            >
              <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                <MessageSquarePlus className="w-4 h-4 text-emerald-700 dark:text-emerald-400 shrink-0" />
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {isGujarati ? 'તમારો રિવ્યૂ લખો' : 'Leave a Review'}
                </h3>
              </div>

              {formError && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs text-rose-700 dark:text-rose-300 flex items-start space-x-2"
                >
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{formError}</span>
                </div>
              )}

              {submitSuccess && (
                <div
                  role="status"
                  className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800 text-xs text-emerald-800 dark:text-emerald-300 flex items-start space-x-2"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{submitSuccess}</span>
                </div>
              )}

              {/* Star Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  {isGujarati ? 'રેટિંગ (૧ થી ૫ સ્ટાર)' : 'Rating'} *
                </label>
                <div className="flex items-center space-x-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      aria-label={`Rate ${star} out of 5 stars`}
                      className="p-1 rounded-md hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
                    >
                      <Star
                        className={`w-6 h-6 transition-colors ${
                          star <= activeStarValue
                            ? 'fill-amber-400 text-amber-400'
                            : 'text-slate-300 dark:text-slate-600'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="ml-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {rating} / 5
                  </span>
                </div>
              </div>

              {/* Name & Location */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="review-name"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {isGujarati ? 'તમારું નામ' : 'Your Name'} *
                  </label>
                  <input
                    id="review-name"
                    type="text"
                    value={reviewerName}
                    onChange={(e) => setReviewerName(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. Rameshbhai Patel"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                    required
                  />
                </div>

                <div>
                  <label
                    htmlFor="review-location"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                  >
                    {isGujarati ? 'જિલ્લો / રાજ્ય' : 'District, State'}
                  </label>
                  <input
                    id="review-location"
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    maxLength={80}
                    placeholder="e.g. Rajkot, Gujarat"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                  />
                </div>
              </div>

              {/* Feature Category */}
              <div>
                <label
                  htmlFor="review-category"
                  className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
                >
                  {isGujarati ? 'કઈ સુવિધા માટે' : 'Feature Reviewed'}
                </label>
                <select
                  id="review-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600"
                >
                  {REVIEW_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              {/* Review Comment */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label
                    htmlFor="review-comment"
                    className="block text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    {isGujarati ? 'તમારો અનુભવ' : 'Your Review'} *
                  </label>
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {comment.trim().length}/600
                  </span>
                </div>
                <textarea
                  id="review-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={600}
                  placeholder={
                    isGujarati
                      ? 'સેતુ AI તમને યોજના શોધવામાં કેવી રીતે મદદરૂપ થયું તે લખો (ઓછામાં ઓછા ૧૦ અક્ષરો)...'
                      : 'Tell us how Setu AI worked for you (at least 10 characters)...'
                  }
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-600 resize-y"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl transition flex items-center justify-center space-x-2 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>{isGujarati ? 'મોકલાઈ રહ્યું છે...' : 'Submitting...'}</span>
                  </>
                ) : (
                  <span>{isGujarati ? 'રિવ્યૂ સબમિટ કરો' : 'Submit Review'}</span>
                )}
              </button>
            </form>
          </div>

          {/* Right Column: Category Filters + Reviews Grid */}
          <div className="lg:col-span-7 space-y-5">
            {/* Category Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {['All', ...REVIEW_CATEGORIES].map((cat) => {
                const isSelected = selectedCategoryFilter === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategoryFilter(cat)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-700 text-white border-emerald-700'
                        : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {isLoadingList ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 min-h-[168px]" aria-label="Loading user reviews">
                {[0, 1].map((slot) => (
                  <div
                    key={slot}
                    className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-[#fafaf9] dark:bg-slate-900/50 space-y-3 animate-pulse"
                  >
                    <div className="h-4 w-28 rounded bg-slate-200 dark:bg-slate-800" />
                    <div className="h-12 w-full rounded bg-slate-200/80 dark:bg-slate-800/80" />
                    <div className="h-3 w-24 rounded bg-slate-200 dark:bg-slate-800" />
                  </div>
                ))}
              </div>
            ) : loadError ? (
              <div className="p-6 rounded-2xl border border-rose-200 dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 text-xs text-rose-700 dark:text-rose-300 flex items-center justify-between gap-3">
                <span>{loadError}</span>
                <button
                  type="button"
                  onClick={loadReviews}
                  className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-rose-200 dark:border-rose-800 font-semibold hover:bg-rose-100 dark:hover:bg-slate-700 transition cursor-pointer shrink-0"
                >
                  Retry
                </button>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="p-10 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-[#fafaf9] dark:bg-slate-900/40 text-center space-y-1.5">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  {selectedCategoryFilter === 'All'
                    ? isGujarati
                      ? 'હજુ સુધી કોઈ રિવ્યૂ નથી — પ્રથમ રિવ્યૂ લખો!'
                      : 'No reviews yet — be the first to share your feedback.'
                    : `No reviews in "${selectedCategoryFilter}" yet.`}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {isGujarati
                    ? 'ડાબી બાજુના ફોર્મમાંથી તમારો અનુભવ ઉમેરો.'
                    : 'Use the form on the left to submit a verified review.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {visibleItems.map((rev) => (
                  <article
                    key={rev.id}
                    className="p-5 rounded-2xl bg-[#fafaf9] dark:bg-slate-900 border border-slate-200/90 dark:border-slate-800 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center space-x-0.5" aria-label={`${rev.rating} out of 5 stars`}>
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3.5 h-3.5 ${
                                s <= rev.rating
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'text-slate-300 dark:text-slate-700'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/70">
                          {rev.category}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                        &ldquo;{rev.comment}&rdquo;
                      </p>
                    </div>

                    <div className="pt-2.5 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">
                          {rev.reviewer_name}
                        </p>
                        {rev.location && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center space-x-1 truncate">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate">{rev.location}</span>
                          </p>
                        )}
                      </div>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {formatReviewDate(rev.created_at)}
                      </span>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

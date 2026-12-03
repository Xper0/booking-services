import Avatar from './Avatar';
import Rating from './Rating';
import { formatReviewDate } from '../utils/format';
import { ReviewSkeleton } from './Skeletons';

export default function ReviewList({ reviews, isLoading, showService = false }) {
  if (isLoading) return <div>{Array.from({ length: 3 }, (_, index) => <ReviewSkeleton key={index} />)}</div>;
  return (
    <div>
      {reviews.map((review) => (
        <article key={`${review.id}-${review.serviceTitle || ''}`} className="border-b border-slate-100 py-6 last:border-0">
          <div className="flex items-start gap-3">
            <Avatar name={review.author_name} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <h3 className="font-extrabold">{review.author_name}</h3>
                <time className="text-xs text-slate-400" dateTime={review.created_at}>{formatReviewDate(review.created_at)}</time>
              </div>
              <Rating value={review.rating} className="mt-1 !text-xs" count={undefined} />
              {showService && review.serviceTitle && <p className="mt-2 text-xs font-bold text-coral-600">{review.serviceTitle}</p>}
              <p className="mt-3 text-sm leading-6 text-slate-600">{review.text}</p>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}

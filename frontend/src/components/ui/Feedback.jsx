import { Inbox } from "lucide-react";

/** Friendly empty state with a single clear next action. */
export const EmptyState = ({ icon: Icon = Inbox, title, message, action }) => (
  <div className="empty-state">
    <span className="empty-state-icon">
      <Icon size={26} aria-hidden="true" />
    </span>
    <h3>{title}</h3>
    {message && <p>{message}</p>}
    {action}
  </div>
);

export const SkeletonBlock = ({ className = "" }) => (
  <div className={`skeleton ${className}`} aria-hidden="true" />
);

export const StatCardSkeleton = () => (
  <div className="stat-card stat-card-skeleton" aria-label="Loading">
    <SkeletonBlock className="sk-line sk-line-sm" />
    <SkeletonBlock className="sk-line sk-line-lg" />
  </div>
);

export const TableRowSkeletons = ({ rows = 5 }) => (
  <>
    {Array.from({ length: rows }).map((_, i) => (
      <tr key={i} aria-hidden="true">
        <td colSpan={6}>
          <SkeletonBlock className="sk-row" />
        </td>
      </tr>
    ))}
  </>
);

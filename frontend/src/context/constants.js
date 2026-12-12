export const STATUSES = [
  "Applied",
  "Assessment",
  "Interview",
  "Selected",
  "Rejected",
  "Withdrawn",
];

export const JOB_TYPES = [
  "Full-time",
  "Part-time",
  "Internship",
  "Contract",
  "Other",
];

/* Single source of truth for status colours (charts + badges + cards). */
export const STATUS_COLORS = {
  Applied: "#6366f1",
  Assessment: "#a855f7",
  Interview: "#f59e0b",
  Selected: "#22c55e",
  Rejected: "#ef4444",
  Withdrawn: "#94a3b8",
};

export const STATUS_ICON_KEYS = {
  Applied: "send",
  Assessment: "clipboard",
  Interview: "calendar",
  Selected: "trophy",
  Rejected: "x",
  Withdrawn: "undo",
};

export const TOKEN_KEY = "careertrack_token";
export const USER_KEY = "careertrack_user";
export const THEME_KEY = "careertrack_theme";

export const getInitials = (name) =>
  (name || "?")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "?";

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
};

export const errorMessage = (err, fallback) =>
  err?.response?.data?.message ||
  (err?.code === "ECONNABORTED"
    ? "Request timed out. Please check your connection and try again."
    : err?.message === "Network Error"
      ? "Cannot reach the server. Please check that the backend is running."
      : fallback);

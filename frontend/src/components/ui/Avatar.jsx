import { getInitials } from "../../context/constants";

const AVATAR_PALETTE = [
  "#6366f1", "#0ea5e9", "#f59e0b", "#22c55e", "#ec4899", "#14b8a6", "#f97316",
];

const colorFor = (seed = "") => {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length];
};

/** Initials avatar. `tone` forces a colour (e.g. status colour); otherwise
 *  a stable colour is derived from the name/company. */
const Avatar = ({ name, tone, size = "md" }) => (
  <span
    className={`avatar avatar-${size}`}
    style={{ "--avatar-bg": tone || colorFor(name || "") }}
    aria-hidden="true"
  >
    {getInitials(name)}
  </span>
);

export default Avatar;
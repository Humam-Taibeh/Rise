/**
 * The Rise mark: a line climbing one step per day towards the sun.
 * Same geometry as public/favicon.svg; here the tile follows the user's
 * accent color. Pass an empty `title` when the mark is decorative.
 */

import { useId } from 'react';

const BrandMark = ({ size = 40, className = '', title = 'Rise' }) => {
  const shadeId = useId();
  const a11y = title
    ? { role: 'img', 'aria-label': title }
    : { 'aria-hidden': true };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      className={className}
      {...a11y}
    >
      <defs>
        <linearGradient id={shadeId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.18" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="15" fill="rgb(var(--accent-main))" />
      <rect width="64" height="64" rx="15" fill={`url(#${shadeId})`} />
      <path
        d="M13 50H22V42H30V34H38V26"
        fill="none"
        stroke="#fff"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="18" r="6.5" fill="#fff" />
    </svg>
  );
};

export default BrandMark;

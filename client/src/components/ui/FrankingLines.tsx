import React from 'react';

interface FrankingLinesProps {
  className?: string;
  width?: number;
  height?: number;
}

export const FrankingLines: React.FC<FrankingLinesProps> = ({
  className = '',
  width = 56,
  height = 18,
}) => {
  return (
    <svg
      width={width}
      height={height}
      viewBox="0 0 56 18"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`text-turmeric/45 shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 3 C7 0.5 14 5.5 21 3 C28 0.5 35 5.5 42 3 C49 0.5 56 5.5 63 3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M0 7 C7 4.5 14 9.5 21 7 C28 4.5 35 9.5 42 7 C49 4.5 56 9.5 63 7"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M0 11 C7 8.5 14 13.5 21 11 C28 8.5 35 13.5 42 11 C49 8.5 56 13.5 63 11"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M0 15 C7 12.5 14 17.5 21 15 C28 12.5 35 17.5 42 15 C49 12.5 56 17.5 63 15"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
    </svg>
  );
};


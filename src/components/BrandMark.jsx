export default function BrandMark({ className = '' }) {
  return (
    <svg
      className={`brand-mark ${className}`}
      viewBox="0 0 80 96"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <ellipse
        cx="40"
        cy="48"
        rx="25"
        ry="33"
        stroke="currentColor"
        strokeWidth="0.7"
      />
      <path
        d="M40 3l3 6-3 6-3-6 3-6ZM40 81l3 6-3 6-3-6 3-6Z"
        stroke="currentColor"
        strokeWidth="0.7"
      />
      <text
        x="41"
        y="63"
        textAnchor="middle"
        fill="currentColor"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="49"
        fontWeight="400"
      >
        G
      </text>
    </svg>
  )
}

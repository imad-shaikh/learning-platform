export function StackMark() {
  return (
    <svg viewBox="0 0 36 32" aria-hidden="true">
      <g stroke="var(--stack-accent)" strokeWidth="1.7" fill="var(--stack-bg)">
        <path d="M2 23 18 15 34 23 18 31Z" />
        <path d="M2 16 18 8 34 16 18 24Z" />
        <path d="M2 9 18 1 34 9 18 17Z" />
      </g>
    </svg>
  )
}

export function StackIllustration() {
  return (
    <svg viewBox="0 0 400 330" role="img" aria-label="Four isometric layers, with the top layer lifted">
      <path d="M40 110V252M200 170V312M360 110V252" fill="none" stroke="#858c90" strokeWidth="1.3" strokeDasharray="4 7" />
      <g strokeLinejoin="round" strokeWidth="1.6">
        <path d="M32 248 200 183 368 248 200 313Z" fill="#3a3e43" stroke="#969b9e" />
        <path d="M32 248v12l168 65 168-65v-12L200 313Z" fill="#25282c" stroke="#969b9e" />
        <path d="M32 202 200 137 368 202 200 267Z" fill="#344c47" stroke="#8ad8cb" />
        <path d="M32 202v12l168 65 168-65v-12L200 267Z" fill="#253b36" stroke="#8ad8cb" />
        <path d="M32 156 200 91 368 156 200 221Z" fill="#414a5c" stroke="#a9b9df" />
        <path d="M32 156v12l168 65 168-65v-12L200 221Z" fill="#303849" stroke="#a9b9df" />
        <path d="M45 76 213 11 381 76 213 141Z" fill="#f5bd56" stroke="#ffe1a1" />
        <path d="M45 76v12l168 65 168-65V76L213 141Z" fill="#b4802d" stroke="#ffe1a1" />
        <g transform="translate(214 76) matrix(.88,.34,-.88,.34,0,0)" fill="none" stroke="#3d3020">
          <rect x="-66" y="-44" width="132" height="88" rx="3" strokeWidth="2" />
          <path d="M-36-15-10 11-36 37M4 37H42" strokeWidth="8" />
        </g>
      </g>
      <path d="M15 119V42m-8 9 8-9 8 9" fill="none" stroke="var(--stack-accent-text)" strokeWidth="2" />
      <text x="7" y="30" fill="var(--stack-accent-text)" fontSize="11" style={{ fontFamily: 'var(--stack-mono)' }}>POP</text>
    </svg>
  )
}

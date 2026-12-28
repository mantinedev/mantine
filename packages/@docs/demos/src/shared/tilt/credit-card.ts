export const creditCardSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 227" fill="white" font-family="Arial, sans-serif">
  <defs>
    <linearGradient id="surface" x2="1" y2="1">
      <stop stop-color="#164da4" />
      <stop offset=".55" stop-color="#082659" />
      <stop offset="1" stop-color="#061635" />
    </linearGradient>
    <linearGradient id="foil" x2="1" y2=".3">
      <stop stop-color="#339af0" stop-opacity=".1" />
      <stop offset=".42" stop-color="#339af0" />
      <stop offset=".68" stop-color="#8cf8ff" />
      <stop offset="1" stop-color="#498bff" />
    </linearGradient>
    <linearGradient id="gold" x2="1" y2=".6">
      <stop stop-color="#c59953" />
      <stop offset=".4" stop-color="#fff1b9" />
      <stop offset=".65" stop-color="#dfbb7e" />
      <stop offset="1" stop-color="#ffebac" />
    </linearGradient>
    <path id="wave" d="M-55 78 C154 240 193 -97 410 55" />
    <g id="lines">
      <use href="#wave" />
      <use href="#wave" transform="rotate(1 100 125)" />
      <use href="#wave" transform="rotate(2 100 125)" />
      <use href="#wave" transform="rotate(3 100 125)" />
    </g>
    <g id="ribbon">
      <use href="#lines" />
      <use href="#lines" transform="rotate(4 100 125)" />
      <use href="#lines" transform="rotate(8 100 125)" />
      <use href="#lines" transform="rotate(12 100 125)" />
    </g>
  </defs>

  <rect width="360" height="227" fill="url(#surface)" />
  <g fill="none" stroke="url(#foil)" stroke-width=".8">
    <use href="#ribbon" />
    <use href="#ribbon" transform="rotate(16 100 125)" />
  </g>

  <g transform="translate(38 36)">
    <circle r="15" />
    <g fill="none" stroke="#144494" stroke-width="2.4" stroke-linecap="round">
      <path d="M-2 -7 Q5 0 -2 7 M1 -4.8 H4 M1 4.8 H4" />
      <circle cx="-3.5" r=".8" fill="#144494" />
    </g>
  </g>

  <g transform="translate(25 76)" stroke="#86672e" stroke-width=".8">
    <rect width="43" height="33" rx="6" fill="url(#gold)" />
    <path fill="none" d="M0 11h12v11H0 M43 11H31v11h12 M12 11l4 -4V0 M31 11l-4 -4V0
      M12 22l4 4v7 M31 22l-4 4v7 M16 7h11 M16 26h11" />
    <path fill="none" stroke="white" stroke-width="2" stroke-linecap="round"
      d="M54 13q2 3.5 0 7 M58 10q4 6.5 0 13 M62 7q6 9.5 0 19 M66 4q8 12.5 0 25" />
  </g>

  <g font-family="Menlo, Consolas, monospace">
    <text x="24" y="157" font-size="22" letter-spacing="2.4">5282 6710 4938 4242</text>
    <g font-size="14" letter-spacing="1.4">
      <text x="25" y="201">ALEX MORGAN</text>
      <text x="197" y="201">09/30</text>
    </g>
  </g>
  <circle cx="298" cy="190" r="17" fill="#ff493c" />
  <circle cx="319" cy="190" r="17" fill="#ffb531" fill-opacity=".93" />
</svg>
`;

export const creditCard = `data:image/svg+xml,${encodeURIComponent(creditCardSvg)}`;

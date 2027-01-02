export const sleeveSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 300" fill="#fff2cb" font-family="Arial, sans-serif">
  <defs>
    <linearGradient id="sky" x2="0" y2="1">
      <stop stop-color="#101938" />
      <stop offset=".45" stop-color="#29326c" />
      <stop offset=".76" stop-color="#99507b" />
      <stop offset="1" stop-color="#ff8664" />
    </linearGradient>
    <linearGradient id="sun" x2="0" y2="1">
      <stop stop-color="#fff4ab" />
      <stop offset=".5" stop-color="#ffb43c" />
      <stop offset="1" stop-color="#ff443c" />
    </linearGradient>
    <linearGradient id="lake" x2="0" y2="1">
      <stop stop-color="#ef6676" />
      <stop offset=".4" stop-color="#6d457e" />
      <stop offset="1" stop-color="#242656" />
    </linearGradient>
    <filter id="paper">
      <feTurbulence type="fractalNoise" baseFrequency=".75" numOctaves="3" />
    </filter>
    <path id="a" d="M29 15v4C19 8 0 16 0 35s19 27 29 16v4h13V15z
      M14 35a7.5 9 0 1 0 15 0a7.5 9 0 1 0-15 0" />
    <g id="title" fill-rule="evenodd">
      <path d="M0 55V0h22c28 0 28 39 0 39h-7v16zM15 13v13h6c9 0 9-13 0-13z" />
      <use href="#a" x="43" />
      <path d="M88 55V15h13v6q3-8 12-7v14q-11-1-11 11v16z" />
      <use href="#a" x="113" />
      <path d="M158 0h14v55h-14zM175 0h14v55h-14z" />
      <use href="#a" x="192" />
      <path d="M235 15h16l6 10 6-10h16l-13 20 13 20h-16l-6-10-6 10h-16l13-20z" />
    </g>
    <path id="star" d="M0-6Q.5 0 5 0Q.5 0 0 6Q-.5 0-5 0Q-.5 0 0-6" />
    <path id="pine" d="M0-39l-4 15 2-1-5 12 3-1-6 14h20L4-14l3 1-5-12 2 1z" />
    <g id="trees">
      <use href="#pine" transform="translate(7 5) scale(1.6)" />
      <use href="#pine" x="20" y="4" />
      <use href="#pine" transform="translate(31 10) scale(1.35)" />
      <use href="#pine" x="42" y="16" />
      <use href="#pine" transform="translate(52 18) scale(.65)" />
    </g>
  </defs>

  <path fill="url(#sky)" d="M0 0h300v209H0z" />
  <text x="24" y="25" font-size="10" font-weight="bold" letter-spacing="3.5">NIGHT SIGNALS</text>
  <g transform="translate(224 21)" fill="none" stroke="#fff2cb">
    <circle r="4.5" /><circle cx="5" r="4.5" />
  </g>
  <text x="238" y="24" font-size="8" letter-spacing="1.2">STEREO</text>
  <g transform="translate(28 36) scale(.92) skewX(-10)">
    <use href="#title" y="12" fill="#eb3b55" />
    <use href="#title" y="6" fill="#ff9434" />
    <use href="#title" />
  </g>

  <use href="#star" x="53" y="122" />
  <use href="#star" x="231" y="115" />
  <use href="#star" transform="translate(92 138) scale(.6)" />
  <path stroke="#fff2cb" stroke-linecap="round" stroke-width="1.5"
    d="M30 109h.1M79 114h.1M111 105h.1M135 118h.1M177 108h.1M205 129h.1M264 107h.1M248 138h.1" />
  <circle cx="153" cy="175" r="54" fill="url(#sun)" />
  <path fill="#d75563" d="M66 159h63l-8 2zM249 167h-84l43 3zM120 181h100l-56 3z" />
  <path fill="#793d6a" d="M0 134l49 12 22 18 10-3 24 12 13 1 17 11 8-2 15 8 18-10 9 1 22-10
    11-9 14 1 37-24 31 2v70H0z" />
  <path fill="#453168" d="M0 126l17 2 11 11 10-2 15 13 8 2 23 20 20 9 31 16 27 4 34-15 10-1
    33-19 15-15 8 2 15-12 23-8v79H0z" />
  <path fill="#201f49" d="M0 150l28 11 11-3 35 26 12 1 19 11 32 11 46-3 26-11 11-1 17-12
    10-2 16-11 15-2 22-21v71H0z" />
  <path fill="url(#lake)" d="M0 207h300v93H0z" />
  <path fill="#ffad62" d="M99 207h108l-41 2 27 2-38 1 24 2-13 2 28 2-44 2 31 2-20 2 15 1
    -22 3 30 1-38 3 27 2-10 2 13 1-27 2 15 2-9 2 21 2-36 2 24 2-20 3 29 2-42 2 17-2-26-2
    20-3-14-2 7-3-18-2 23-1-13-2 10-2-28-2 43-3-32-2 9-2-17-2 34-3-23-1 10-2-31-2 41-2
    -25-1 10-2-32-2 45-2z" />
  <path fill="#ffcf76" d="M84 218h22l-10 1zM180 222h35l-24 1zM92 232h30l-9 1zM167 240h40l-27 1z
    M100 246h25l-13 1zM150 265h28l-16 2zM127 273h34l-22 1z" />
  <g fill="#171c40">
    <use href="#trees" transform="translate(0 207) scale(.85)" />
    <use href="#trees" transform="translate(300 204) scale(-.9 .9)" />
    <path d="M0 201l49 16 28 1 20 5 26 1H0zM300 196l-53 22-34 4-26 6h113z" />
  </g>
  <g fill="#0b1028">
    <use href="#trees" transform="translate(0 254) scale(1.45)" />
    <use href="#trees" transform="translate(300 249) scale(-1.4 1.5)" />
    <use href="#trees" transform="translate(225 265) scale(-.7 .8)" />
    <path d="M0 246l43 6 28 14 29 5 32 15 44-8 25-15 24-2 43-17 32-4v60H0z" />
  </g>
  <path fill="#fff" filter="url(#paper)" opacity=".22" d="M0 0h300v300H0z" />
  <path stroke="#fff2cb" stroke-opacity=".22" fill="none" d="M4 0v300M0 1h300" />
</svg>
`;

export const recordSvg = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="-150 -150 300 300" font-family="Arial, sans-serif">
  <defs>
    <radialGradient id="grooves" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="3" spreadMethod="repeat">
      <stop stop-color="#080810" stop-opacity=".6" />
      <stop offset=".6" stop-color="#080810" stop-opacity="0" />
      <stop offset="1" stop-color="#ffffff" stop-opacity=".13" />
    </radialGradient>
    <mask id="disc">
      <circle r="150" fill="white" />
      <circle r="4" />
    </mask>
    <path id="light" d="M0 0L-40-146H40L0 0-40 146H40z" />
  </defs>
  <g mask="url(#disc)">
    <circle r="150" fill="#17171c" />
    <g fill="#bcc3d6" opacity=".22" transform="rotate(28)">
      <use href="#light" />
      <use href="#light" transform="scale(.55 1)" />
      <use href="#light" transform="rotate(87) scale(1.5 1)" opacity=".45" />
    </g>
    <circle r="145" fill="url(#grooves)" />
    <g fill="none" stroke="#101015" stroke-width="2">
      <circle r="147" /><circle r="125" /><circle r="103" /><circle r="78" />
    </g>
    <circle r="62" fill="#15151a" stroke="#46464d" />
    <circle r="49" fill="#ffb949" />
    <path fill="#f05043" d="M-49 0h98a49 49 0 0 1-98 0" />
    <circle r="46" fill="none" stroke="#191622" stroke-width=".7" />
    <g text-anchor="middle" fill="#191622">
      <text y="-24" font-size="7" font-weight="bold" letter-spacing="1">NIGHT SIGNALS</text>
      <text y="-10" font-size="13" font-weight="bold" font-style="italic">Parallax</text>
      <text x="32" y="5" font-size="12" font-weight="bold">A</text>
      <text y="27" font-size="7" letter-spacing="1">33 RPM</text>
    </g>
  </g>
</svg>
`;

export const record = `data:image/svg+xml,${encodeURIComponent(recordSvg)}`;
export const sleeve = `data:image/svg+xml,${encodeURIComponent(sleeveSvg)}`;

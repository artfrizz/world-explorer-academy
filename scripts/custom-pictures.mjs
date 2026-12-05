// Hand-drawn SVG pictures for words that neither ARASAAC nor the standard
// emoji set depicts honestly. Rendered once into the same 224px WebP format.
import sharp from 'sharp'
import { writeFileSync } from 'node:fs'

const S = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="224" height="224" viewBox="0 0 224 224">${body}</svg>`
const outline = '#2c3e50'
const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const weekColors = ['#e2483d', '#f08c1a', '#f0b429', '#3f9c5a', '#3f8fd6', '#8b5cf6', '#c94b7d']
const weekdayPicture = (label, index) => ({
  label,
  svg: S(`
    <rect x="10" y="52" width="204" height="124" rx="20" fill="#f7fbff" stroke="${outline}" stroke-width="4"/>
    <text x="112" y="42" text-anchor="middle" font-family="Arial" font-size="25" font-weight="700" fill="${outline}">${label}</text>
    ${weekDays.map((day, i) => {
      const x = 18 + i * 28
      const active = i === index
      return `<rect x="${x}" y="88" width="24" height="62" rx="7" fill="${active ? weekColors[index] : '#e8eef7'}" stroke="${outline}" stroke-width="2"/><text x="${x + 12}" y="124" text-anchor="middle" font-size="10" font-family="Arial" fill="${active ? '#fff' : '#6b7a90'}">${day.slice(0, 3)}</text>`
    }).join('')}
    <circle cx="112" cy="166" r="6" fill="${weekColors[index]}"/>
  `),
})

const pictures = {
  ...Object.fromEntries(weekDays.map((day, i) => [`basic-${i < 5 ? 38 : 39}-${day.toLowerCase()}`, weekdayPicture(day, i)])),
  'kid-15-nail': {
    label: 'Nail',
    svg: S(`
      <ellipse cx="112" cy="204" rx="46" ry="9" fill="#7dcab2" opacity=".35"/>
      <path d="M96 34h32v18l-8 18v82l-8 42-8-42V70l-8-18Z" fill="#c6d1dc" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M96 34h32" stroke="${outline}" stroke-width="7" stroke-linecap="round"/>
      <path d="M104 54v100" stroke="#ffffff" stroke-width="5" stroke-linecap="round" opacity=".8"/>
      <path d="M112 176v18" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  'extra-1-porcupine': {
    label: 'Porcupine',
    svg: S(`
      <g stroke="#5d4026" stroke-width="9" stroke-linecap="round">
        <path d="M44 110 28 72"/><path d="M60 96 50 56"/><path d="M80 88 78 42"/>
        <path d="M102 84 108 38"/><path d="M124 86 136 44"/><path d="M144 94 164 58"/>
        <path d="M48 132 26 120"/><path d="M62 148 40 158"/>
      </g>
      <ellipse cx="102" cy="132" rx="62" ry="42" fill="#b98a5e" stroke="${outline}" stroke-width="4"/>
      <circle cx="164" cy="122" r="28" fill="#c99a6c" stroke="${outline}" stroke-width="4"/>
      <circle cx="158" cy="97" r="8" fill="#a9784d" stroke="${outline}" stroke-width="3"/>
      <circle cx="174" cy="114" r="4.5" fill="${outline}"/>
      <circle cx="190" cy="130" r="5.5" fill="${outline}"/>
      <path d="M158 142q10 8 21 2" fill="none" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <path d="M82 172v15m56-15v15" stroke="${outline}" stroke-width="9" stroke-linecap="round"/>
    `),
  },
  'extra-3-woodpecker': {
    label: 'Woodpecker',
    svg: S(`
      <rect x="140" y="12" width="52" height="200" rx="9" fill="#a9744f" stroke="${outline}" stroke-width="4"/>
      <path d="M152 40h28M152 84h28M152 128h28M152 172h28" stroke="#7d5335" stroke-width="3" stroke-linecap="round"/>
      <ellipse cx="102" cy="126" rx="31" ry="50" fill="#2f3b4a" stroke="${outline}" stroke-width="4"/>
      <path d="M80 106q22 10 44 0M80 126q22 10 44 0M80 146q22 10 44 0" fill="none" stroke="#eef3f9" stroke-width="6" stroke-linecap="round"/>
      <path d="M104 84q11 7 10 19-13-1-17-11Z" fill="#eef3f9"/>
      <path d="M86 168q8 9 19 7l-9-15Z" fill="#e2483d" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="104" cy="62" r="25" fill="#2f3b4a" stroke="${outline}" stroke-width="4"/>
      <path d="M81 52q7-24 25-24t24 23q-25-10-49 1Z" fill="#e2483d" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="113" cy="60" r="5" fill="#fff"/>
      <circle cx="114" cy="60" r="2.5" fill="${outline}"/>
      <path d="M126 64l44 5-44 11Z" fill="#f0b429" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M76 168l-20 34 36-6Z" fill="#2f3b4a" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M118 100l24-3m-24 34l24-3" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="92" cy="112" r="4" fill="#fff"/><circle cx="96" cy="138" r="4" fill="#fff"/>
    `),
  },
  'extra-4-goldfish': {
    label: 'Goldfish',
    svg: S(`
      <ellipse cx="102" cy="118" rx="58" ry="38" fill="#f6a623" stroke="${outline}" stroke-width="4"/>
      <path d="M158 118l46-32v64Z" fill="#f08c1a" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M98 82q10-30 36-20-4 20-19 26" fill="#f7b733" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M94 150q8 18 28 14" fill="#f7b733" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="62" cy="108" r="5.5" fill="${outline}"/>
      <circle cx="60" cy="106" r="1.8" fill="#fff"/>
      <path d="M40 128q9 7 18 3" fill="none" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <circle cx="38" cy="80" r="6" fill="none" stroke="#7fd3f7" stroke-width="3"/>
      <circle cx="22" cy="62" r="4" fill="none" stroke="#7fd3f7" stroke-width="3"/>
    `),
  },
  'extra-8-smoothie': {
    label: 'Smoothie',
    svg: S(`
      <path d="M126 62l24-42" stroke="${outline}" stroke-width="12" stroke-linecap="round"/>
      <path d="M126 62l24-42" stroke="#e2483d" stroke-width="6" stroke-linecap="round"/>
      <path d="M74 60h78l-9 116q-30 11-60 0Z" fill="#f2b3cb" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M74 60h78l-2 28H76Z" fill="#e078a4" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="82" cy="56" r="13" fill="#f6a623" stroke="${outline}" stroke-width="3"/>
      <path d="M86 42q4-9 13-9" fill="none" stroke="#3f9c5a" stroke-width="3" stroke-linecap="round"/>
      <circle cx="150" cy="54" r="10" fill="#c94b7d" stroke="${outline}" stroke-width="3"/>
      <path d="M92 84l-7 78" stroke="#ffffff" stroke-width="7" stroke-linecap="round" opacity=".7"/>
    `),
  },
  'extra-9-marshmallow': {
    label: 'Marshmallow',
    svg: S(`
      <path d="M164 206 96 74" stroke="#a9744f" stroke-width="9" stroke-linecap="round"/>
      <g stroke="${outline}" stroke-width="4">
        <rect x="56" y="98" width="48" height="78" rx="18" fill="#f7d9e4" transform="rotate(-14 80 137)"/>
        <rect x="86" y="56" width="54" height="112" rx="21" fill="#fdfdff"/>
        <rect x="132" y="92" width="50" height="80" rx="19" fill="#fbe7ef" transform="rotate(13 157 132)"/>
      </g>
      <path d="M104 74v76" stroke="#eef3fa" stroke-width="9" stroke-linecap="round"/>
      <path d="M150 108v58" stroke="#f3d6e1" stroke-width="8" stroke-linecap="round"/>
      <path d="M72 116v58" stroke="#f3d6e1" stroke-width="8" stroke-linecap="round"/>
    `),
  },
  'extra-12-uniform': {
    label: 'Uniform',
    svg: S(`
      <path d="M72 56l18-16h44l18 16 30 20-18 32-18-11v84H78v-84l-18 11-18-32Z" fill="#ffffff" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M90 40l22 24 22-24 14 10-36 32-36-32Z" fill="#eef3fb" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M112 66l11 13-11 44-11-44Z" fill="#d64545" stroke="${outline}" stroke-width="3"/>
      <circle cx="112" cy="138" r="3.5" fill="${outline}"/>
      <circle cx="112" cy="158" r="3.5" fill="${outline}"/>
      <path d="M130 112h24v20h-24Z" fill="none" stroke="#9fb3c8" stroke-width="3"/>
    `),
  },
  'extra-19-coloring-book': {
    label: 'Coloring book',
    svg: S(`
      <path d="M112 72q-32-18-78-10v104q46-8 78 10Z" fill="#ffffff" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M112 72q32-18 78-10v104q-46-8-78 10Z" fill="#f7fbff" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M112 72v104" stroke="${outline}" stroke-width="4"/>
      <g fill="none" stroke="${outline}" stroke-width="3">
        <circle cx="72" cy="112" r="9"/>
        <circle cx="72" cy="86" r="8"/>
        <circle cx="50" cy="102" r="8"/>
        <circle cx="94" cy="102" r="8"/>
        <path d="M72 121v34"/>
        <path d="M72 132q14-10 22 0" />
      </g>
      <g stroke="${outline}" stroke-width="3" stroke-linejoin="round">
        <rect x="150" y="122" width="15" height="48" rx="3" fill="#e2483d"/>
        <path d="M150 122l7.5-15 7.5 15Z" fill="#f4a3a3"/>
        <rect x="172" y="112" width="15" height="58" rx="3" fill="#3f8fd6"/>
        <path d="M172 112l7.5-15 7.5 15Z" fill="#a9cdf1"/>
      </g>
    `),
  },
  'discover-5-2-4': {
    label: 'Purple hat',
    svg: S(`
      <path d="M54 138q0-82 58-82t58 82Z" fill="#8b5cf6" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="46" y="130" width="132" height="30" rx="15" fill="#7c3aed" stroke="${outline}" stroke-width="4"/>
      <path d="M68 132q6-56 44-64" fill="none" stroke="#c4b5fd" stroke-width="7" stroke-linecap="round" opacity=".8"/>
      <circle cx="112" cy="44" r="12" fill="#a78bfa" stroke="${outline}" stroke-width="4"/>
    `),
  },
  'discover-1-5-3': {
    label: 'The dog is under the table',
    svg: S(`
      <rect x="26" y="44" width="172" height="18" rx="9" fill="#b5763f" stroke="${outline}" stroke-width="4"/>
      <rect x="42" y="62" width="15" height="140" rx="6" fill="#8a552e" stroke="${outline}" stroke-width="4"/>
      <rect x="167" y="62" width="15" height="140" rx="6" fill="#8a552e" stroke="${outline}" stroke-width="4"/>
      <path d="M112 92v22m-9-9 9 9 9-9" stroke="#3f8fd6" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <ellipse cx="110" cy="158" rx="46" ry="26" fill="#c99a6c" stroke="${outline}" stroke-width="4"/>
      <circle cx="152" cy="148" r="20" fill="#c99a6c" stroke="${outline}" stroke-width="4"/>
      <path d="M138 132q-4-16 8-18 8 8 4 20" fill="#a9784d" stroke="${outline}" stroke-width="3"/>
      <circle cx="158" cy="144" r="3.5" fill="${outline}"/>
      <circle cx="170" cy="152" r="4.5" fill="${outline}"/>
      <path d="M148 166q8 6 18 2" stroke="${outline}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M78 178v14m24-14v14m24-14v14" stroke="${outline}" stroke-width="8" stroke-linecap="round"/>
    `),
  },
  'extra-24-snow-globe': {
    label: 'Snow globe',
    svg: S(`
      <path d="M60 170h104l-10 28H70Z" fill="#b5763f" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="68" y="158" width="88" height="16" rx="7" fill="#8a552e" stroke="${outline}" stroke-width="4"/>
      <circle cx="112" cy="102" r="66" fill="#e3f6ff" stroke="${outline}" stroke-width="4"/>
      <path d="M52 134q26-16 60-10t60 12v16q-60 18-120 0Z" fill="#ffffff"/>
      <path d="M112 72l21 40h-42Z" fill="#3f9c5a" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M112 92l25 36H87Z" fill="#348a4c" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <rect x="107" y="126" width="10" height="16" fill="#8a552e"/>
      <g fill="#ffffff" stroke="#9fd7ee" stroke-width="2">
        <circle cx="76" cy="80" r="4"/><circle cx="146" cy="64" r="3.5"/><circle cx="158" cy="104" r="4"/>
        <circle cx="64" cy="120" r="3.5"/><circle cx="132" cy="134" r="3.5"/><circle cx="100" cy="56" r="3"/>
      </g>
      <path d="M72 62q-16 22-14 46" fill="none" stroke="#ffffff" stroke-width="8" stroke-linecap="round" opacity=".8"/>
      <path d="M52 170h120" stroke="#ffffff" stroke-width="3" opacity=".4"/>
    `),
  },
  'kid-1-shoulders': {
    label: 'Shoulders',
    svg: S(`
      <ellipse cx="112" cy="204" rx="62" ry="10" fill="#7dcab2" opacity=".35"/>
      <circle cx="112" cy="54" r="25" fill="#f4c7a1" stroke="${outline}" stroke-width="4"/>
      <path d="M100 78h24v18h-24Z" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <path d="M66 106q10-20 30-20h32q20 0 30 20l-12 18-18-10v68H96v-68l-18 10Z" fill="#5aa9e6" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M66 106 40 150l14 11 28-38M158 106l26 44-14 11-28-38" fill="#f4c7a1" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="40" cy="158" r="10" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <circle cx="184" cy="158" r="10" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <path d="M78 100q34-12 68 0" fill="none" stroke="${outline}" stroke-width="4"/>
      <g stroke="#e2483d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M56 76 72 92M56 76l-3 21M56 76l21-3"/>
        <path d="M168 76 152 92M168 76l3 21M168 76l-21-3"/>
      </g>
    `),
  },
  'kid-13-turnip': {
    label: 'Turnip',
    svg: S(`
      <ellipse cx="112" cy="202" rx="58" ry="10" fill="#7dcab2" opacity=".35"/>
      <path d="M112 92V40M112 64 86 34M112 64l26-30M100 78 72 58M124 78l28-20" fill="none" stroke="#3f9c5a" stroke-width="7" stroke-linecap="round"/>
      <path d="M86 34q-20-8-28 10 18 12 28-10ZM138 34q20-8 28 10-18 12-28-10ZM72 58q-18 0-18 18 18 4 18-18ZM152 58q18 0 18 18-18 4-18-18Z" fill="#59b96b" stroke="#2f7f45" stroke-width="3" stroke-linejoin="round"/>
      <path d="M112 88c-34 0-50 28-50 50 0 34 24 58 50 58s50-24 50-58c0-22-16-50-50-50Z" fill="#f7edf9" stroke="${outline}" stroke-width="4"/>
      <path d="M66 126q10-28 46-28t46 28q-12-12-46-12t-46 12Z" fill="#a86bc7" stroke="${outline}" stroke-width="3"/>
      <path d="M112 178v20M96 188q16 8 32 0" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
    `),
  },
  'kid-21-pull': {
    label: 'Pull',
    svg: S(`
      <ellipse cx="112" cy="202" rx="70" ry="10" fill="#7dcab2" opacity=".35"/>
      <circle cx="70" cy="58" r="20" fill="#f4c7a1" stroke="${outline}" stroke-width="4"/>
      <path d="M70 80v62m0-40-22 26m22-26 22 22m-22 18-18 40m18-40 20 40" fill="none" stroke="${outline}" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M92 104q30-8 48 4" fill="none" stroke="${outline}" stroke-width="6" stroke-linecap="round"/>
      <path d="M140 108h34" stroke="#c99a6c" stroke-width="6" stroke-linecap="round"/>
      <rect x="168" y="86" width="40" height="44" rx="6" fill="#f0b429" stroke="${outline}" stroke-width="4"/>
      <path d="M176 86v-10h24v10" fill="none" stroke="${outline}" stroke-width="4"/>
      <g stroke="#e2483d" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M48 42h-30M18 42l10-8M18 42l10 8"/>
      </g>
      <path d="M58 170q-12 14-24 14M82 170q12 14 24 14" fill="none" stroke="#b0b7c3" stroke-width="3" stroke-linecap="round"/>
    `),
  },
  'kid-27-pine-cone': {
    label: 'Pine cone',
    svg: S(`
      <path d="M22 186q44-26 84-18t70-6" fill="none" stroke="#8a552e" stroke-width="9" stroke-linecap="round"/>
      <path d="M142 150q22-8 34-22" fill="none" stroke="#3f9c5a" stroke-width="4" stroke-linecap="round"/>
      <ellipse cx="112" cy="116" rx="38" ry="54" fill="#a9744f" stroke="${outline}" stroke-width="4"/>
      <g fill="none" stroke="#6b4328" stroke-width="3" stroke-linecap="round">
        <path d="M82 84q30-14 60 0M76 104q36-14 72 0M76 124q36-14 72 0M80 144q32-12 64 0M90 164q22-10 44 0"/>
        <path d="M112 66v96M94 74q-8 42 18 84M130 74q8 42-18 84"/>
      </g>
      <path d="M112 62q-8-14-2-24" fill="none" stroke="#6b4328" stroke-width="4" stroke-linecap="round"/>
      <path d="M92 168q20 10 40 0" fill="none" stroke="${outline}" stroke-width="3"/>
    `),
  },
  'kid-10-toast': {
    label: 'Toast',
    svg: S(`
      <ellipse cx="112" cy="206" rx="62" ry="9" fill="#7dcab2" opacity=".35"/>
      <path d="M48 96q0-46 64-46t64 46v66q0 20-20 20H68q-20 0-20-20Z" fill="#d99a4e" stroke="${outline}" stroke-width="4"/>
      <path d="M62 100q0-34 50-34t50 34v60q0 10-10 10H72q-10 0-10-10Z" fill="#f7e3b8" stroke="#c98a3f" stroke-width="3"/>
      <g stroke="#c98a3f" stroke-width="6" stroke-linecap="round" opacity=".55">
        <path d="M76 122 132 178M96 112l60 60M62 148l48 48"/>
      </g>
      <rect x="86" y="92" width="46" height="30" rx="7" fill="#f6d55c" stroke="#c9a227" stroke-width="3"/>
      <path d="M96 100q12-6 26 0" stroke="#fff2b8" stroke-width="3" fill="none" stroke-linecap="round"/>
    `),
  },
  'kid-11-cutlet': {
    label: 'Cutlet',
    svg: S(`
      <ellipse cx="112" cy="196" rx="80" ry="14" fill="#7dcab2" opacity=".3"/>
      <ellipse cx="112" cy="158" rx="78" ry="26" fill="#eef3f9" stroke="${outline}" stroke-width="4"/>
      <ellipse cx="112" cy="146" rx="78" ry="24" fill="#ffffff" stroke="${outline}" stroke-width="4"/>
      <ellipse cx="112" cy="132" rx="62" ry="36" fill="#c98a3f" stroke="${outline}" stroke-width="4"/>
      <ellipse cx="112" cy="126" rx="52" ry="27" fill="#e0a85a"/>
      <g fill="#a9744f">
        <circle cx="86" cy="120" r="3"/><circle cx="102" cy="112" r="3"/><circle cx="124" cy="114" r="3"/>
        <circle cx="140" cy="126" r="3"/><circle cx="116" cy="136" r="3"/><circle cx="92" cy="136" r="3"/>
      </g>
      <path d="M150 96q18-14 30-2" fill="none" stroke="#3f9c5a" stroke-width="5" stroke-linecap="round"/>
      <circle cx="182" cy="92" r="8" fill="#59b96b" stroke="${outline}" stroke-width="2"/>
    `),
  },
  'kid-11-sauce': {
    label: 'Sauce',
    svg: S(`
      <ellipse cx="112" cy="200" rx="70" ry="11" fill="#7dcab2" opacity=".3"/>
      <path d="M42 106h140l-16 66q-4 16-20 16H78q-16 0-20-16Z" fill="#eef3f9" stroke="${outline}" stroke-width="4"/>
      <ellipse cx="112" cy="106" rx="70" ry="18" fill="#8a552e" stroke="${outline}" stroke-width="4"/>
      <ellipse cx="112" cy="102" rx="58" ry="12" fill="#a9744f"/>
      <path d="M138 50v42" stroke="${outline}" stroke-width="7" stroke-linecap="round"/>
      <ellipse cx="138" cy="98" rx="16" ry="11" fill="#c6d1dc" stroke="${outline}" stroke-width="3"/>
      <path d="M78 130q34-10 68 0" fill="none" stroke="#f7e3b8" stroke-width="3" opacity=".6"/>
    `),
  },
  'kid-35-ticket': {
    label: 'Ticket',
    svg: S(`
      <ellipse cx="112" cy="196" rx="72" ry="10" fill="#7dcab2" opacity=".3"/>
      <g transform="rotate(-7 112 112)">
        <path d="M30 78h164v30a14 14 0 0 0 0 28v30H30v-30a14 14 0 0 0 0-28Z" fill="#f7d154" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M146 80v84" stroke="${outline}" stroke-width="3" stroke-dasharray="7 6"/>
        <path d="M60 112l10 20 22 3-16 16 4 22-20-11-20 11 4-22-16-16 22-3Z" fill="#e2483d" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
        <g stroke="${outline}" stroke-width="3"><path d="M158 92v56M166 92v56M174 92v56M182 92v56"/></g>
      </g>
    `),
  },
  'kid-50-aunt': {
    label: 'Aunt',
    svg: S(`
      <ellipse cx="112" cy="208" rx="56" ry="9" fill="#7dcab2" opacity=".3"/>
      <path d="M82 64q0-36 30-36t30 36v54q-10-2-14-22-6 10-16 10t-16-10q-4 20-14 22Z" fill="#8a552e" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="112" cy="66" r="30" fill="#f4c7a1" stroke="${outline}" stroke-width="4"/>
      <path d="M84 56q10-18 28-18t28 18q-14-8-28-8t-28 8Z" fill="#8a552e"/>
      <circle cx="102" cy="66" r="4" fill="${outline}"/><circle cx="122" cy="66" r="4" fill="${outline}"/>
      <path d="M104 80q8 7 16 0" fill="none" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <rect x="104" y="88" width="16" height="20" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <path d="M86 104q26-12 52 0l10 48-14 54H90l-14-54Z" fill="#e26d9b" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M94 128q18 9 36 0" fill="none" stroke="#c94b7d" stroke-width="4"/>
      <circle cx="146" cy="52" r="9" fill="#f6d55c" stroke="${outline}" stroke-width="2"/>
      <g fill="#e2483d"><circle cx="146" cy="46" r="3"/><circle cx="152" cy="52" r="3"/><circle cx="146" cy="58" r="3"/><circle cx="140" cy="52" r="3"/></g>
      <circle cx="146" cy="52" r="2.5" fill="#f0b429"/>
    `),
  },
  'kid-50-uncle': {
    label: 'Uncle',
    svg: S(`
      <ellipse cx="112" cy="208" rx="56" ry="9" fill="#7dcab2" opacity=".3"/>
      <circle cx="112" cy="66" r="31" fill="#f4c7a1" stroke="${outline}" stroke-width="4"/>
      <path d="M81 60q2-32 31-32t31 32q-14-12-31-12T81 60Z" fill="#5d4026" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="101" cy="64" r="4" fill="${outline}"/><circle cx="123" cy="64" r="4" fill="${outline}"/>
      <path d="M96 78q16-6 32 0" fill="none" stroke="#5d4026" stroke-width="6" stroke-linecap="round"/>
      <path d="M103 86q9 5 18 0" fill="none" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <rect x="104" y="90" width="16" height="18" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <path d="M84 104q28-12 56 0l6 102H78Z" fill="#3f8fd6" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M96 108l16 14 16-14" fill="none" stroke="#eef3f9" stroke-width="4" stroke-linejoin="round"/>
      <path d="M112 122v84" stroke="#2f6fae" stroke-width="3"/>
    `),
  },
  'kid-50-cousin': {
    label: 'Cousin',
    svg: S(`
      <ellipse cx="112" cy="208" rx="50" ry="9" fill="#7dcab2" opacity=".3"/>
      <circle cx="104" cy="66" r="26" fill="#f4c7a1" stroke="${outline}" stroke-width="4"/>
      <path d="M78 62q2-28 26-28t26 28q-12-10-26-10T78 62Z" fill="#c97b3f" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="95" cy="64" r="3.6" fill="${outline}"/><circle cx="113" cy="64" r="3.6" fill="${outline}"/>
      <path d="M98 76q6 5 12 0" fill="none" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <rect x="98" y="86" width="12" height="16" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <path d="M82 100q22-10 44 0l4 106H78Z" fill="#3fb7a0" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="158" cy="156" r="26" fill="#f6d55c" stroke="${outline}" stroke-width="4"/>
      <path d="M132 156h52M158 130v52" stroke="#e2483d" stroke-width="4"/>
      <path d="M126 142q-10-8-16-6" fill="none" stroke="${outline}" stroke-width="5" stroke-linecap="round"/>
    `),
  },
  'kid-23-proud': {
    label: 'Proud',
    svg: S(`
      <ellipse cx="112" cy="208" rx="54" ry="9" fill="#7dcab2" opacity=".3"/>
      <path d="M112 18l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2Z" fill="#f6d55c" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
      <circle cx="112" cy="78" r="24" fill="#f4c7a1" stroke="${outline}" stroke-width="4"/>
      <path d="M90 72q4-22 22-22t22 22q-10-8-22-8t-22 8Z" fill="#5d4026"/>
      <circle cx="103" cy="78" r="3.4" fill="${outline}"/><circle cx="121" cy="78" r="3.4" fill="${outline}"/>
      <path d="M102 90q10 8 20 0" fill="none" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <path d="M88 104q24-10 48 0l10 54H78Z" fill="#e2483d" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <path d="M92 114 72 132l14 14M132 114l20 18-14 14" fill="none" stroke="#f4c7a1" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M92 158h40v50H92Z" fill="#3f8fd6" stroke="${outline}" stroke-width="4"/>
      <path d="M92 208v-46m40 46v-46" stroke="${outline}" stroke-width="4"/>
    `),
  },
  'kid-25-quiet': {
    label: 'Quiet',
    svg: S(`
      <ellipse cx="112" cy="206" rx="52" ry="9" fill="#7dcab2" opacity=".3"/>
      <circle cx="112" cy="100" r="60" fill="#fdf6e3" stroke="${outline}" stroke-width="4"/>
      <circle cx="88" cy="88" r="5" fill="${outline}"/><circle cx="136" cy="88" r="5" fill="${outline}"/>
      <path d="M92 128q20 10 40 0" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/>
      <path d="M104 112v14" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <path d="M108 138q-14-2-22 10t-6 30" fill="#f4c7a1" stroke="${outline}" stroke-width="4" stroke-linejoin="round"/>
      <rect x="102" y="104" width="12" height="44" rx="6" fill="#f4c7a1" stroke="${outline}" stroke-width="3"/>
      <path d="M108 104v-12" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
      <path d="M158 70q14 16 0 30" fill="none" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round"/>
      <path d="M172 58q24 28 0 54" fill="none" stroke="#8b5cf6" stroke-width="4" stroke-linecap="round" opacity=".6"/>
    `),
  },
}

const manifest = { __slugs: Object.keys(pictures) }
for (const [slug, item] of Object.entries(pictures)) {
  manifest[slug] = item.label
  await sharp(Buffer.from(item.svg))
    .resize(224, 224, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
    .webp({ quality: 88, alphaQuality: 95, effort: 4 })
    .toFile(`src/pictograms/${slug}.webp`)
}
writeFileSync('scripts/custom-pictures.json', JSON.stringify(manifest, null, 1) + '\n')
console.log('custom pictures', Object.keys(pictures).length)

/**
 * Membuat ilustrasi editorial SVG untuk NN Today.
 * Jalankan: node scripts/make-art.mjs
 */
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = resolve(root, "assets", "img");

const palettes = {
  dunia: ["#0b1f33", "#1d4e6b", "#e8b04b"],
  teknologi: ["#141a4a", "#3b4fd8", "#9ae6c3"],
  bisnis: ["#043a2c", "#0f766e", "#fbbf24"],
  nasional: ["#4c0f0f", "#c62828", "#f97316"],
  olahraga: ["#4a2008", "#b45309", "#fde68a"],
  hiburan: ["#2e1065", "#7c3aed", "#f472b6"],
  gaya: ["#4a0f27", "#be185d", "#fda4af"],
};

const labels = {
  dunia: "Ilustrasi dunia",
  teknologi: "Ilustrasi teknologi",
  bisnis: "Ilustrasi bisnis",
  nasional: "Ilustrasi nasional",
  olahraga: "Ilustrasi olahraga",
  hiburan: "Ilustrasi hiburan",
  gaya: "Ilustrasi gaya hidup",
};

function motif(name) {
  switch (name) {
    case "dunia":
      return `
        <g stroke="rgba(255,255,255,.55)" fill="none" stroke-width="2">
          <circle cx="1120" cy="430" r="270"/>
          <ellipse cx="1120" cy="430" rx="270" ry="110"/>
          <ellipse cx="1120" cy="430" rx="150" ry="270"/>
          <ellipse cx="1120" cy="430" rx="55" ry="270"/>
          <path d="M850 430h540M880 330h480M880 530h480"/>
        </g>
        <g fill="rgba(232,176,75,.9)">
          <circle cx="1010" cy="350" r="6"/><circle cx="1240" cy="390" r="5"/>
          <circle cx="1160" cy="520" r="6"/><circle cx="980" cy="500" r="4"/>
        </g>
        <path d="M220 640c180-120 340 40 520-80s300-60 460 20" stroke="rgba(255,255,255,.35)" fill="none" stroke-width="2"/>`;
    case "teknologi":
      return `
        <g stroke="rgba(255,255,255,.38)" fill="none" stroke-width="1.6">
          <path d="M940 260v120M940 380l-120 90M940 380l130 80M820 470v120M1070 460v130M940 380v180"/>
          <path d="M700 640h520M760 700h380"/>
        </g>
        <g fill="rgba(154,230,195,.95)">
          <circle cx="940" cy="260" r="9"/><circle cx="820" cy="470" r="8"/>
          <circle cx="1070" cy="460" r="8"/><circle cx="820" cy="590" r="7"/>
          <circle cx="1070" cy="590" r="7"/><circle cx="940" cy="560" r="10"/>
        </g>
        <rect x="1010" y="620" width="260" height="150" rx="20" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="2"/>
        <rect x="1050" y="660" width="60" height="70" rx="10" fill="rgba(154,230,195,.35)"/>
        <rect x="1130" y="660" width="100" height="20" rx="10" fill="rgba(255,255,255,.35)"/>
        <rect x="1130" y="695" width="70" height="12" rx="6" fill="rgba(255,255,255,.22)"/>
        <circle cx="520" cy="330" r="140" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/>`;
    case "bisnis":
      return `
        <g fill="rgba(255,255,255,.16)">
          <rect x="760" y="560" width="90" height="190" rx="14"/>
          <rect x="880" y="480" width="90" height="270" rx="14"/>
          <rect x="1000" y="400" width="90" height="350" rx="14"/>
          <rect x="1120" y="310" width="90" height="440" rx="14"/>
          <rect x="1240" y="230" width="90" height="520" rx="14"/>
        </g>
        <g fill="rgba(251,191,36,.9)">
          <rect x="760" y="680" width="90" height="70" rx="14"/>
          <rect x="880" y="620" width="90" height="130" rx="14"/>
          <rect x="1000" y="540" width="90" height="210" rx="14"/>
          <rect x="1120" y="450" width="90" height="300" rx="14"/>
          <rect x="1240" y="360" width="90" height="390" rx="14"/>
        </g>
        <path d="M760 600 900 510l140-70 140-80 150-60" stroke="rgba(255,255,255,.85)" fill="none" stroke-width="4" stroke-linecap="round"/>
        <path d="m1450 280 90 18-44 80" fill="rgba(255,255,255,.85)"/>
        <circle cx="430" cy="330" r="170" fill="none" stroke="rgba(255,255,255,.2)" stroke-width="2"/>`;
    case "nasional":
      return `
        <g fill="rgba(255,255,255,.14)">
          <rect x="720" y="470" width="110" height="280" rx="6"/>
          <rect x="850" y="380" width="130" height="370" rx="6"/>
          <rect x="1000" y="520" width="100" height="230" rx="6"/>
          <rect x="1120" y="330" width="150" height="420" rx="6"/>
          <rect x="1290" y="450" width="110" height="300" rx="6"/>
        </g>
        <g fill="rgba(249,115,22,.85)">
          <rect x="880" y="420" width="22" height="22" rx="3"/><rect x="920" y="420" width="22" height="22" rx="3"/>
          <rect x="880" y="470" width="22" height="22" rx="3"/><rect x="920" y="470" width="22" height="22" rx="3"/>
          <rect x="1150" y="380" width="22" height="22" rx="3"/><rect x="1195" y="380" width="22" height="22" rx="3"/>
          <rect x="1150" y="430" width="22" height="22" rx="3"/><rect x="1195" y="430" width="22" height="22" rx="3"/>
        </g>
        <path d="M680 750h760" stroke="rgba(255,255,255,.5)" stroke-width="3"/>
        <path d="M680 750c120-150 220-150 340 0M1020 750c120-150 220-150 340 0" stroke="rgba(255,255,255,.3)" fill="none" stroke-width="2"/>
        <circle cx="430" cy="330" r="160" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/>`;
    case "olahraga":
      return `
        <g fill="none" stroke-width="26" stroke-linecap="round">
          <path d="M700 760c120-260 420-360 700-240" stroke="rgba(255,255,255,.16)"/>
          <path d="M760 780c110-200 370-280 620-190" stroke="rgba(255,255,255,.26)"/>
          <path d="M820 800c100-150 320-210 540-140" stroke="rgba(253,230,138,.55)"/>
        </g>
        <g stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none">
          <path d="M840 300h520M840 360h520M840 420h520M840 480h520"/>
        </g>
        <circle cx="1180" cy="300" r="64" fill="rgba(253,230,138,.85)"/>
        <path d="M700 250c140 60 140 200 0 260" stroke="rgba(255,255,255,.25)" fill="none" stroke-width="2"/>`;
    case "hiburan":
      return `
        <g fill="rgba(255,255,255,.2)">
          <rect x="760" y="480" width="42" height="240" rx="21"/>
          <rect x="825" y="380" width="42" height="340" rx="21"/>
          <rect x="890" y="300" width="42" height="420" rx="21"/>
          <rect x="955" y="430" width="42" height="290" rx="21"/>
          <rect x="1020" y="350" width="42" height="370" rx="21"/>
          <rect x="1085" y="500" width="42" height="220" rx="21"/>
          <rect x="1150" y="400" width="42" height="320" rx="21"/>
          <rect x="1215" y="330" width="42" height="390" rx="21"/>
          <rect x="1280" y="470" width="42" height="250" rx="21"/>
        </g>
        <g fill="rgba(244,114,182,.9)">
          <rect x="825" y="560" width="42" height="160" rx="21"/>
          <rect x="1020" y="520" width="42" height="200" rx="21"/>
          <rect x="1215" y="500" width="42" height="220" rx="21"/>
        </g>
        <circle cx="430" cy="390" r="180" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="2"/>
        <circle cx="430" cy="390" r="70" fill="rgba(255,255,255,.1)"/>`;
    case "gaya":
      return `
        <g fill="none" stroke="rgba(255,255,255,.35)" stroke-width="2">
          <ellipse cx="1050" cy="400" rx="300" ry="220" transform="rotate(-18 1050 400)"/>
          <ellipse cx="1050" cy="400" rx="220" ry="300" transform="rotate(24 1050 400)"/>
          <ellipse cx="1050" cy="400" rx="150" ry="150"/>
        </g>
        <g fill="rgba(253,164,175,.55)">
          <ellipse cx="960" cy="330" rx="120" ry="90" transform="rotate(-12 960 330)"/>
          <ellipse cx="1160" cy="470" rx="140" ry="100" transform="rotate(18 1160 470)"/>
        </g>
        <g fill="rgba(255,255,255,.7)">
          <circle cx="1020" cy="390" r="8"/><circle cx="1110" cy="430" r="6"/><circle cx="990" cy="470" r="5"/>
        </g>
        <path d="M690 680c180-80 260 60 430-20s260-120 400-30" stroke="rgba(255,255,255,.4)" fill="none" stroke-width="2"/>`;
    default:
      return "";
  }
}

function svg(name) {
  const [c1, c2, accent] = palettes[name];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" width="1600" height="900" role="img" aria-label="${labels[name]}">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${c1}"/>
      <stop offset="0.55" stop-color="${c2}"/>
      <stop offset="1" stop-color="${accent}"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.2" cy="0.1" r="0.9">
      <stop offset="0" stop-color="rgba(255,255,255,.35)"/>
      <stop offset="1" stop-color="rgba(255,255,255,0)"/>
    </radialGradient>
    <pattern id="grid" width="72" height="72" patternUnits="userSpaceOnUse">
      <path d="M72 0H0V72" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="1"/>
    </pattern>
    <filter id="grain">
      <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" stitchTiles="stitch"/>
      <feColorMatrix type="saturate" values="0"/>
      <feComponentTransfer><feFuncA type="linear" slope="0.16"/></feComponentTransfer>
    </filter>
  </defs>
  <rect width="1600" height="900" fill="url(#bg)"/>
  <rect width="1600" height="900" fill="url(#glow)"/>
  <rect width="1600" height="900" fill="url(#grid)"/>
  <circle cx="240" cy="760" r="320" fill="rgba(0,0,0,.18)"/>
  ${motif(name)}
  <rect width="1600" height="900" filter="url(#grain)" opacity="0.6"/>
</svg>
`;
}

await mkdir(outDir, { recursive: true });
const written = [];
for (const name of Object.keys(palettes)) {
  const file = resolve(outDir, `${name}.svg`);
  await writeFile(file, svg(name), "utf8");
  written.push(`${name}.svg`);
}
console.log(`Dibuat: ${written.join(", ")} di ${outDir}`);

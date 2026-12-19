// A pen sketch of a personal computer. Coordinates use a 240 x 200 canvas.
export function sketch(x, y, size, pen) {
  return `<g transform="translate(${x} ${y}) scale(${size / 240}) rotate(-4 120 100)" fill="none" stroke="${pen}" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2">
  <g opacity=".34" stroke-width="1.5">
    <path d="M15 160Q121 144 219 158M13 164Q70 156 128 157M75 111L179 103M41 142l11-6m-5 9 15-10m-4 11 12-9m-5 11 14-11m-6 10 11-8m-2 10 8-7M133 149l40-16m-31 17 36-13M19 187q94 1 158 6m-98-2 84 4"/>
  </g>
  <path d="M58 23Q94 22 152 27Q158 27 157 36L153 110Q153 117 146 117L52 109Q46 108 47 100L51 31Q51 24 58 23ZM53 26Q63 16 88 12L178 18Q185 18 184 27L181 101L153 116M156 30L181 20M166 43l10-4m-11 11 11-5m-11 12 11-6m-12 13 11-5"/>
  <path d="M64 35Q101 33 139 38Q146 40 145 51L142 87Q141 95 132 94L66 89Q57 88 58 79L60 46Q60 39 64 35ZM66 39Q95 37 134 41M63 50l-2 29q0 6 7 7l64 5M76 54l10 9-11 8m16 1 15 1M122 104l16 1m4-1 1 1M75 113l-2 10 56 5 3-11"/>
  <path d="M72 116L37 124Q31 124 31 130L31 145Q31 149 36 149L153 158L185 145L186 123L158 119M35 125L154 135L184 123M155 136L154 155M110 144l33 2M41 136l6 1M54 138l1 0"/>
  <path d="M35 156L136 165L155 187L10 174L35 156ZM11 174l4 6 139 11 1-4M32 162l103 9M27 167l112 10M41 160l-7 10m21-9-5 11m16-10-3 7m15-6-1 8m12-7 1 7m11-6 4 9m8-8 5 10m5-9 7 12M183 165Q214 142 217 162Q217 168 204 171M178 163q-13 1-11 12 3 11 23 8 15-3 7-12-7-8-19-8Zm-4 5 16 2m-8-6-1 5"/>
  <g stroke-width="1.45" opacity=".75">
    <path d="M37 51Q26 49 20 41m15 26-19 1m18-35-5-10M211 39q-1 13-11 15 10 2 10 14 4-13 13-14-11-2-12-15ZM195 83h12m-6-7v14M59 22L148 25M49 35l-4 65M157 34l-2 66M37 151l96 8M30 178l118 11"/>
  </g>
</g>`;
}

const icons = {
  code: 'm7 6-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
  server: 'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2m-2 11h2',
  workflow: 'M3 2h7v7H3zM14 15h7v7h-7zM6.5 9v6q0 3.5 3.5 3.5h4M15 6h7m-3.5-3.5v7',
  globe: 'M22 12A10 10 0 1 1 2 12a10 10 0 1 1 20 0ZM2 12h20M12 2Q4 12 12 22Q20 12 12 2Z',
  linkedin: 'M3 3h18v18H3zM7 10v7m0-10v.3M11 17v-7m0 3q1-3 3-3 3 0 3 3v4',
  mail: 'M2 4.5h20v15H2zM2.5 5l9.5 8 9.5-8',
  arrow: 'M6 18 18 6M7 6h11v11'
};
export function icon(key, x, y, size, color) {
  if (!Object.hasOwn(icons,key)) throw new Error('Unknown icon ' + key);
  return `<path transform="translate(${x} ${y}) scale(${size/24})" d="${icons[key]}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/>`;
}

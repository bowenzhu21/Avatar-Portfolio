import type { ReactNode } from "react";

export type ProjectGlyphKind =
  | "gate" | "flight" | "ledger" | "network" | "layout" | "feedback"
  | "voice" | "elbow" | "match" | "gesture" | "sound" | "trajectory" | "particles";

const drawings: Record<ProjectGlyphKind, readonly [ReactNode, ReactNode, ReactNode]> = {
  gate: [
    <>
      <circle cx="44" cy="43" r="11" />
      <path d="m35 112 11-19 11 19Z" />
      <rect x="75" y="69" width="21" height="21" rx="3" />
      <path d="M60 43h16l34 37-34 26H63M102 80h20m-6-5 6 5-6 5" />
    </>,
    <>
      <rect x="137" y="27" width="48" height="106" rx="23" />
      <path d="M149 39v82m24-82v82M144 62h34M144 98h34" />
      <circle cx="161" cy="80" r="8" />
      <path d="m157 80 3 3 5-6" />
    </>,
    <>
      <path d="M197 80h37m-6-5 6 5-6 5" />
      <circle cx="260" cy="80" r="23" />
      <path d="m250 80 7 7 14-15M241 39l4-4m29 4-4-4M260 25v6" />
    </>,
  ],
  flight: [
    <>
      <path d="M32 116 72 89l42 11 47-51 43 18 74-34" />
      <circle cx="32" cy="116" r="4" /><circle cx="114" cy="100" r="4" /><circle cx="278" cy="33" r="4" />
      <path d="M32 35v64M32 35h64M278 74v42h-63" strokeDasharray="3 6" />
    </>,
    <>
      <path d="m159 41 17 18-16-4-8 12 7-26Z" fill="currentColor" fillOpacity=".12" />
      <circle cx="162" cy="52" r="27" strokeDasharray="3 5" />
      <path d="M181 81h34l11 15M209 76l6 5-6 5" />
      <path d="m235 86 9 10-9 10-9-10Z" /><path d="M235 91v5m0 5v.1" />
    </>,
    <>
      <path d="M32 138h246M65 133v10M111 133v10M160 129v18M207 133v10M254 133v10" />
      <circle cx="160" cy="138" r="4" fill="currentColor" />
      <path d="M235 113v12h-28" strokeDasharray="2 4" />
    </>,
  ],
  ledger: [
    <>
      <path d="M29 39h44v80l-7-4-8 4-7-4-7 4-7-4-8 4V39Z" />
      <path d="M39 54h24M39 67h15M39 94h24M39 105h15M84 80h20m-6-5 6 5-6 5" />
    </>,
    <>
      <path d="M118 39q25-9 46 0 21-9 46 0v86q-25-9-46 0-21-9-46 0V39Zm46 0v86" />
      <path d="M130 60h22M130 78h22M130 96h22M176 60h22M176 78h22M176 96h22" />
      <path d="M137 51v18M183 87v18" />
    </>,
    <>
      <path d="M259 43v76m-17 0h34M231 61h56M235 61l-12 32h24l-12-32Zm48 0-12 32h24l-12-32Z" />
      <path d="M223 93q12 15 24 0M271 93q12 15 24 0" />
      <circle cx="259" cy="61" r="4" fill="currentColor" />
    </>,
  ],
  network: [
    <>
      <circle cx="48" cy="75" r="19" /><circle cx="48" cy="71" r="5" /><path d="M39 84q9-11 18 0" />
      <circle cx="129" cy="33" r="17" /><circle cx="129" cy="29" r="4" /><path d="M121 41q8-10 16 0" />
      <circle cx="145" cy="125" r="18" /><circle cx="145" cy="121" r="5" /><path d="M136 134q9-11 18 0" />
      <circle cx="272" cy="48" r="17" /><circle cx="272" cy="44" r="4" /><path d="M264 56q8-10 16 0" />
      <circle cx="263" cy="123" r="17" /><circle cx="263" cy="119" r="4" /><path d="M255 131q8-10 16 0" />
    </>,
    <>
      <path d="m65 66 49-25M65 84l64 32m19-73 38 22m-25 49 29-20m34-28 32-12m-33 39 26 21M145 33h90M66 76h108" />
      <circle cx="89" cy="76" r="3" fill="currentColor" /><circle cx="177" cy="33" r="3" fill="currentColor" />
    </>,
    <>
      <path d="M187 55h28a13 13 0 0 1 13 13v14a13 13 0 0 1-13 13h-12l-14 11V94a13 13 0 0 1-12-12V68a13 13 0 0 1 10-13Z" />
      <circle cx="191" cy="75" r="2" fill="currentColor" /><circle cx="202" cy="75" r="2" fill="currentColor" /><circle cx="213" cy="75" r="2" fill="currentColor" />
      <path d="M183 45q19-13 39-1M237 65q7 18-2 32" strokeDasharray="2 5" />
    </>,
  ],
  layout: [
    <>
      <rect x="26" y="33" width="105" height="94" rx="8" /><path d="M26 48h105" />
      <circle cx="35" cy="41" r="1" fill="currentColor" /><circle cx="41" cy="41" r="1" fill="currentColor" />
      <rect x="37" y="60" width="29" height="53" rx="3" /><rect x="76" y="55" width="43" height="22" rx="3" /><rect x="70" y="87" width="49" height="18" rx="3" />
      <path d="M73 55v60M37 117h82" strokeDasharray="2 4" />
    </>,
    <>
      <path d="M142 69h35m-7-7 7 7-7 7M177 91h-35m7-7-7 7 7 7" />
      <path d="m155 40 5-7 5 7-5 7-5-7ZM157 119h6m-3-3v6" />
    </>,
    <>
      <rect x="189" y="33" width="105" height="94" rx="8" /><path d="M189 48h105" />
      <circle cx="198" cy="41" r="1" fill="currentColor" /><circle cx="204" cy="41" r="1" fill="currentColor" />
      <rect x="200" y="60" width="27" height="55" rx="3" /><rect x="237" y="60" width="45" height="22" rx="3" /><rect x="237" y="92" width="45" height="23" rx="3" />
      <path d="m206 88 5 5 9-11" />
    </>,
  ],
  feedback: [
    <>
      <path d="M36 43h48a9 9 0 0 1 9 9v31a9 9 0 0 1-9 9H61l-16 13V92h-9a9 9 0 0 1-9-9V52a9 9 0 0 1 9-9Z" />
      <path d="M41 59h37M41 70h26M100 70h15m-5-5 5 5-5 5" />
    </>,
    <>
      <path d="M129 56a29 29 0 0 1 48 6m0-12v12h-12M178 97a29 29 0 0 1-48-6m0 12V91h12" />
      <path d="M144 82V72m10 10V63m10 19V69" strokeWidth="4" />
      <path d="M149 117v13H60v-15m-5 5 5-5 5 5" strokeDasharray="3 4" />
    </>,
    <>
      <path d="M210 34v84h84M218 46c9 0 9 54 18 54s9-35 18-35 9 21 17 21 10-10 22-10" />
      <path d="M218 77h76" strokeDasharray="2 5" />
      <circle cx="293" cy="76" r="4" fill="currentColor" />
    </>,
  ],
  voice: [
    <>
      <path d="M27 74v12M38 62v36M49 43v74M60 56v48M71 30v100M82 52v56M93 69v22" strokeWidth="3" />
      <path d="M24 80h73" strokeDasharray="1 5" />
    </>,
    <>
      <rect x="114" y="43" width="88" height="74" rx="12" />
      <path d="M104 80h10M202 80h12M128 58h60M128 102h60M137 58v44m19-44v44m19-44v44" strokeDasharray="2 4" />
      <path d="M126 83h8l7-13 9 24 9-30 9 23 8-11h14" />
      <circle cx="137" cy="35" r="2" fill="currentColor" /><circle cx="158" cy="35" r="2" fill="currentColor" /><circle cx="179" cy="35" r="2" fill="currentColor" />
    </>,
    <>
      <path d="M236 44h45a10 10 0 0 1 10 10v43a10 10 0 0 1-10 10h-18l-17 13v-13h-10a10 10 0 0 1-10-10V54a10 10 0 0 1 10-10Z" />
      <path d="M239 60h39M239 70h24m-18 19 6 6 13-14" />
    </>,
  ],
  elbow: [
    <>
      <path d="m39 116 113-20 68-66M42 128l113-20 73-70" />
      <circle cx="155" cy="102" r="11" /><circle cx="224" cy="34" r="9" />
      <path d="m39 116-12 2 2 13 13-3M169 102h47" strokeDasharray="3 5" />
    </>,
    <>
      <path d="m74 105 5 23 15-3-5-23-15 3Zm110-46 17 18 12-12-17-18-12 12Z" fill="currentColor" fillOpacity=".1" />
      <path d="M188 102a33 33 0 0 0-10-24M181 104l7-2 3 7" />
      <path d="M117 101a39 39 0 0 1 47-35" strokeDasharray="3 4" />
      <circle cx="155" cy="102" r="3" fill="currentColor" />
    </>,
    <>
      <path d="M166 112v22h70m-6-5 6 5-6 5" />
      <rect x="237" y="84" width="57" height="57" rx="9" /><path d="M247 124h37M247 123l8-19 8 10 8-18 13 8" />
      <circle cx="284" cy="94" r="2" fill="currentColor" />
    </>,
  ],
  match: [
    <>
      <rect x="28" y="30" width="72" height="101" rx="13" /><rect x="220" y="30" width="72" height="101" rx="13" />
      <circle cx="64" cy="60" r="10" /><path d="M47 86q17-24 34 0M46 101h36M53 112h22" />
      <circle cx="256" cy="60" r="10" /><path d="M239 86q17-24 34 0M238 101h36M245 112h22" />
    </>,
    <>
      <path d="M105 58h15q13 0 22 12m36 0q9-12 22-12h15M105 105h15q13 0 22-14m36 0q9 14 22 14h15" />
      <circle cx="119" cy="58" r="3" fill="currentColor" /><circle cx="201" cy="105" r="3" fill="currentColor" />
      <path d="M112 79h16M192 79h16" strokeDasharray="2 4" />
    </>,
    <>
      <circle cx="160" cy="80" r="27" />
      <path d="M160 92c-5-4-14-10-14-17a8 8 0 0 1 14-5 8 8 0 0 1 14 5c0 7-9 13-14 17Z" fill="currentColor" fillOpacity=".13" />
      <path d="M160 35v7m-17-2 4 6m30-6-4 6" />
    </>,
  ],
  gesture: [
    <>
      <path d="M56 134v-13c-11-13-19-28-23-42-3-10 7-14 11-5l6 12V40c0-11 12-11 12 0v33-46c0-11 12-11 12 0v46-35c0-11 12-11 12 0v38-24c0-10 12-10 12 0v46c0 10-4 17-10 24v12" />
      <path d="M62 99q12-12 24 0M50 145h44" />
    </>,
    <>
      <path d="M111 80h23m-6-5 6 5-6 5" />
      <rect x="146" y="43" width="38" height="74" rx="8" />
      <path d="m154 66 11-11 11 11-11 11-11-11Zm0 31h22M165 86v22M156 132h18" />
      <path d="M145 33h40M145 127h40" strokeDasharray="2 5" />
    </>,
    <>
      <path d="M196 80h21V48h23m-23 32v32h23" />
      <rect x="250" y="35" width="27" height="27" rx="5" />
      <circle cx="263" cy="112" r="14" />
      <circle cx="263" cy="48" r="23" strokeDasharray="3 4" />
      <path d="m255 48 6 6 10-12" />
    </>,
  ],
  sound: [
    <>
      <rect x="25" y="45" width="72" height="70" rx="7" /><path d="M39 45v70M54 45v70M69 45v70M83 45v70" />
      <path d="M35 46v39h8V46m7 0v39h8V46m21 0v39h8V46" fill="currentColor" />
      <path d="M25 127h72m-58-5v10m30-10v10" />
    </>,
    <>
      <path d="M109 80h17m-5-5 5 5-5 5" />
      <rect x="137" y="42" width="56" height="77" rx="10" />
      <circle cx="154" cy="62" r="7" /><circle cx="177" cy="62" r="7" />
      <path d="m154 62 3-4m20 4-4-2M150 84h30m-30 14h30M160 79v10m11 4v10M165 119v12" />
    </>,
    <>
      <path d="M206 80h89" strokeDasharray="2 5" />
      <path d="M208 80c8 0 8-35 16-35s8 70 16 70 8-70 16-70 8 70 16 70 8-35 20-35" strokeWidth="2" />
      <path d="M211 29h79M211 27v5m79-5v5M211 133h79" />
    </>,
  ],
  trajectory: [
    <>
      <path d="M26 129h269M39 129v-18m19 18v-7m19 7v-7" />
      <circle cx="48" cy="81" r="9" /><path d="m39 100-7 13m26-47 18-20m-10 1 10-1-1 10" />
      <path d="M48 96v24" strokeDasharray="2 5" />
    </>,
    <>
      <path d="M61 66q85-83 174 54" strokeDasharray="4 6" />
      <circle cx="141" cy="37" r="10" fill="currentColor" fillOpacity=".12" />
      <path d="M141 53v28m-5-6 5 6 5-6" />
      <circle cx="86" cy="47" r="2" fill="currentColor" /><circle cx="193" cy="69" r="2" fill="currentColor" />
    </>,
    <>
      <circle cx="235" cy="120" r="9" /><path d="M247 102q19-35 40 8" />
      <circle cx="287" cy="110" r="6" />
      <path d="m217 119-7-5m10 14h-9m38-1h10m-7-13 5-5M232 144h6" />
    </>,
  ],
  particles: [
    <>
      <circle cx="33" cy="43" r="3" /><circle cx="65" cy="30" r="2" /><circle cx="83" cy="59" r="4" />
      <circle cx="43" cy="80" r="4" /><circle cx="70" cy="98" r="3" /><circle cx="31" cy="119" r="2" /><circle cx="88" cy="132" r="3" />
      <path d="m40 42 22 3m-11 34 21 3m4 19 17 1m-53 17 20-5" />
    </>,
    <>
      <ellipse cx="157" cy="80" rx="46" ry="62" strokeDasharray="2 5" />
      <ellipse cx="157" cy="80" rx="29" ry="43" /><ellipse cx="157" cy="80" rx="13" ry="22" />
      <circle cx="157" cy="80" r="4" fill="currentColor" />
      <path d="m150 37 7-3 7 3m-7 9V34M150 123l7 3 7-3m-7-9v12" />
    </>,
    <>
      <path d="M201 63q28-36 76-29m-6-5 6 5-8 4M209 80h76m-6-5 6 5-6 5M201 97q28 36 76 29m-8-4 8 4-6 5" />
      <circle cx="232" cy="41" r="3" fill="currentColor" /><circle cx="246" cy="80" r="3" fill="currentColor" /><circle cx="223" cy="116" r="3" fill="currentColor" />
      <circle cx="291" cy="35" r="3" /><circle cx="296" cy="115" r="2" /><circle cx="265" cy="139" r="2" />
    </>,
  ],
};

export function ProjectGlyph({ kind, step = 0, className }: {
  kind: ProjectGlyphKind;
  step?: number;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 320 160" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false" className={className}>
      {drawings[kind].map((drawing, index) => <g key={index} opacity={step === index ? 1 : 0.3}>{drawing}</g>)}
    </svg>
  );
}

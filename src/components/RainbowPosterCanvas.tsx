import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';

export const BAND_COUNT = 7;

export interface RainbowThemeSpec extends ThemeOption {
  pageFill: string;
  bandFills: readonly [string, string, string, string, string, string, string];
  bandStroke: string | null;
  bandStrokeWidth: number;
  bandTextFill: string;
  accentDotClasses: readonly [string, string, string, string, string, string, string];
  headerTextFill: string;
  footerTextFill: string;
  watermarkFill: string;
}

export const THEME_OPTIONS: readonly RainbowThemeSpec[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Minimalist black-and-white line-art arches for low-ink printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1F2937]', 'bg-[#94A3B8]'],
    pageFill: '#FFFFFF',
    bandFills: ['none', 'none', 'none', 'none', 'none', 'none', 'none'],
    bandStroke: '#1F2937',
    bandStrokeWidth: 1.35,
    bandTextFill: '#111111',
    accentDotClasses: [
      'bg-[#1F2937]',
      'bg-[#334155]',
      'bg-[#475569]',
      'bg-[#64748B]',
      'bg-[#475569]',
      'bg-[#334155]',
      'bg-[#1F2937]',
    ],
    headerTextFill: '#111111',
    footerTextFill: '#475569',
    watermarkFill: '#888888',
  },
  {
    id: 'muted-boho',
    name: 'Muted Boho',
    description: 'Nordic sage, dusty blue, rose, terracotta & warm peach arches',
    isPro: true,
    swatchClasses: ['bg-[#8FA893]', 'bg-[#DF938E]', 'bg-[#E2814C]'],
    pageFill: '#FFFFFF',
    bandFills: [
      '#8FA893',
      '#8BAEC7',
      '#5F7E9B',
      '#DF938E',
      '#A45253',
      '#E2814C',
      '#F5C591',
    ],
    bandStroke: null,
    bandStrokeWidth: 0,
    bandTextFill: '#FFFFFF',
    accentDotClasses: [
      'bg-[#8FA893]',
      'bg-[#8BAEC7]',
      'bg-[#5F7E9B]',
      'bg-[#DF938E]',
      'bg-[#A45253]',
      'bg-[#E2814C]',
      'bg-[#F5C591]',
    ],
    headerTextFill: '#4B5563',
    footerTextFill: '#6B7280',
    watermarkFill: '#9CA3AF',
  },
  {
    id: 'classic-rainbow',
    name: 'Classic Rainbow',
    description: 'Cheerful balanced coral, gold, meadow green & indigo bands',
    isPro: true,
    swatchClasses: ['bg-[#D9534F]', 'bg-[#E0A82E]', 'bg-[#4B89C7]'],
    pageFill: '#FFFFFF',
    bandFills: [
      '#D9534F',
      '#EE8540',
      '#E0A82E',
      '#57A06B',
      '#4B89C7',
      '#5C6BC0',
      '#8E6BB8',
    ],
    bandStroke: null,
    bandStrokeWidth: 0,
    bandTextFill: '#FFFFFF',
    accentDotClasses: [
      'bg-[#D9534F]',
      'bg-[#EE8540]',
      'bg-[#E0A82E]',
      'bg-[#57A06B]',
      'bg-[#4B89C7]',
      'bg-[#5C6BC0]',
      'bg-[#8E6BB8]',
    ],
    headerTextFill: '#334155',
    footerTextFill: '#64748B',
    watermarkFill: '#94A3B8',
  },
  {
    id: 'soft-pastel',
    name: 'Soft Pastel',
    description: 'Gentle nursery mint, blush & buttercream with dark ink text',
    isPro: true,
    swatchClasses: ['bg-[#B4D9C9]', 'bg-[#F2C2C8]', 'bg-[#F7DF9E]'],
    pageFill: '#FCFBF8',
    bandFills: [
      '#B4D9C9',
      '#B3D0E8',
      '#C2C5EB',
      '#F2C2C8',
      '#DFABB6',
      '#F6C5A2',
      '#F7DF9E',
    ],
    bandStroke: null,
    bandStrokeWidth: 0,
    bandTextFill: '#3B3330',
    accentDotClasses: [
      'bg-[#B4D9C9]',
      'bg-[#B3D0E8]',
      'bg-[#C2C5EB]',
      'bg-[#F2C2C8]',
      'bg-[#DFABB6]',
      'bg-[#F6C5A2]',
      'bg-[#F7DF9E]',
    ],
    headerTextFill: '#4A403C',
    footerTextFill: '#786D68',
    watermarkFill: '#9A8F89',
  },
];

export function getThemeSpec(themeId: ThemeId): RainbowThemeSpec {
  return THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
}

function fmt(n: number): string {
  return Number(n.toFixed(2)).toString();
}

/**
 * Builds an exact closed annular rainbow band path clipped analytically against
 * [cx - halfW, cx + halfW] horizontally and y <= cy vertically—requiring zero
 * <clipPath> or <mask> elements for 100% svg2pdf.js vector fidelity.
 */
function buildClippedArchPath(
  cx: number,
  cy: number,
  halfW: number,
  rIn: number,
  rOut: number
): string {
  const leftX = cx - halfW;
  const rightX = cx + halfW;

  // Case 1: Both inner and outer arcs land completely on the bottom edge (y = cy)
  if (rOut <= halfW) {
    return [
      `M ${fmt(cx - rOut)} ${fmt(cy)}`,
      `A ${fmt(rOut)} ${fmt(rOut)} 0 0 1 ${fmt(cx + rOut)} ${fmt(cy)}`,
      `L ${fmt(cx + rIn)} ${fmt(cy)}`,
      `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(cx - rIn)} ${fmt(cy)}`,
      'Z',
    ].join(' ');
  }

  const yOutEdge = cy - Math.sqrt(Math.max(0, rOut * rOut - halfW * halfW));

  // Case 2: Outer arc hits the left/right edges while inner arc lands on the bottom edge
  if (rIn <= halfW) {
    return [
      `M ${fmt(leftX)} ${fmt(cy)}`,
      `L ${fmt(leftX)} ${fmt(yOutEdge)}`,
      `A ${fmt(rOut)} ${fmt(rOut)} 0 0 1 ${fmt(rightX)} ${fmt(yOutEdge)}`,
      `L ${fmt(rightX)} ${fmt(cy)}`,
      `L ${fmt(cx + rIn)} ${fmt(cy)}`,
      `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(cx - rIn)} ${fmt(cy)}`,
      'Z',
    ].join(' ');
  }

  // Case 3: Both outer and inner arcs sweep cleanly from the left edge to the right edge
  const yInEdge = cy - Math.sqrt(Math.max(0, rIn * rIn - halfW * halfW));
  return [
    `M ${fmt(leftX)} ${fmt(yOutEdge)}`,
    `A ${fmt(rOut)} ${fmt(rOut)} 0 0 1 ${fmt(rightX)} ${fmt(yOutEdge)}`,
    `L ${fmt(rightX)} ${fmt(yInEdge)}`,
    `A ${fmt(rIn)} ${fmt(rIn)} 0 0 0 ${fmt(leftX)} ${fmt(yInEdge)}`,
    'Z',
  ].join(' ');
}

/**
 * Proportional character-width estimates (in em) for PDF-safe Helvetica typography
 * so curved characters keep even optical spacing along every circular arc.
 */
function charWidthEm(ch: string): number {
  if (ch === ' ') return 0.44;
  if ("Iijl!'|.,:;".includes(ch)) return 0.30;
  if ('frt()[]{}-'.includes(ch)) return 0.38;
  if ('JL1'.includes(ch)) return 0.54;
  if ('FTZEsacez023456789'.includes(ch)) return 0.60;
  if ('MW'.includes(ch)) return 0.88;
  if ('mw'.includes(ch)) return 0.80;
  if ('GOQD&@'.includes(ch)) return 0.76;
  if (ch >= 'A' && ch <= 'Z') return 0.68;
  if (ch >= 'a' && ch <= 'z') return 0.56;
  return 0.64;
}

interface CurvedGlyph {
  char: string;
  x: number;
  y: number;
  angleDeg: number;
}

function layoutCurvedText(
  rawText: string,
  cx: number,
  cy: number,
  halfW: number,
  rMid: number,
  bandThickness: number
): { glyphs: CurvedGlyph[]; fontSize: number } {
  const cleaned = rawText.trim().replace(/\s+/g, ' ');
  if (!cleaned) {
    return { glyphs: [], fontSize: 0 };
  }

  const chars = Array.from(cleaned);
  const trackingEm = 0.17;
  const widths = chars.map((ch) => charWidthEm(ch));
  const totalEm =
    widths.reduce((sum, w) => sum + w, 0) + Math.max(0, chars.length - 1) * trackingEm;

  // Maximum usable half-angle along the centerline arc with clean edge insets
  let maxHalfAngleRad: number;
  if (rMid <= halfW) {
    // Innermost arch standing on bottom edge: keep text comfortably in the upper-middle curve
    maxHalfAngleRad = Math.min(Math.PI * 0.37, Math.max(0.45, Math.PI / 2 - 22 / rMid));
  } else {
    const edgeAngle = Math.asin(Math.min(1, halfW / rMid));
    maxHalfAngleRad = Math.max(0.2, edgeAngle - 28 / rMid);
  }

  const maxArcPt = 2 * maxHalfAngleRad * rMid;
  const idealFontSize = Math.min(24.5, bandThickness * 0.42);
  const neededArcPt = totalEm * idealFontSize;
  const fontSize =
    neededArcPt > maxArcPt
      ? Math.max(10, idealFontSize * (maxArcPt / neededArcPt))
      : idealFontSize;

  const totalWidthPt = totalEm * fontSize;
  // Offset the alphabetic baseline radially inward by ~35% of fontSize so uppercase glyphs
  // sit optically centered inside each band with identical placement in browser & svg2pdf.js.
  const rBaseline = rMid - fontSize * 0.35;

  let cursorPt = -totalWidthPt / 2;
  const glyphs: CurvedGlyph[] = [];

  for (let i = 0; i < chars.length; i += 1) {
    const ch = chars[i];
    const charW = widths[i] * fontSize;
    const centerPt = cursorPt + charW / 2;
    cursorPt += charW + trackingEm * fontSize;

    if (ch === ' ') {
      continue;
    }

    const theta = centerPt / rMid;
    const x = cx + rBaseline * Math.sin(theta);
    const y = cy - rBaseline * Math.cos(theta);
    const angleDeg = (theta * 180) / Math.PI;

    glyphs.push({ char: ch, x, y, angleDeg });
  }

  return { glyphs, fontSize };
}

export interface RainbowPosterCanvasProps {
  lines: readonly string[];
  uppercase: boolean;
  headerText: string;
  footerText: string;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function RainbowPosterCanvas({
  lines,
  uppercase,
  headerText,
  footerText,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: RainbowPosterCanvasProps) {
  const theme = getThemeSpec(themeId);
  const showFreeWatermark = hostTier !== 'pro' && !theme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const cx = widthPt / 2;
  const halfW = (widthPt - marginPt * 2) / 2;

  const cleanHeader = headerText.trim();
  const cleanFooter = footerText.trim();

  // Dynamically reserve clean breathing room only when optional text or free watermark is active
  const headerTopY = marginPt + 20;
  const artTop = cleanHeader ? marginPt + 44 : marginPt + 8;

  const watermarkY = heightPt - marginPt - 2;
  const bottomReserve =
    cleanFooter && showFreeWatermark
      ? 42
      : cleanFooter
        ? 28
        : showFreeWatermark
          ? 18
          : 0;
  const artBottom = heightPt - marginPt - bottomReserve;
  const footerTextY = showFreeWatermark ? watermarkY - 16 : heightPt - marginPt - 6;

  // Concentric rainbow geometry calibrated to match the reference 7-band wall art poster:
  // Band 7 stands cleanly on artBottom; Band 6 kisses the bottom corners; Bands 1-5 span edge-to-edge.
  const cy = artBottom;
  const rMax = Math.max(240, cy - (artTop + 10));
  const rHole = Math.min(halfW * 0.475, rMax * 0.195);
  const radialSpan = rMax - rHole;
  const gapRatio = 0.43;
  const bandThickness = radialSpan / (BAND_COUNT + (BAND_COUNT - 1) * gapRatio);
  const gapThickness = bandThickness * gapRatio;
  const bandStep = bandThickness + gapThickness;

  const bands = Array.from({ length: BAND_COUNT }, (_, idx) => {
    // idx = 0 is top/outermost band; idx = 6 is bottom/innermost band
    const reverseIndex = BAND_COUNT - 1 - idx;
    const rIn = rHole + reverseIndex * bandStep;
    const rOut = rIn + bandThickness;
    const rMid = (rIn + rOut) / 2;

    const rawLine = lines[idx] ?? '';
    const displayLine = uppercase ? rawLine.toUpperCase() : rawLine;
    const pathD = buildClippedArchPath(cx, cy, halfW, rIn, rOut);
    const { glyphs, fontSize } = layoutCurvedText(
      displayLine,
      cx,
      cy,
      halfW,
      rMid,
      bandThickness
    );

    return {
      index: idx,
      pathD,
      fill: theme.bandFills[idx],
      glyphs,
      fontSize,
    };
  });

  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';
  const ariaTitle = cleanHeader || 'Rainbow Affirmation Wall Art Poster';

  return (
    <div
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={ariaTitle}
      >
        {/* Full-bleed paper background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={theme.pageFill} />

        {/* Optional Personalized Header Line (blank by default for pure reference poster look) */}
        {cleanHeader ? (
          <text
            x={cx}
            y={headerTopY}
            fill={theme.headerTextFill}
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={12.5}
            fontWeight={600}
            letterSpacing={2.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {uppercase ? cleanHeader.toUpperCase() : cleanHeader}
          </text>
        ) : null}

        {/* 7 Concentric Rainbow Bands + Polar-Placed Curved Vector Typography */}
        {bands.map((band) => (
          <g key={band.index}>
            <path
              d={band.pathD}
              fill={band.fill}
              stroke={theme.bandStroke ?? 'none'}
              strokeWidth={theme.bandStroke ? theme.bandStrokeWidth : 0}
              strokeLinejoin="round"
            />
            {band.glyphs.map((glyph, glyphIndex) => (
              <text
                key={`${band.index}-${glyphIndex}`}
                x={Number(glyph.x.toFixed(2))}
                y={Number(glyph.y.toFixed(2))}
                transform={`rotate(${glyph.angleDeg.toFixed(2)} ${glyph.x.toFixed(2)} ${glyph.y.toFixed(2)})`}
                fill={theme.bandTextFill}
                fontFamily='"Helvetica", Arial, sans-serif'
                fontSize={Number(band.fontSize.toFixed(2))}
                fontWeight={500}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {glyph.char}
              </text>
            ))}
          </g>
        ))}

        {/* Optional Personalized Footer / Dedication Line */}
        {cleanFooter ? (
          <text
            x={cx}
            y={footerTextY}
            fill={theme.footerTextFill}
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={9.5}
            fontWeight={500}
            letterSpacing={1.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {uppercase ? cleanFooter.toUpperCase() : cleanFooter}
          </text>
        ) : null}

        {/* Free-Tier Only Centered Footer Watermark (never shown on Pro themes or Pro tier) */}
        {showFreeWatermark ? (
          <text
            x={cx}
            y={watermarkY}
            fill={theme.watermarkFill}
            fontFamily='"Helvetica", Arial, sans-serif'
            fontSize={8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}

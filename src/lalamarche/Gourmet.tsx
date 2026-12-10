import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Garland, MINCHO, SERIF_EN, Snow, ease, useFonts} from './LalaMarche';

// 120BPM の1小節 = 2.0秒 = 60フレーム。切り替えはすべて小節の頭
export const KBAR = 60;
const INTRO = 2 * KBAR;
const KREV = 27; // 切り替えにかける時間 0.9秒（ステージと同じ）
// 並び・名前は「グルメブース 出店店舗のご紹介」の番号順。説明は各店の投稿から
export const TRUCKS = [
  {img: 'gm01.jpg', name: 'fushigi_na? fico', sub: 'フシギーナ フィーコ', menu: 'ちょっと不思議な青果店'},
  {img: 'gm02.jpg', name: 'ふくいなり', sub: 'いなり寿司専門店', menu: '創作いなり寿司'},
  {img: 'gm03.jpg', name: 'Teto', sub: '', menu: 'もちもちベーグル・ハード系パン'},
  {img: 'gm04.jpg', name: '自家焙煎coffee日和', sub: '', menu: 'スペシャルティコーヒー'},
  {img: 'gm05.jpg', name: 'Berceau', sub: 'café coup d\'œil de chat', menu: '焼き菓子・やさしいスイーツ'},
  {img: 'gm06.jpg', name: '小さな菓子工房 えふ', sub: '', menu: 'くまモチーフの焼き菓子'},
  {img: 'gm07.jpg', name: 'atelier 104', sub: 'アトリエ イチマルヨン', menu: 'バスクチーズケーキ など'},
  {img: 'gm08.jpg', name: '鯖江シホン', sub: '', menu: 'シフォンケーキ各種'},
  {img: 'gm09.jpg', name: '菓子屋セメル', sub: 'Pâtisserie Semer', menu: 'ガトー・オ・シトロン・焼菓子'},
  {img: 'gm10.jpg', name: 'Mr.コシヒカリ', sub: '', menu: 'お弁当・おにぎり'},
  {img: 'gm11.jpg', name: 'アサイー工房福井店', sub: '', menu: 'ドバイチョコ・トゥンカロン'},
  {img: 'gm12.jpg', name: 'MARE', sub: 'CAFÉ & BAKERY', menu: '焼きたてパン'},
];
const LINEUP = INTRO + TRUCKS.length * KBAR;
const END = LINEUP + 2 * KBAR;
export const GM_TOTAL = END + KBAR + 66; // 36.2秒

type Look = 'A' | 'B';
// A：冬の屋台めぐり（クラフト紙・木・赤） / B：ジャズ・ビストロ（黒板・チョーク）
const TH = {
  A: {ink: '#4a2a14', soft: '#7a5233', accent: '#b8282e', paper: '#f4e6cc', chip: '#b8282e', chipInk: '#fff6e6', frame: '#ffffff'},
  B: {ink: '#f3efe6', soft: '#cfc8b8', accent: '#f2d58a', paper: '#1f2a24', chip: 'transparent', chipInk: '#f2d58a', frame: '#f3efe6'},
};
const fade = (f: number, d: number, len = 12) =>
  interpolate(f - d, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
const glide = (f: number) => interpolate(f, [0, KREV], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1)});

// ===== 背景 =====
const KraftBg: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #fbf1dc 0%, #efdcb8 60%, #dcc196 100%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.35, mixBlendMode: 'multiply'}}>
      <filter id="paper"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={4} /><feColorMatrix values="0 0 0 0 0.55  0 0 0 0 0.42  0 0 0 0 0.28  0 0 0 0.35 0" /></filter>
      <rect width="100%" height="100%" filter="url(#paper)" />
    </svg>
    {/* 下の赤白チェック（投稿画像と同じモチーフ） */}
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 64, opacity: 0.9,
      backgroundImage: 'linear-gradient(45deg, #c23a3a 25%, transparent 25%, transparent 75%, #c23a3a 75%), linear-gradient(45deg, #c23a3a 25%, #f6e9e2 25%, #f6e9e2 75%, #c23a3a 75%)',
      backgroundSize: '32px 32px', backgroundPosition: '0 0, 16px 16px'}} />
  </AbsoluteFill>
);

const ChalkBg: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #2c3a32 0%, #1f2a24 60%, #141b17 100%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.5}}>
      <filter id="dust"><feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={4} seed={9} /><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.09 0" /></filter>
      <rect width="100%" height="100%" filter="url(#dust)" />
    </svg>
    {/* 木の額縁 */}
    <AbsoluteFill style={{border: '26px solid #6b4426', boxShadow: 'inset 0 0 0 4px #8a5a34, inset 0 0 40px rgba(0,0,0,0.6)'}} />
  </AbsoluteFill>
);

const Bg: React.FC<{look: Look}> = ({look}) => (look === 'A' ? <KraftBg /> : <ChalkBg />);

// チョークの手描き風の線（B）/ 細い罫線（A）
const Rule: React.FC<{look: Look; w?: number}> = ({look, w = 520}) => (
  <svg width={w} height={18}>
    {look === 'B'
      ? <path d={`M6 10 Q ${w / 4} 4 ${w / 2} 10 T ${w - 6} 9`} stroke={TH.B.accent} strokeWidth={3} fill="none" strokeLinecap="round" opacity={0.85} />
      : <><line x1={0} y1={9} x2={w} y2={9} stroke={TH.A.accent} strokeWidth={2} /><circle cx={w / 2} cy={9} r={6} fill={TH.A.accent} /></>}
  </svg>
);

const chalkText = {textShadow: '0 0 1px rgba(255,255,255,0.6), 0 0 6px rgba(255,255,255,0.12)'};

// ===== 冒頭 =====
const Intro: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const t = TH[look];
  const show = fade(f, KBAR, 16);
  return (
    <AbsoluteFill>
      {look === 'A' && <Garland y={40} sag={170} />}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -60, color: t.ink, ...(look === 'B' ? chalkText : {})}}>
        <div style={{fontFamily: SERIF_EN, fontSize: 36, letterSpacing: '0.4em', marginRight: '-0.4em', color: t.accent}}>LALA MARCHE</div>
        <div style={{height: 24}} />
        <Rule look={look} w={420} />
        <div style={{height: 30}} />
        <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 104, letterSpacing: '0.08em'}}>グルメブース</div>
        <div style={{height: 190, display: 'flex', alignItems: 'center'}}>
          <div style={{opacity: show, transform: `translateY(${(1 - show) * 20}px)`, filter: `blur(${(1 - show) * 5}px)`,
            fontFamily: MINCHO, fontWeight: 700, fontSize: 132, letterSpacing: '0.02em', color: t.accent}}>ご紹介します!</div>
        </div>
        <div style={{height: 20}} />
        <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 40, letterSpacing: '0.1em', color: t.chipInk,
          background: t.chip, border: look === 'B' ? `2px solid ${t.accent}` : 'none', borderRadius: 999, padding: '14px 44px 14px 50px'}}>
          12.13 SUN ・ 11:00 START ・ 入場無料
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ===== 1台ずつ =====
const TruckCard: React.FC<{i: number; look: Look}> = ({i, look}) => {
  const f = useCurrentFrame();
  const t = TH[look]; const k = TRUCKS[i];
  const tilt = look === 'A' ? (i % 2 ? 1.6 : -1.6) : 0;
  const tx = (d: number) => ({opacity: fade(f, d), transform: `translateY(${(1 - fade(f, d)) * 12}px)`});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: 240, paddingBottom: 330, color: t.ink, ...(look === 'B' ? chalkText : {})}}>
      <div style={{fontFamily: SERIF_EN, fontSize: 30, letterSpacing: '0.34em', marginRight: '-0.34em', color: t.accent, ...tx(KREV - 6)}}>
        {`GOURMET  ${String(i + 1).padStart(2, '0')} / ${TRUCKS.length}`}
      </div>
      <div style={{height: 34}} />
      {/* 写真：A はポラロイド風の白枠を少し傾けて置く、B はテープで留めた写真 */}
      <div style={{position: 'relative', transform: `rotate(${tilt}deg)`, background: t.frame,
        padding: look === 'A' ? '16px 16px 54px' : 10, boxShadow: look === 'A' ? '0 18px 40px rgba(80,50,20,0.35)' : '0 16px 40px rgba(0,0,0,0.6)'}}>
        <Img src={staticFile('lalamarche/gourmet/' + k.img)} style={{display: 'block', maxWidth: 940, maxHeight: 760, minWidth: 820, objectFit: 'contain'}} />
        {look === 'B' && [[-26, -18, -8], [null, -18, 8]].map(([l, tp, r], j) => (
          <div key={j} style={{position: 'absolute', top: tp as number, left: l === null ? undefined : (l as number), right: l === null ? -26 : undefined,
            width: 120, height: 40, background: 'rgba(240,230,200,0.75)', transform: `rotate(${r}deg)`}} />
        ))}
      </div>
      <div style={{height: 48}} />
      {k.sub && <div style={{...tx(KREV), fontFamily: MINCHO, fontWeight: 500, fontSize: 36, letterSpacing: '0.08em', color: t.soft, marginBottom: 6}}>{k.sub}</div>}
      <div style={{...tx(KREV), fontFamily: MINCHO, fontWeight: 700, fontSize: k.name.length > 12 ? 68 : k.name.length > 8 ? 80 : 100, letterSpacing: '0.04em', lineHeight: 1.2}}>{k.name}</div>
      <div style={{height: 22}} />
      <div style={{...tx(KREV + 4), maxWidth: 880, textAlign: 'center', fontFamily: MINCHO, fontWeight: 700, fontSize: k.menu.length > 16 ? 36 : 46, letterSpacing: '0.06em',
        color: look === 'A' ? t.chipInk : t.accent, background: look === 'A' ? t.chip : 'transparent',
        border: look === 'B' ? `2px dashed ${t.accent}` : 'none', borderRadius: look === 'A' ? (k.menu.includes('\n') ? 40 : 999) : 10, padding: '12px 36px', whiteSpace: 'pre-line', lineHeight: 1.45}}>
        {k.menu}
      </div>
    </AbsoluteFill>
  );
};

// ===== 全店まとめ・締め =====
const Lineup: React.FC = () => (
  <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
    <Img src={staticFile('lalamarche/gourmet/lineup.png')} style={{width: 1000, boxShadow: '0 20px 60px rgba(0,0,0,0.45)'}} />
  </AbsoluteFill>
);

const EndCard: React.FC<{look: Look}> = ({look}) => {
  const f = useCurrentFrame();
  const t = TH[look];
  const tx = (d: number) => ({opacity: fade(f, d + KREV), transform: `translateY(${(1 - fade(f, d + KREV)) * 14}px)`});
  return (
    <AbsoluteFill>
      {look === 'A' && <Garland y={40} sag={170} />}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -60, color: t.ink, ...(look === 'B' ? chalkText : {})}}>
        <div style={{...tx(0), fontFamily: SERIF_EN, fontSize: 34, letterSpacing: '0.4em', marginRight: '-0.4em', color: t.accent}}>LALA MARCHE</div>
        <div style={{height: 12}} />
        <div style={{...tx(2), fontFamily: MINCHO, fontWeight: 700, fontSize: 100}}>ララマルシェ</div>
        <div style={{...tx(4), fontFamily: MINCHO, fontWeight: 700, fontSize: 46, letterSpacing: '0.2em', color: t.accent}}>グルメブース</div>
        <div style={{height: 26}} />
        <div style={{...tx(6), fontFamily: SERIF_EN, fontSize: 40, letterSpacing: '0.08em'}}>2026.12.13 SUN 11:00 START</div>
        <div style={{height: 10}} />
        <div style={{...tx(8), fontFamily: MINCHO, fontWeight: 500, fontSize: 34, letterSpacing: '0.12em', color: t.soft}}>入場無料 ／ ララシャンス ベルアミー</div>
        <div style={{height: 36}} />
        <div style={tx(10)}><Rule look={look} w={560} /></div>
        <div style={{height: 36}} />
        <div style={{...tx(12), fontFamily: MINCHO, fontWeight: 700, fontSize: 54, letterSpacing: '0.06em'}}>当日のグルメを、お楽しみに!</div>
        <div style={{height: 36}} />
        <div style={{...tx(15), display: 'flex', alignItems: 'center', gap: 20, padding: '18px 38px',
          border: `2px solid ${t.accent}`, background: look === 'A' ? 'rgba(255,250,240,0.6)' : 'rgba(0,0,0,0.2)'}}>
          <svg width={54} height={54} viewBox="0 0 64 64" fill="none" stroke={t.ink} strokeWidth={4}><rect x={6} y={6} width={52} height={52} rx={15} /><circle cx={32} cy={32} r={12} /><circle cx={47} cy={17} r={2.5} fill={t.ink} stroke="none" /></svg>
          <div style={{fontFamily: MINCHO, fontWeight: 500, fontSize: 38, color: t.ink}}>@lalachance_belami_fukui_</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ===== 切り替え =====
// A：屋台を歩いて巡るように、横へすべって次のお店へ
const SlideIn: React.FC<{children: React.ReactNode; dur: number; exit?: boolean; enter?: boolean}> = ({children, dur, exit = true, enter = true}) => {
  const f = useCurrentFrame();
  const inX = enter ? (1 - glide(f)) * 1080 : 0;
  const outX = exit ? -glide(f - (dur - KREV)) * 1080 : 0;
  return <AbsoluteFill style={{transform: `translateX(${inX + outX}px)`}}>{children}</AbsoluteFill>;
};
// B：ページをめくるように、右から次のページが重なる（めくれ目に影）
const PageTurn: React.FC<{children: React.ReactNode}> = ({children}) => {
  const f = useCurrentFrame();
  const p = glide(f);
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const edge = (1 - p) * 1080;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{clipPath: `inset(0 0 0 ${edge}px)`}}>{children}</AbsoluteFill>
      <div style={{position: 'absolute', top: 0, bottom: 0, left: edge - 60, width: 60, background: 'linear-gradient(90deg, transparent, rgba(0,0,0,0.45))'}} />
      <div style={{position: 'absolute', top: 0, bottom: 0, left: edge, width: 18, background: 'linear-gradient(90deg, rgba(255,255,255,0.25), transparent)'}} />
    </AbsoluteFill>
  );
};

const Trans: React.FC<{look: Look; dur: number; exit?: boolean; children: React.ReactNode}> = ({look, dur, exit, children}) =>
  look === 'A' ? <SlideIn dur={dur} exit={exit}>{children}</SlideIn> : <PageTurn><Bg look="B" />{children}</PageTurn>;

export const Gourmet: React.FC<{look: Look}> = ({look}) => {
  useFonts();
  const D = KBAR + KREV;
  return (
    <AbsoluteFill style={{background: TH[look].paper}}>
      <Bg look={look} />
      <Sequence from={0} durationInFrames={INTRO + KREV}>
        {look === 'A' ? <SlideIn dur={INTRO + KREV} enter={false}><Intro look={look} /></SlideIn> : <Intro look={look} />}
      </Sequence>
      {TRUCKS.map((_, i) => (
        <Sequence key={i} from={INTRO + i * KBAR} durationInFrames={D}>
          <Trans look={look} dur={D}><TruckCard i={i} look={look} /></Trans>
        </Sequence>
      ))}
      <Sequence from={LINEUP} durationInFrames={END - LINEUP + KREV}>
        <Trans look={look} dur={END - LINEUP + KREV}><Lineup /></Trans>
      </Sequence>
      <Sequence from={END} durationInFrames={GM_TOTAL - END}>
        <Trans look={look} dur={GM_TOTAL - END} exit={false}><EndCard look={look} /></Trans>
      </Sequence>
      {look === 'A' && <Snow count={40} opacity={0.6} />}
    </AbsoluteFill>
  );
};

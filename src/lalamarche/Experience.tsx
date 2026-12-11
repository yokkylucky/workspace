import React from 'react';
import {AbsoluteFill, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {Bokeh, ITALIC_EN, MINCHO, SERIF_EN, ease, useFonts} from './LalaMarche';

// チャペル体験ブース（17店舗を2本に分ける）
// A：光のチャペル（白・金・ステンドグラスの光） / D：招待状めくり（カードをめくって次のお店へ）
// 1小節 = 2.0秒 = 60フレーム。切り替えはすべて小節の頭
export const XBAR = 60;
const INTRO = 2 * XBAR;
const XREV = 27; // 切り替え 0.9秒

type Shop = {img: string; name: string; sub?: string; desc: string};
export const PARTS: Record<1 | 2, {title: string; shops: Shop[]; lineup: string}> = {
  1: {
    title: '体験・ワークショップ・癒し',
    lineup: 'lineup1.png',
    shops: [
      {img: 'ex1_01.jpg', name: 'SeraHapi', desc: 'おかしデコ・綿あめ・こども縁日'},
      {img: 'ex1_02.jpg', name: 'Lulu', desc: 'ベビーアイテム作りワークショップ'},
      {img: 'ex1_03.jpg', name: 'iHANA', desc: '手形・足形アート'},
      {img: 'ex1_04.jpg', name: 'HANAMARU', desc: 'クリスマスのスワッグ作り'},
      {img: 'ex1_05.jpg', name: "One's maaak..", desc: 'お花ビーズのワークショップ'},
      {img: 'ex1_06.jpg', name: 'LaQliss Crown+', desc: 'プロのヘアメイク（要予約）'},
      {img: 'ex1_07.jpg', name: 'LUCIArt', desc: 'ジャグアタトゥ体験'},
      {img: 'ex1_08.jpg', name: 'Feel Calm Aroma 風和', desc: 'アロマのハンドケア'},
      {img: 'ex1_09.jpg', name: '占導師 英（はな）', desc: '占い鑑定'},
    ],
  },
  2: {
    title: 'アクセサリー・ハンドメイド雑貨',
    lineup: 'lineup2.png',
    shops: [
      {img: 'ex2_01.jpg', name: 'jiji oldress', desc: 'ヴィンテージの花嫁アクセサリー'},
      {img: 'ex2_02.jpg', name: 'studio mars', desc: '越前和紙のアクセサリー'},
      {img: 'ex2_03.jpg', name: 'Momicho', desc: '福井の素材のアクセサリー'},
      {img: 'ex2_04.jpg', name: 'atelier-Bliss.', sub: 'アトリエ ブリス', desc: 'アクセサリー・インクアート雑貨'},
      {img: 'ex2_05.jpg', name: 'M&E-', desc: '手刺繍とフリルのスマホストラップ'},
      {img: 'ex2_06.jpg', name: 'Amulu', sub: 'アミュル', desc: 'ドレス生地の雑貨'},
      {img: 'ex2_07.jpg', name: 'Nomad World', desc: '鹿革・天然石のハンドメイド'},
      {img: 'ex2_08.jpg', name: '花と、ひかり', sub: 'Handmade Candle', desc: 'ハンドメイドキャンドル'},
    ],
  },
};
export const expTotal = (part: 1 | 2) => INTRO + PARTS[part].shops.length * XBAR + 2 * XBAR + XBAR + 66;

type Look = 'A' | 'D';
const TH = {
  A: {ink: '#3b2a1c', soft: '#7d6650', gold: '#b8924a', bg: '#f8f2e6'},
  D: {ink: '#3a2618', soft: '#7a5f48', gold: '#b08a44', bg: '#e9dccb'},
};
const fade = (f: number, d: number, len = 12) =>
  interpolate(f - d, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
const glide = (f: number) => interpolate(f, [0, XREV], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.65, 0, 0.35, 1)});

// ===== 背景 =====
// A：象牙色の壁に、ステンドグラス越しの色つきの光がゆっくり差し込む
const ChapelBg: React.FC = () => {
  const f = useCurrentFrame();
  const rays = [
    {x: 120, c: 'rgba(255,196,150,0.30)', w: 150}, {x: 330, c: 'rgba(170,200,255,0.22)', w: 110},
    {x: 520, c: 'rgba(255,225,150,0.34)', w: 190}, {x: 760, c: 'rgba(240,170,190,0.24)', w: 130}, {x: 930, c: 'rgba(190,225,200,0.22)', w: 120},
  ];
  return (
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 30%, #fffdf8 0%, #f6eedf 55%, #e8dcc4 100%)'}}>
      {/* 光の筋 */}
      <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.7}}>
        {rays.map((r, i) => {
          const sway = Math.sin(f / 70 + i * 1.7) * 18;
          const pulse = 0.75 + 0.25 * Math.sin(f / 45 + i * 2.1);
          return <div key={i} style={{position: 'absolute', top: -200, left: r.x + sway - r.w / 2, width: r.w, height: 2600, opacity: pulse,
            transform: 'rotate(-16deg)', transformOrigin: 'top center', filter: 'blur(28px)',
            background: `linear-gradient(180deg, ${r.c} 0%, ${r.c} 40%, rgba(255,255,255,0) 100%)`}} />;
        })}
      </AbsoluteFill>
      {/* 上部のアーチ窓（細い金の線） */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.55}}>
        <path d="M110 1920 L110 520 Q110 110 540 70 Q970 110 970 520 L970 1920" stroke="#c9a764" strokeWidth={2.5} fill="none" />
        <path d="M140 1920 L140 530 Q140 140 540 102 Q940 140 940 530 L940 1920" stroke="#c9a764" strokeWidth={1} fill="none" />
      </svg>
      <Bokeh count={14} />
    </AbsoluteFill>
  );
};

// D：リネンのテーブルクロスに、ドライフラワーの影
const LinenBg: React.FC = () => (
  <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #f5ece0 0%, #e9dccb 60%, #d8c5ad 100%)'}}>
    <svg width={1080} height={1920} style={{position: 'absolute', inset: 0, opacity: 0.4, mixBlendMode: 'multiply'}}>
      <filter id="linen"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.9" numOctaves={2} seed={3} /><feColorMatrix values="0 0 0 0 0.6  0 0 0 0 0.5  0 0 0 0 0.4  0 0 0 0.28 0" /></filter>
      <rect width="100%" height="100%" filter="url(#linen)" />
    </svg>
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, rgba(0,0,0,0) 55%, rgba(70,45,25,0.22) 100%)'}} />
  </AbsoluteFill>
);

const Bg: React.FC<{look: Look}> = ({look}) => (look === 'A' ? <ChapelBg /> : <LinenBg />);

// 金の細い飾り線
const Ornament: React.FC<{w?: number; color: string}> = ({w = 460, color}) => (
  <svg width={w} height={24}>
    <line x1={0} y1={12} x2={w / 2 - 22} y2={12} stroke={color} strokeWidth={1.6} />
    <line x1={w / 2 + 22} y1={12} x2={w} y2={12} stroke={color} strokeWidth={1.6} />
    <path d={`M${w / 2} 2 L${w / 2 + 10} 12 L${w / 2} 22 L${w / 2 - 10} 12 Z`} fill="none" stroke={color} strokeWidth={1.6} />
    <circle cx={w / 2} cy={12} r={3} fill={color} />
  </svg>
);

// 封蝋（D）
const WaxSeal: React.FC<{size?: number}> = ({size = 120}) => (
  <svg width={size} height={size} viewBox="0 0 100 100">
    <defs><radialGradient id="wax" cx="40%" cy="35%"><stop offset="0%" stopColor="#c04a4a" /><stop offset="100%" stopColor="#7a1c22" /></radialGradient></defs>
    <path d="M50 4 C63 6 70 2 78 12 C88 18 96 26 94 40 C99 52 96 64 88 72 C84 84 72 94 58 94 C46 99 32 96 24 88 C12 82 4 70 6 56 C1 44 6 30 14 22 C22 10 36 2 50 4 Z" fill="url(#wax)" />
    <circle cx={50} cy={50} r={30} fill="none" stroke="#5e1218" strokeWidth={2.5} opacity={0.7} />
    <text x={50} y={60} textAnchor="middle" fontFamily='"Cormorant Garamond", serif' fontStyle="italic" fontSize={30} fill="#f3d6c0" opacity={0.9}>L</text>
  </svg>
);

// ===== 冒頭 =====
const Intro: React.FC<{look: Look; part: 1 | 2}> = ({look, part}) => {
  const f = useCurrentFrame();
  const t = TH[look];
  const show = fade(f, XBAR, 18);
  const body = (
    <>
      <div style={{fontFamily: ITALIC_EN, fontStyle: 'italic', fontSize: 64, color: t.gold}}>{look === 'A' ? 'Lala Marché' : "You're invited"}</div>
      <div style={{height: 18}} />
      <Ornament color={t.gold} w={420} />
      <div style={{height: 34}} />
      <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 98, letterSpacing: '0.06em', color: t.ink}}>チャペル</div>
      <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 98, letterSpacing: '0.06em', color: t.ink}}>体験ブース</div>
      <div style={{height: 26}} />
      <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 40, letterSpacing: '0.12em', color: t.soft}}>{PARTS[part].title}</div>
      <div style={{height: 170, display: 'flex', alignItems: 'center'}}>
        <div style={{opacity: show, transform: `translateY(${(1 - show) * 18}px)`, filter: `blur(${(1 - show) * 5}px)`,
          fontFamily: MINCHO, fontWeight: 700, fontSize: 110, color: t.gold}}>ご紹介します</div>
      </div>
      <div style={{fontFamily: SERIF_EN, fontSize: 34, letterSpacing: '0.12em', color: t.ink, border: `1.5px solid ${t.gold}`, padding: '14px 40px 14px 44px'}}>
        12.13 SUN ・ 11:00 START ・ 入場無料
      </div>
    </>
  );
  if (look === 'A') {
    return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -40}}>{body}</AbsoluteFill>;
  }
  // D：招待状のカードとして見せる
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -40}}>
      <div style={{position: 'relative', width: 900, padding: '90px 0 80px', background: '#fffaf2', borderRadius: 10,
        boxShadow: '0 30px 60px rgba(70,45,25,0.28)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'absolute', inset: 22, border: `2px solid ${t.gold}`, borderRadius: 6}} />
        <div style={{position: 'absolute', inset: 32, border: `1px solid ${t.gold}`, borderRadius: 4, opacity: 0.6}} />
        {body}
        <div style={{position: 'absolute', bottom: -60}}><WaxSeal size={130} /></div>
      </div>
    </AbsoluteFill>
  );
};

// ===== 1店舗ずつ =====
const ShopCard: React.FC<{part: 1 | 2; i: number; look: Look}> = ({part, i, look}) => {
  const f = useCurrentFrame();
  const t = TH[look]; const shops = PARTS[part].shops; const k = shops[i];
  const tx = (d: number) => ({opacity: fade(f, d), transform: `translateY(${(1 - fade(f, d)) * 12}px)`});
  const label = (
    <div style={{fontFamily: SERIF_EN, fontSize: 28, letterSpacing: '0.34em', marginRight: '-0.34em', color: t.gold, ...(look === 'A' ? tx(XREV - 6) : {})}}>
      {`EXPERIENCE  ${String(i + 1).padStart(2, '0')} / ${String(shops.length).padStart(2, '0')}`}
    </div>
  );
  const nameSize = k.name.length > 13 ? 66 : k.name.length > 9 ? 78 : 96;
  const texts = (d: number) => (
    <>
      {k.sub && <div style={{...tx(d), fontFamily: ITALIC_EN, fontStyle: 'italic', fontSize: 40, color: t.soft, marginBottom: 2}}>{k.sub}</div>}
      <div style={{...tx(d), fontFamily: MINCHO, fontWeight: 700, fontSize: nameSize, letterSpacing: '0.03em', lineHeight: 1.2, color: t.ink, textAlign: 'center'}}>{k.name}</div>
      <div style={{height: 18}} />
      <div style={{...tx(d + 4), display: 'flex', alignItems: 'center', gap: 18}}>
        <div style={{width: 40, height: 1.5, background: t.gold}} />
        <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: k.desc.length > 14 ? 38 : 46, letterSpacing: '0.06em', color: t.gold}}>{k.desc}</div>
        <div style={{width: 40, height: 1.5, background: t.gold}} />
      </div>
    </>
  );
  if (look === 'A') {
    // 光の中から写真が浮かび上がる。細い金の二重枠
    const lit = fade(f, 0, XREV);
    return (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: 230, paddingBottom: 330}}>
        {label}
        <div style={{height: 34}} />
        <div style={{padding: 12, border: `2px solid ${t.gold}`, background: 'rgba(255,252,245,0.9)', boxShadow: '0 20px 50px rgba(110,80,40,0.25)'}}>
          <div style={{border: `1px solid ${t.gold}`, padding: 6}}>
            <Img src={staticFile('lalamarche/experience/' + k.img)} style={{display: 'block', maxWidth: 900, maxHeight: 760, minWidth: 760, objectFit: 'contain',
              filter: `brightness(${1 + (1 - lit) * 0.9}) saturate(${0.6 + lit * 0.4})`}} />
          </div>
        </div>
        <div style={{height: 46}} />
        {texts(XREV - 2)}
      </AbsoluteFill>
    );
  }
  // D：招待状のカード1枚に写真と店名
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -30}}>
      <div style={{position: 'relative', width: 920, padding: '64px 50px 70px', background: '#fffaf2', borderRadius: 10,
        boxShadow: '0 30px 60px rgba(70,45,25,0.3)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'absolute', inset: 20, border: `2px solid ${t.gold}`, borderRadius: 6}} />
        <div style={{position: 'absolute', inset: 30, border: `1px solid ${t.gold}`, borderRadius: 4, opacity: 0.6}} />
        {label}
        <div style={{height: 30}} />
        <Img src={staticFile('lalamarche/experience/' + k.img)} style={{display: 'block', maxWidth: 780, maxHeight: 640, minWidth: 660, objectFit: 'contain', borderRadius: 4}} />
        <div style={{height: 40}} />
        {texts(XREV - 2)}
      </div>
    </AbsoluteFill>
  );
};

// ===== 全店まとめ・締め =====
// ChatGPT で作った全店まとめ画像があれば使い、なければ写真を並べた仮の一覧を出す
const LineupImage: React.FC<{part: 1 | 2}> = ({part}) => {
  const p = PARTS[part];
  const ready = LINEUP_READY[part];
  if (ready) return <Img src={staticFile('lalamarche/experience/' + p.lineup)} style={{width: 960, display: 'block', boxShadow: '0 24px 60px rgba(60,40,20,0.4)'}} />;
  const cols = p.shops.length === 9 ? 3 : 2;
  return (
    <div style={{width: 960, padding: 34, background: '#fffaf2', boxShadow: '0 24px 60px rgba(60,40,20,0.35)', border: `2px solid ${TH.A.gold}`}}>
      <div style={{textAlign: 'center', fontFamily: MINCHO, fontWeight: 700, fontSize: 44, color: TH.A.ink, marginBottom: 24}}>チャペル体験ブース</div>
      <div style={{display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 18}}>
        {p.shops.map((s, i) => (
          <div key={i} style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
            <Img src={staticFile('lalamarche/experience/' + s.img)} style={{width: '100%', height: cols === 3 ? 200 : 170, objectFit: 'cover'}} />
            <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 26, color: TH.A.ink, marginTop: 8, textAlign: 'center'}}>{`${i + 1}. ${s.name}`}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
// 全店まとめ画像を受け取ったら true にする
export const LINEUP_READY: Record<1 | 2, boolean> = {1: false, 2: false};

const Lineup: React.FC<{part: 1 | 2; look: Look}> = ({part, look}) => {
  const f = useCurrentFrame();
  if (look === 'A') {
    const lit = fade(f, 0, XREV);
    return (
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', filter: `brightness(${1 + (1 - lit) * 0.8})`}}>
        <LineupImage part={part} />
      </AbsoluteFill>
    );
  }
  // D：封筒から一覧のカードが引き出される
  const rise = interpolate(f, [0, 40], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.bezier(0.45, 0, 0.2, 1)});
  const envOut = interpolate(f, [34, 58], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});
  const envY = 1180 + envOut * 900;
  const ty = (1 - rise) * 900;
  return (
    <AbsoluteFill>
      {/* 封筒の背面 */}
      <div style={{position: 'absolute', left: 90, top: envY, width: 900, height: 560, background: '#d9c3a3', borderRadius: 8}} />
      {/* 一覧のカード：封筒の中から上へ */}
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', transform: `translateY(${ty}px)`,
        clipPath: `inset(0 0 ${Math.max(0, 1920 - (envY + 560 - ty))}px 0)`}}>
        <LineupImage part={part} />
      </AbsoluteFill>
      {/* 封筒の前面（三角のふた） */}
      <svg width={1080} height={1920} style={{position: 'absolute', inset: 0}}>
        <path d={`M90 ${envY + 40} L540 ${envY + 330} L990 ${envY + 40} L990 ${envY + 560} L90 ${envY + 560} Z`} fill="#ead8bd" />
        <path d={`M90 ${envY + 560} L470 ${envY + 300} M990 ${envY + 560} L610 ${envY + 300}`} stroke="#cdb391" strokeWidth={2} />
      </svg>
      <div style={{position: 'absolute', left: 475, top: envY + 270}}><WaxSeal size={130} /></div>
    </AbsoluteFill>
  );
};

const EndCard: React.FC<{look: Look; part: 1 | 2}> = ({look, part}) => {
  const f = useCurrentFrame();
  const t = TH[look];
  const st = look === 'A' ? XREV : 10;
  const tx = (d: number) => ({opacity: fade(f, d + st), transform: `translateY(${(1 - fade(f, d + st)) * 14}px)`});
  const body = (
    <>
      <div style={{...tx(0), fontFamily: ITALIC_EN, fontStyle: 'italic', fontSize: 56, color: t.gold}}>Lala Marché</div>
      <div style={{height: 6}} />
      <div style={{...tx(2), fontFamily: MINCHO, fontWeight: 700, fontSize: 92, color: t.ink}}>ララマルシェ</div>
      <div style={{...tx(4), fontFamily: MINCHO, fontWeight: 700, fontSize: 42, letterSpacing: '0.16em', color: t.gold}}>チャペル体験ブース</div>
      <div style={{height: 26}} />
      <div style={{...tx(6), fontFamily: SERIF_EN, fontSize: 38, letterSpacing: '0.08em', color: t.ink}}>2026.12.13 SUN 11:00 START</div>
      <div style={{height: 10}} />
      <div style={{...tx(8), fontFamily: MINCHO, fontWeight: 500, fontSize: 32, letterSpacing: '0.12em', color: t.soft}}>入場無料 ／ ララシャンス ベルアミー</div>
      <div style={{height: 30}} />
      <div style={tx(10)}><Ornament color={t.gold} w={500} /></div>
      <div style={{height: 30}} />
      <div style={{...tx(12), fontFamily: MINCHO, fontWeight: 700, fontSize: 50, letterSpacing: '0.04em', color: t.ink}}>
        {part === 1 ? '気になる体験を、見つけに来てね' : 'お気に入りを、見つけに来てね'}
      </div>
      <div style={{height: 34}} />
      <div style={{...tx(15), display: 'flex', alignItems: 'center', gap: 18, padding: '16px 34px', border: `1.5px solid ${t.gold}`, background: 'rgba(255,252,246,0.7)'}}>
        <svg width={50} height={50} viewBox="0 0 64 64" fill="none" stroke={t.ink} strokeWidth={4}><rect x={6} y={6} width={52} height={52} rx={15} /><circle cx={32} cy={32} r={12} /><circle cx={47} cy={17} r={2.5} fill={t.ink} stroke="none" /></svg>
        <div style={{fontFamily: MINCHO, fontWeight: 500, fontSize: 36, color: t.ink}}>@lalachance_belami_fukui_</div>
      </div>
    </>
  );
  if (look === 'A') return <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -40}}>{body}</AbsoluteFill>;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -40}}>
      <div style={{position: 'relative', width: 920, padding: '90px 0 90px', background: '#fffaf2', borderRadius: 10,
        boxShadow: '0 30px 60px rgba(70,45,25,0.28)', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{position: 'absolute', inset: 22, border: `2px solid ${t.gold}`, borderRadius: 6}} />
        <div style={{position: 'absolute', inset: 32, border: `1px solid ${t.gold}`, borderRadius: 4, opacity: 0.6}} />
        {body}
      </div>
    </AbsoluteFill>
  );
};

// ===== 切り替え =====
// A：前の場面が光に溶けて、次の場面が光の中から現れる
const LightFade: React.FC<{children: React.ReactNode; dur: number; enter?: boolean; exit?: boolean}> = ({children, dur, enter = true, exit = true}) => {
  const f = useCurrentFrame();
  // 前の場面が先に光へ溶け、少し遅れて次の場面が現れる（二重に重ならない）
  const c = (x: number, a0: number, a1: number) => interpolate(x, [a0, a1], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.quad)});
  const a = enter ? c(f, XREV * 0.45, XREV) : 1;
  const b = exit ? 1 - c(f - (dur - XREV), 0, XREV * 0.55) : 1;
  return <AbsoluteFill style={{opacity: Math.min(a, b)}}>{children}</AbsoluteFill>;
};
// 切り替えの瞬間に中央がふわっと明るくなる光
const Glow: React.FC = () => {
  const f = useCurrentFrame();
  const g = interpolate(f, [0, XREV * 0.5, XREV], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{pointerEvents: 'none', opacity: g * 0.8, background: 'radial-gradient(ellipse at 50% 42%, rgba(255,250,235,1) 0%, rgba(255,240,210,0.5) 35%, rgba(255,240,210,0) 70%)'}} />;
};
// D：新しいカードが、左端を軸に表紙をめくるように重なる
const CardTurn: React.FC<{children: React.ReactNode; enter?: boolean}> = ({children, enter = true}) => {
  const f = useCurrentFrame();
  const p = enter ? glide(f) : 1;
  if (p >= 1) return <AbsoluteFill>{children}</AbsoluteFill>;
  const ang = (1 - p) * 95;
  return (
    <AbsoluteFill style={{perspective: 2400}}>
      <AbsoluteFill style={{transformOrigin: '60px 50%', transform: `rotateY(${ang}deg)`, backfaceVisibility: 'hidden', filter: `brightness(${1 - (1 - p) * 0.25})`}}>
        {children}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const Experience: React.FC<{look: Look; part: 1 | 2}> = ({look, part}) => {
  useFonts();
  const shops = PARTS[part].shops;
  const LINEUP = INTRO + shops.length * XBAR;
  const END = LINEUP + 2 * XBAR;
  const TOTAL = expTotal(part);
  const D = XBAR + XREV;
  const wrap = (dur: number, node: React.ReactNode, opts: {enter?: boolean; exit?: boolean} = {}) =>
    look === 'A'
      ? <LightFade dur={dur} {...opts}>{node}</LightFade>
      : <CardTurn enter={opts.enter}>{node}</CardTurn>;
  return (
    <AbsoluteFill style={{background: TH[look].bg}}>
      <Bg look={look} />
      <Sequence from={0} durationInFrames={INTRO + XREV}>{wrap(INTRO + XREV, <Intro look={look} part={part} />, {enter: false})}</Sequence>
      {shops.map((_, i) => (
        <Sequence key={i} from={INTRO + i * XBAR} durationInFrames={D}>{wrap(D, <ShopCard part={part} i={i} look={look} />)}</Sequence>
      ))}
      <Sequence from={LINEUP} durationInFrames={END - LINEUP + XREV}>
        {look === 'A' ? wrap(END - LINEUP + XREV, <Lineup part={part} look={look} />) : <Lineup part={part} look={look} />}
      </Sequence>
      <Sequence from={END} durationInFrames={TOTAL - END}>{wrap(TOTAL - END, <EndCard look={look} part={part} />, {exit: false})}</Sequence>
      {look === 'A' && new Array(shops.length + 2).fill(0).map((_, i) => (
        <Sequence key={'g' + i} from={INTRO + i * XBAR} durationInFrames={XREV}><Glow /></Sequence>
      ))}
    </AbsoluteFill>
  );
};


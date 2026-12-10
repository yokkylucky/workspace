import React from 'react';
import {AbsoluteFill, Img, Sequence, interpolate, staticFile, useCurrentFrame} from 'remotion';
import {
  BROWN, CREAM, Divider, GOLD, GOLD_LIGHT, GoldFrame, Garland, Bokeh, InstaIcon, MINCHO, Photo, SERIF_EN, Snow,
  ease, goldText, jpBody, textShadow, useFonts,
} from './LalaMarche';

// BGM（stage_festive, 126.3bpm）の1小節 = 1.9秒 = 57フレーム。切り替えはすべて小節の頭に合わせる
export const BAR = 57;
const INTRO = 2 * BAR;
// 出演時間は進行表に合わせる。ただし ADVANSTAR / STUDIO REBEL は進行表で名前が入れ替わっていたため、各チームの告知投稿の時間・内容に合わせる
export const TEAMS = [
  {img: 't01.jpg', h: 520, sub: '', name: '福井中高ダンス部', time: '11:00 – 11:10', genre: 'ダンス'},
  {img: 't02.jpg', h: 450, sub: "girl's hiphop class", name: 'vivi', time: '11:10 – 11:16', genre: 'キッズダンス'},
  {img: 't03.jpg', h: 726, sub: 'milky pop / K☆five / Push color / RIP star', name: 'Legend of You', time: '11:16 – 11:40', genre: 'キッズダンス'},
  {img: 't04.jpg', h: 520, sub: 'Dance Studio', name: 'HighHopes', time: '11:40 – 12:10', genre: 'キッズダンス'},
  {img: 't06.jpg', h: 500, sub: '', name: 'ADVANSTAR', time: '12:15 – 12:45', genre: 'ブレイキン & ワック'},
  {img: 't05.jpg', h: 552, sub: '', name: 'STUDIO REBEL', time: '12:50 – 13:05', genre: 'ダンス'},
  {img: 't07.jpg', h: 520, sub: 'cheer dance team', name: 'shiny kids', time: '13:05 – 13:20', genre: 'チアダンス'},
  {img: 't08.jpg', h: 500, sub: '', name: '棗OBAN太鼓', time: '13:20 – 13:40', genre: '和太鼓'},
  {img: 't09.jpg', h: 480, sub: '和太鼓塾', name: '天馬', time: '13:45 – 14:05', genre: '和太鼓'},
  {img: 't10.jpg', h: 500, sub: '福井高校', name: '芸能部', time: '14:35 – 15:15', genre: 'バンド'},
  {img: 't11.jpg', h: 520, sub: '福井大学アカペラサークル', name: 'ふれんど', time: '15:20 – 15:45', genre: 'アカペラ'},
  {img: 't12.jpg', h: 500, sub: '', name: '雅夢舎楽', time: '15:50 – 16:00', genre: 'よさこい'},
];
const LINEUP = INTRO + TEAMS.length * BAR;
const END = LINEUP + 2 * BAR;
export const STAGE_TOTAL = END + BAR + 66; // 最後の小節＋余韻（2.2秒）= 34.5秒

const pop = (f: number, d = 0, len = 8) =>
  interpolate(f - d, [0, len], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: ease});

// 拍に合わせた短い光（切り替えの瞬間）
const BeatFlash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 2, 7], [0.32, 0.18, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, rgba(255,226,160,1), rgba(255,200,120,0.4) 60%, transparent)', opacity: o, mixBlendMode: 'screen'}} />;
};

// 冒頭：0フレーム目から「出演チーム」→ 1小節目の頭で「ご紹介します！」がドン
const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const shots = ['t06.jpg', 't12.jpg', 't04.jpg', 't09.jpg'];
  const half = Math.round(BAR / 2);
  const hit = pop(f, BAR, 5);                       // 1.9秒で「ご紹介します！」
  const slam = f >= BAR ? 1 + 0.35 * Math.pow(1 - Math.min(1, (f - BAR) / 6), 2) : 0;
  const shake = f >= BAR && f < BAR + 6 ? Math.sin(f * 3.1) * (BAR + 6 - f) * 2.2 : 0;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      {shots.map((sh, i) => (
        <Sequence key={sh} from={i * half} durationInFrames={i === 3 ? INTRO - 3 * half : half}>
          <Photo src={'stage/' + sh} dur={half} from={1.35} to={1.42} blur={4} dim={0.68} />
          <BeatFlash />
        </Sequence>
      ))}
      <Garland y={40} sag={170} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -40}}>
        <div style={{fontFamily: SERIF_EN, fontSize: 36, letterSpacing: '0.4em', marginRight: '-0.4em', color: GOLD_LIGHT, textShadow}}>LALA MARCHE STAGE</div>
        <div style={{height: 30}} />
        <div style={{...jpBody, fontWeight: 700, fontSize: 96, letterSpacing: '0.1em', transform: `scale(${1 + 0.03 * Math.sin(f / 4)})`}}>出演チーム</div>
        <div style={{height: 10}} />
        <div style={{height: 200, display: 'flex', alignItems: 'center'}}>
          {f >= BAR && <div style={{opacity: hit, transform: `scale(${slam}) rotate(${-4 * (1 - hit)}deg)`}}>
            <div style={{fontFamily: MINCHO, fontWeight: 700, fontSize: 150, letterSpacing: '0.02em', ...goldText}}>ご紹介します!</div>
          </div>}
        </div>
        <div style={{height: 24}} />
        <div style={{
          fontFamily: MINCHO, fontWeight: 700, fontSize: 40, letterSpacing: '0.1em', color: BROWN,
          padding: '14px 44px 14px 50px', borderRadius: 999, background: `linear-gradient(180deg, ${GOLD_LIGHT}, ${GOLD})`,
          boxShadow: '0 6px 24px rgba(0,0,0,0.35)',
        }}>12.13 SUN ・ 11:00 START ・ 入場無料</div>
      </AbsoluteFill>
      {f >= BAR && <Sequence from={BAR}><BigFlash /></Sequence>}
      <GoldFrame />
    </AbsoluteFill>
  );
};

// 「ーン！」の瞬間の強い光
const BigFlash: React.FC = () => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 1, 9], [0.85, 0.55, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 42%, #fff6dc, rgba(255,214,140,0.6) 45%, transparent 75%)', opacity: o, mixBlendMode: 'screen'}} />;
};

// 4チームごとのブロックで色味を変えて、飽きない流れにする（金 → クリスマスレッド → グリーン）
const BLOCK_TINT = ['255,190,90', '225,45,60', '30,170,100'];
const ENTER_FROM = [[-1, 0], [1, 0], [0, 1], [0, -1]];

// 1チーム = 1小節。全チーム同じ長さ・同じ扱い
const TeamCard: React.FC<{i: number}> = ({i}) => {
  const f = useCurrentFrame();
  const t = TEAMS[i];
  const enter = pop(f, 0, 6);
  const dir = ENTER_FROM[i % 4];
  const fly = Math.pow(1 - enter, 2);
  const shake = f < 7 ? Math.sin(f * 2.7) * (7 - f) * 2.6 : 0;
  const block = Math.floor(i / 4);
  // 拍ごとに小さく弾む（四つ打ちのキックに合わせる）
  const ph = (f % (BAR / 4)) / (BAR / 4);
  const pulse = 0.022 * Math.pow(1 - ph, 3);
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.7}px)`}}>
      <Photo src={'stage/' + t.img} dur={BAR} from={1.5} to={1.58} blur={26} dim={0.5} />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 45%, rgba(30,16,6,0.15), rgba(30,16,6,0.7) 80%)'}} />
      <AbsoluteFill style={{background: `radial-gradient(ellipse 75% 45% at 50% 42%, rgba(${BLOCK_TINT[block]},0.62), rgba(${BLOCK_TINT[block]},0.22) 55%, transparent 80%)`, mixBlendMode: 'screen'}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', paddingTop: 250, paddingBottom: 380}}>
        <div style={{fontFamily: SERIF_EN, fontSize: 30, letterSpacing: '0.34em', marginRight: '-0.34em', color: GOLD_LIGHT, textShadow, opacity: pop(f, 1, 6)}}>
          {`STAGE  ${String(i + 1).padStart(2, '0')} / ${TEAMS.length}`}
        </div>
        <div style={{height: 34}} />
        <div style={{
          opacity: Math.min(1, enter * 1.6), transform: `translate(${dir[0] * 700 * fly}px, ${dir[1] * 700 * fly}px) scale(${1.25 - 0.25 * enter + pulse}) rotate(${(i % 2 ? 1 : -1) * 6 * fly}deg)`,
          border: `2px solid ${GOLD}`, padding: 10, background: 'rgba(42,26,15,0.55)', boxShadow: '0 18px 50px rgba(0,0,0,0.55)',
        }}>
          <div style={{overflow: 'hidden', width: 960, height: t.h}}>
            <Img src={staticFile('lalamarche/stage/' + t.img)} style={{
              display: 'block', width: '100%', height: '100%', objectFit: t.img === 't02.jpg' ? 'contain' : 'cover',
              transform: `scale(${1 + 0.035 * (f / BAR)})`,
            }} />
          </div>
        </div>
        <div style={{height: 44}} />
        <div style={{opacity: pop(f, 3, 7), transform: `translateY(${(1 - pop(f, 3, 7)) * 20}px)`, fontFamily: SERIF_EN, fontSize: 96, lineHeight: 1, ...goldText}}>{t.time}</div>
        <div style={{height: 26}} />
        {t.sub && <div style={{opacity: pop(f, 5, 7), ...jpBody, fontSize: 32, letterSpacing: '0.06em', marginBottom: 8}}>{t.sub}</div>}
        <div style={{opacity: pop(f, 5, 7), transform: `translateY(${(1 - pop(f, 5, 7)) * 18}px)`, ...jpBody, fontWeight: 700, fontSize: 80, letterSpacing: '0.05em', lineHeight: 1.2}}>{t.name}</div>
        <div style={{height: 22}} />
        <div style={{opacity: pop(f, 7, 7), fontFamily: MINCHO, fontWeight: 700, fontSize: 34, letterSpacing: '0.2em', color: CREAM, border: `1.5px solid ${GOLD}`, padding: '8px 26px 8px 32px', background: 'rgba(42,26,15,0.55)'}}>{t.genre}</div>
      </AbsoluteFill>
      <GoldFrame />
      <BigFlash />
    </AbsoluteFill>
  );
};

// 全チームの告知画像
const Lineup: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: BROWN}}>
      <AbsoluteFill style={{opacity: pop(f, 0, 4), transform: `scale(${1 + 0.4 * Math.pow(1 - pop(f, 0, 7), 2) + 0.05 * (f / (2 * BAR))}) translate(${f < 8 ? Math.sin(f * 2.9) * (8 - f) * 3 : 0}px, 0)`}}>
        <Img src={staticFile('lalamarche/stage/lineup.jpg')} style={{width: '100%', height: '100%', objectFit: 'cover'}} />
      </AbsoluteFill>
      <BigFlash />
    </AbsoluteFill>
  );
};

const EndCard: React.FC = () => {
  const f = useCurrentFrame();
  const fu = (d: number) => ({opacity: pop(f, d, 10), transform: `translateY(${(1 - pop(f, d, 10)) * 20}px)`});
  return (
    <AbsoluteFill>
      <Photo src="c5_stage_v2.jpg" dur={STAGE_TOTAL - END} from={1.12} to={1.04} blur={6} dim={0.6} />
      <Bokeh count={22} />
      <Garland y={40} sag={170} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', top: -60}}>
        <div style={{...fu(0), fontFamily: SERIF_EN, fontSize: 34, letterSpacing: '0.42em', marginRight: '-0.42em', ...goldText}}>LALA MARCHE STAGE</div>
        <div style={{height: 14}} />
        <div style={{...fu(3), fontFamily: MINCHO, fontWeight: 700, fontSize: 104, ...goldText}}>ララマルシェ</div>
        <div style={{height: 22}} />
        <div style={{...fu(6), fontFamily: SERIF_EN, fontSize: 40, letterSpacing: '0.08em', color: CREAM, textShadow}}>2026.12.13 SUN</div>
        <div style={{height: 8}} />
        <div style={{...fu(8), fontFamily: SERIF_EN, fontSize: 40, letterSpacing: '0.08em', color: CREAM, textShadow}}>STAGE 11:00 – 16:00</div>
        <div style={{height: 12}} />
        <div style={{...fu(10), ...jpBody, fontSize: 34, letterSpacing: '0.12em'}}>入場無料 ／ ララシャンス ベルアミー</div>
        <div style={{height: 40}} />
        <div style={fu(13)}><Divider width={600} /></div>
        <div style={{height: 40}} />
        <div style={{...fu(16), ...jpBody, fontWeight: 700, fontSize: 52, letterSpacing: '0.08em'}}>当日のステージを、お楽しみに!</div>
        <div style={{height: 40}} />
        <div style={{...fu(20), display: 'flex', alignItems: 'center', gap: 20, padding: '20px 40px', border: `1.5px solid ${GOLD}`, background: 'rgba(42,26,15,0.5)'}}>
          <InstaIcon size={58} />
          <div style={{fontFamily: MINCHO, fontWeight: 500, fontSize: 40, letterSpacing: '0.03em', color: CREAM}}>@lalachance_belami_fukui_</div>
        </div>
      </AbsoluteFill>
      <GoldFrame />
      <BeatFlash />
    </AbsoluteFill>
  );
};

export const StageBooth: React.FC = () => {
  useFonts();
  return (
    <AbsoluteFill style={{background: BROWN}}>
      <Sequence from={0} durationInFrames={INTRO}><Intro /></Sequence>
      {TEAMS.map((_, i) => (
        <Sequence key={i} from={INTRO + i * BAR} durationInFrames={BAR}><TeamCard i={i} /></Sequence>
      ))}
      <Sequence from={LINEUP} durationInFrames={END - LINEUP}><Lineup /></Sequence>
      <Sequence from={END} durationInFrames={STAGE_TOTAL - END}><EndCard /></Sequence>
      <Snow count={50} opacity={0.7} />
    </AbsoluteFill>
  );
};

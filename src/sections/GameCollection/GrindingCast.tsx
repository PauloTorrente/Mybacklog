import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import styled, { keyframes } from 'styled-components';
import logo from '../../assets/grindingcast/logo.webp';
import { useRadioKeys } from './useRadioKeys';
import {
  day,
  dayMonth,
  daysUntil,
  episodes,
  GRINDINGCAST_PASSWORD,
  longDate,
  longToday,
  meetings,
  monthlyLoad,
  monthName,
  nextEpisode,
  nextMeeting,
  PEOPLE,
  PERSON_COLOR,
  recordingsFor,
  shortDate,
  spanText,
  statusOf,
  TIGHT_DAYS,
  tightFor,
  tightPairs,
  weeksText,
  type Episode,
  type Kind,
  type Tag,
  type Who,
} from '../../data/grindingcast';

/* Colours taken from the GrindingCast logo. */
const ORANGE = '#F26A1B';
const ORANGE_DEEP = '#C2410C';
const YELLOW = '#FFD23F';
const RED = '#E0245E';
const NIGHT = '#1F1308';

const KEY = 'grindingcast-liberado';

export function isGrindingCastUnlocked(): boolean {
  try {
    return sessionStorage.getItem(KEY) === '1';
  } catch {
    return false;
  }
}

function unlock() {
  try {
    sessionStorage.setItem(KEY, '1');
  } catch {
    /* private window: the password is asked again next time */
  }
}

/** The logo's halftone dots, drawn in CSS. */
const halftone = `radial-gradient(rgba(255, 255, 255, 0.16) 22%, transparent 24%) 0 0 / 14px 14px`;

const ease = [0.22, 1, 0.36, 1] as const;

/* ---------------------------------------------------------------- password */

const Overlay = styled(motion.div)`
  position: fixed;
  inset: 0;
  z-index: 60;
  display: grid;
  place-items: center;
  padding: 16px;
  background: rgba(31, 19, 8, 0.62);
`;

const shake = keyframes`
  10%, 90% { transform: translateX(-2px); }
  20%, 80% { transform: translateX(4px); }
  30%, 50%, 70% { transform: translateX(-8px); }
  40%, 60% { transform: translateX(8px); }
`;

const Gate = styled(motion.form)`
  width: min(380px, 100%);
  display: grid;
  gap: 1rem;
  padding: 1.5rem;
  border-radius: 1.5rem;
  background: ${halftone}, linear-gradient(160deg, ${ORANGE}, ${ORANGE_DEEP});
  color: #fff;
  box-shadow: 0 30px 80px rgba(31, 19, 8, 0.45);
  text-align: center;

  &.wrong { animation: ${shake} 0.45s; }

  img { justify-self: center; width: 132px; height: 132px; border-radius: 1.25rem; box-shadow: 0 10px 30px rgba(31, 19, 8, 0.35); }
  h3 { margin: 0; font-size: 1.35rem; }
  p { margin: 0; font-weight: 600; opacity: 0.92; }

  input {
    width: 100%;
    min-height: 48px;
    padding: 0 1rem;
    border-radius: 0.9rem;
    border: 2px solid transparent;
    background: #fff;
    color: ${NIGHT};
    font: inherit;
    font-size: 1.05rem;
    text-align: center;
    letter-spacing: 0.08em;
    &:focus-visible { outline: none; border-color: ${YELLOW}; box-shadow: 0 0 0 4px rgba(255, 210, 63, 0.45); }
  }
  .error { min-height: 1.3em; color: #fff; font-weight: 800; }
  .row { display: flex; gap: 0.6rem; }
  button {
    flex: 1;
    min-height: 46px;
    border-radius: 999px;
    font: inherit;
    font-weight: 800;
    cursor: pointer;
    &:focus-visible { outline: 3px solid ${YELLOW}; outline-offset: 2px; }
  }
  .enter { border: 0; background: ${NIGHT}; color: #fff; }
  .cancel { border: 2px solid rgba(255, 255, 255, 0.7); background: transparent; color: #fff; }
`;

export function GrindingCastGate({ onUnlock, onCancel }: { onUnlock: () => void; onCancel: () => void }) {
  const [value, setValue] = useState('');
  const [wrong, setWrong] = useState(0);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    input.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCancel();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onCancel]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (value === GRINDINGCAST_PASSWORD) {
      unlock();
      onUnlock();
    } else {
      setWrong((n) => n + 1);
      setValue('');
      input.current?.focus();
    }
  };

  return createPortal(
    <Overlay initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onCancel}>
      <Gate
        key={wrong}
        className={wrong ? 'wrong' : undefined}
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="gc-gate-title"
        initial={{ opacity: 0, y: 30, scale: 0.92 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 22 }}
      >
        <img src={logo} alt="" />
        <h3 id="gc-gate-title">Área do GrindingCast</h3>
        <p>Digite a senha para ver a agenda de gravações.</p>
        <input
          ref={input}
          type="password"
          autoComplete="current-password"
          aria-label="Senha"
          aria-invalid={wrong > 0}
          aria-describedby="gc-gate-error"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
        <div id="gc-gate-error" className="error" role="alert">{wrong > 0 ? 'Senha incorreta' : ''}</div>
        <div className="row">
          <button type="button" className="cancel" onClick={onCancel}>Voltar</button>
          <button type="submit" className="enter">Entrar</button>
        </div>
      </Gate>
    </Overlay>,
    document.body,
  );
}

/* ---------------------------------------------------------------- presentation */

const TEAL = '#0E7490';
const KIND_LABEL: Record<Kind, string> = { episode: 'GrindingCast', questlog: 'Questlog', meeting: 'Reunião' };
const TAG_LABEL: Record<Tag, string> = { fria: 'Pauta fria', complexo: 'Complexo' };
const WINDOW_KEY = 'grindingcast-janela';

function readWindow(): Who {
  try {
    const v = localStorage.getItem(WINDOW_KEY);
    return v === 'todos' || (PEOPLE as readonly string[]).includes(v ?? '') ? (v as Who) : 'todos';
  } catch {
    return 'todos';
  }
}

const Wrap = styled.div`
  display: grid;
  gap: 1.5rem;
`;

const Hero = styled(motion.header)`
  position: relative;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  gap: 1.5rem;
  padding: 1.5rem;
  border-radius: 1.5rem;
  overflow: hidden;
  color: #fff;
  background: ${halftone}, linear-gradient(120deg, ${ORANGE} 0%, ${ORANGE_DEEP} 100%);
  box-shadow: 0 18px 50px rgba(194, 65, 12, 0.28);

  img { width: 150px; height: 150px; border-radius: 1.25rem; box-shadow: 0 12px 30px rgba(31, 19, 8, 0.35); }
  .eyebrow { margin: 0; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.16em; text-transform: uppercase; color: ${YELLOW}; }
  h2 { margin: 0.2rem 0 0.4rem; font-size: clamp(1.8rem, 5vw, 2.8rem); line-height: 1.05; }
  .lead { margin: 0; font-weight: 600; font-size: 1.05rem; max-width: 40rem; }

  @media (max-width: 640px) {
    grid-template-columns: minmax(0, 1fr);
    justify-items: start;
    img { width: 96px; height: 96px; }
  }
`;

/* One small window per person: pick yours and the page shows only your agenda. */
const Windows = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 140px), 1fr));
  gap: 0.75rem;

  /* All seven in one row on a wide screen. */
  @media (min-width: 1000px) {
    grid-template-columns: repeat(7, minmax(0, 1fr));
  }
  @media (max-width: 480px) {
    gap: 0.6rem;
    .next { display: none; }
  }
`;

const Win = styled(motion.button)<{ $color: string; $active: boolean }>`
  display: grid;
  grid-template-rows: auto 1fr;
  padding: 0;
  border-radius: 1rem;
  overflow: hidden;
  border: 2px solid ${({ $active, $color }) => ($active ? $color : 'rgba(148, 163, 184, 0.3)')};
  background: #fff;
  color: ${NIGHT};
  font: inherit;
  text-align: left;
  cursor: pointer;
  box-shadow: ${({ $active, $color }) => ($active ? `0 14px 34px ${$color}55` : '0 6px 18px rgba(30, 64, 120, 0.08)')};
  transition: border-color 0.2s, box-shadow 0.2s;

  &:focus-visible { outline: 3px solid ${({ $color }) => $color}; outline-offset: 3px; }

  .bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 0.5rem;
    padding: 0.45rem 0.7rem;
    background: ${({ $color }) => $color};
    color: #fff;
    font-family: ${({ theme }) => theme.font.heading};
    font-weight: 700;
    font-size: 1rem;
  }
  .bar i { display: flex; gap: 4px; }
  .bar i b { width: 8px; height: 8px; border-radius: 2px; background: rgba(255, 255, 255, 0.55); }
  .body { display: grid; gap: 0.25rem; padding: 0.65rem 0.75rem 0.75rem; }
  .n { font-family: ${({ theme }) => theme.font.heading}; font-size: 1.6rem; font-weight: 700; line-height: 1; }
  .n small { font-family: ${({ theme }) => theme.font.body}; font-size: 0.8rem; font-weight: 700; color: ${({ theme }) => theme.color.muted}; }
  .next { font-size: 0.78rem; font-weight: 700; color: ${({ theme }) => theme.color.muted}; line-height: 1.25; }
  .next b { color: ${({ $color }) => $color}; }
  .load { display: grid; grid-template-columns: repeat(12, 1fr); gap: 2px; margin-top: 0.35rem; }
  .load span { height: 14px; border-radius: 3px; background: rgba(148, 163, 184, 0.18); }
  .months { display: grid; grid-template-columns: repeat(12, 1fr); font-size: 0.55rem; font-weight: 800; color: ${({ theme }) => theme.color.muted}; text-align: center; text-transform: uppercase; }
  .warn { margin-top: 0.2rem; font-size: 0.72rem; font-weight: 800; color: ${RED}; }
`;

const Chips = styled.span`
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;

  span { padding: 0.12rem 0.55rem; border-radius: 999px; color: #fff; font-size: 0.72rem; font-weight: 800; }
  span.guest { background: rgba(148, 163, 184, 0.22); color: inherit; }
`;

function People({ e }: { e: Episode }) {
  if (e.kind === 'meeting') return <Chips><span style={{ background: ORANGE_DEEP }}>Todos</span></Chips>;
  return (
    <Chips>
      {e.people.map((p) => (
        <span key={p} style={{ background: PERSON_COLOR[p] }}>{p}</span>
      ))}
      {e.guests?.map((g) => (
        <span key={g} className="guest">{g} (convidado)</span>
      ))}
    </Chips>
  );
}

/* Next recording: the date is the star. */
const Next = styled(motion.section)`
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
  min-height: 320px;
  border-radius: 1.5rem;
  overflow: hidden;
  background: ${halftone}, linear-gradient(120deg, #3a1d08, ${NIGHT});
  color: #fff;
  box-shadow: 0 24px 60px rgba(31, 19, 8, 0.3);

  .art { position: absolute; inset: 0; background-size: cover; background-position: center; }
  .art::after {
    content: '';
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, ${NIGHT} 0%, rgba(31, 19, 8, 0.92) 38%, rgba(31, 19, 8, 0.25) 75%, rgba(31, 19, 8, 0.1) 100%);
  }
  .body { position: relative; display: grid; align-content: center; gap: 0.35rem; padding: 2rem; }
  .tags { display: flex; flex-wrap: wrap; gap: 0.4rem; }
  .tag { padding: 0.3rem 0.8rem; border-radius: 999px; background: ${YELLOW}; color: ${NIGHT}; font-size: 0.75rem; font-weight: 900; letter-spacing: 0.12em; text-transform: uppercase; }
  .tag.soft { background: rgba(255, 255, 255, 0.16); color: #fff; }
  h3 { margin: 0.5rem 0 0.2rem; font-size: clamp(1.4rem, 3.6vw, 2rem); line-height: 1.1; }
  .when { margin-top: 0.8rem; font-size: 0.8rem; font-weight: 800; letter-spacing: 0.14em; text-transform: uppercase; color: ${YELLOW}; }
  .date { font-family: ${({ theme }) => theme.font.heading}; font-size: clamp(2.2rem, 7vw, 3.6rem); font-weight: 700; line-height: 1; }
  .count { display: flex; align-items: baseline; gap: 0.5rem; margin-top: 0.4rem; font-weight: 700; }
  .count b { font-family: ${({ theme }) => theme.font.heading}; font-size: 2.4rem; color: ${YELLOW}; line-height: 1; }
  .limit { margin-top: 1rem; font-size: 0.85rem; opacity: 0.75; }
  .road { display: grid; gap: 0.35rem; margin-top: 1rem; max-width: 26rem; }
  .road .ends { display: flex; justify-content: space-between; font-size: 0.75rem; font-weight: 800; letter-spacing: 0.06em; text-transform: uppercase; }
  .road .ends .from { color: #fff; opacity: 0.85; }
  .road .ends .to { color: ${YELLOW}; }
  .road .weeks { display: flex; gap: 3px; height: 16px; }
  .road .weeks span { flex: 1; border-radius: 2px; background: linear-gradient(180deg, ${YELLOW}, ${ORANGE}); transform-origin: bottom; }
  .road .weeks span:first-child { background: ${RED}; }
  .road .hint { font-size: 0.72rem; opacity: 0.6; }
  .road .span { font-weight: 700; font-size: 0.95rem; }

  @media (max-width: 760px) {
    grid-template-columns: minmax(0, 1fr);
    .art::after { background: linear-gradient(0deg, ${NIGHT} 0%, rgba(31, 19, 8, 0.9) 55%, rgba(31, 19, 8, 0.35) 100%); }
    .body { padding: 9rem 1.25rem 1.5rem; }
  }
`;

const Panel = styled(motion.section)`
  padding: 1.5rem;
  border-radius: 1.5rem;
  background: rgba(255, 255, 255, 0.92);
  border: 1px solid #fff;
  box-shadow: 0 8px 32px rgba(30, 64, 120, 0.08);

  h3 { margin: 0 0 1.1rem; font-size: 1.3rem; }
  h3 small { display: block; margin-top: 0.15rem; font-family: ${({ theme }) => theme.font.body}; font-size: 0.85rem; font-weight: 600; color: ${({ theme }) => theme.color.muted}; }

  @media (max-width: 480px) { padding: 1.1rem; }
`;

/* Meetings and tight weeks side by side. */
const Pair = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  align-items: start;
  gap: 1.5rem;
`;

const Meets = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;

  li { display: grid; padding: 0.5rem 0.8rem; border-radius: 0.9rem; background: rgba(148, 163, 184, 0.12); line-height: 1.2; }
  li b { font-family: ${({ theme }) => theme.font.heading}; font-size: 1.05rem; }
  li small { font-size: 0.75rem; font-weight: 700; color: ${({ theme }) => theme.color.muted}; }
  li.next { background: ${ORANGE}; color: #fff; }
  li.next small { color: #fff; opacity: 0.9; }
  li.past { opacity: 0.5; }
`;

const Tight = styled.ul`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 0.6rem;

  li { display: grid; gap: 0.15rem; padding: 0.6rem 0.8rem; border-radius: 0.9rem; border-left: 4px solid ${RED}; background: rgba(224, 36, 94, 0.06); font-size: 0.88rem; }
  li .who { font-weight: 800; }
  li .gap { font-weight: 800; color: ${RED}; }
  .ok { color: ${({ theme }) => theme.color.muted}; font-weight: 600; }
`;

/* Timeline: one row per recording across the months. */
const Gantt = styled.div`
  display: grid;
  gap: 0.3rem;

  .months, .row { display: grid; grid-template-columns: 230px minmax(0, 1fr); align-items: center; gap: 1rem; }
  .ticks { position: relative; height: 1.4rem; }
  .ticks span { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; font-size: 0.72rem; font-weight: 800; text-transform: uppercase; color: ${({ theme }) => theme.color.muted}; }
  .ticks span.year { color: ${ORANGE_DEEP}; }
  .ticks .now { top: 1.45rem; padding: 0.05rem 0.45rem; border-radius: 999px; background: ${RED}; color: #fff; text-transform: none; font-size: 0.68rem; }
  .ticks.with-now { height: 2.9rem; }
  .name { min-width: 0; font-weight: 800; font-size: 0.88rem; line-height: 1.15; }
  .name .t { display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .name small { display: flex; align-items: center; gap: 0.3rem; font-weight: 700; font-size: 0.72rem; color: ${({ theme }) => theme.color.muted}; }
  .name small i { width: 9px; height: 9px; border-radius: 50%; flex: none; }
  .track {
    position: relative;
    height: 40px;
    border-radius: 12px;
    background: repeating-linear-gradient(90deg, rgba(148, 163, 184, 0.16) 0 1px, transparent 1px calc(100% / var(--months)));
  }
  .window { position: absolute; top: 50%; height: 10px; margin-top: -5px; border-radius: 5px; background: linear-gradient(90deg, rgba(242, 106, 27, 0.55), rgba(242, 106, 27, 0.12)); transform-origin: left center; }
  .questlog .window { background: linear-gradient(90deg, rgba(14, 116, 144, 0.5), rgba(14, 116, 144, 0.1)); }
  .pin { position: absolute; top: 50%; width: 20px; height: 20px; margin: -10px 0 0 -10px; border-radius: 50%; background: ${ORANGE}; border: 4px solid ${YELLOW}; box-shadow: 0 4px 12px rgba(194, 65, 12, 0.45); }
  .questlog .pin { background: ${TEAL}; border-color: #A5F3FC; box-shadow: 0 4px 12px rgba(14, 116, 144, 0.4); }
  .pin.next { width: 28px; height: 28px; margin: -14px 0 0 -14px; }
  .end { position: absolute; top: 50%; width: 3px; height: 18px; margin: -9px 0 0 -1px; border-radius: 2px; background: rgba(194, 65, 12, 0.5); }
  .today { position: absolute; top: -4px; bottom: -4px; width: 2px; margin-left: -1px; background: ${RED}; }
  .meet { position: absolute; top: 0; bottom: 0; border-left: 2px dotted rgba(31, 19, 8, 0.28); }
  .ticks .meet-mark { top: auto; bottom: -2px; width: 10px; height: 10px; padding: 0; background: ${NIGHT}; transform: translateX(-50%) rotate(45deg); border-radius: 2px; }
  /* From today to the recording: how far it still is. */
  .dist { position: absolute; top: 50%; height: 0; border-top: 2px dashed rgba(224, 36, 94, 0.5); transform-origin: left center; }
  .dist-label { position: absolute; top: 0; transform: translateX(-50%); white-space: nowrap; font-size: 0.66rem; font-weight: 800; color: ${RED}; }

  @media (max-width: 640px) {
    .months, .row { grid-template-columns: minmax(0, 1fr); gap: 0.2rem; }
    .months .spacer { display: none; }
    .row { margin-top: 0.45rem; }
    .ticks span.m:nth-child(even) { display: none; }
    .ticks small { display: none; }
  }
`;

const Legend = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 1.1rem;
  margin: -0.4rem 0 1rem;
  font-size: 0.8rem;
  font-weight: 700;
  color: ${({ theme }) => theme.color.muted};

  span { display: inline-flex; align-items: center; gap: 0.4rem; }
  i { display: inline-block; }
  .ep { width: 12px; height: 12px; border-radius: 50%; background: ${ORANGE}; box-shadow: 0 0 0 3px ${YELLOW}; }
  .ql { width: 12px; height: 12px; border-radius: 50%; background: ${TEAL}; box-shadow: 0 0 0 3px #A5F3FC; }
  .win { width: 24px; height: 6px; border-radius: 3px; background: rgba(242, 106, 27, 0.45); }
  .dash { width: 24px; border-top: 2px dashed ${RED}; }
  .now { width: 2px; height: 14px; background: ${RED}; }
  .mt { width: 9px; height: 9px; background: ${NIGHT}; transform: rotate(45deg); border-radius: 2px; }
`;

const Cards = styled.ol`
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
  gap: 1.1rem;
`;

const Card = styled(motion.li)<{ $next: boolean }>`
  position: relative;
  display: grid;
  grid-template-rows: 140px auto;
  border-radius: 1.25rem;
  overflow: hidden;
  background: #fff;
  border: ${({ $next }) => ($next ? `3px solid ${ORANGE}` : '1px solid rgba(148, 163, 184, 0.28)')};
  box-shadow: ${({ $next }) => ($next ? '0 16px 40px rgba(194, 65, 12, 0.25)' : '0 8px 24px rgba(30, 64, 120, 0.08)')};

  .banner { position: relative; background-size: cover; background-position: center; background-color: ${NIGHT}; }
  .banner::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, rgba(31, 19, 8, 0.7), transparent 60%); }
  /* Topics without a game: a poster drawn from the title. */
  .poster { position: absolute; inset: 0; display: grid; align-content: center; padding: 1rem 1.2rem 1.6rem; background: ${halftone}, linear-gradient(135deg, ${ORANGE}, ${ORANGE_DEEP}); color: #fff; }
  .poster.questlog { background: ${halftone}, linear-gradient(135deg, #0891B2, ${TEAL}); }
  .poster b { font-family: ${({ theme }) => theme.font.heading}; font-size: 1.35rem; line-height: 1.1; text-shadow: 0 2px 0 rgba(31, 19, 8, 0.25); }
  .num { position: absolute; left: 0.8rem; bottom: 0.6rem; z-index: 1; font-family: ${({ theme }) => theme.font.heading}; font-size: 1.8rem; font-weight: 700; color: #fff; line-height: 1; }
  .corner { position: absolute; right: 0.7rem; top: 0.7rem; z-index: 1; display: flex; gap: 0.3rem; }
  .corner span { padding: 0.2rem 0.6rem; border-radius: 999px; background: rgba(31, 19, 8, 0.78); color: #fff; font-size: 0.7rem; font-weight: 800; letter-spacing: 0.06em; }
  .corner span.kind-questlog { background: ${TEAL}; }
  .corner span.tag { background: ${YELLOW}; color: ${NIGHT}; }
  .box { position: absolute; right: 0.8rem; bottom: -30px; z-index: 2; width: 58px; border-radius: 6px; box-shadow: 0 8px 20px rgba(31, 19, 8, 0.4); }
  .flag { position: absolute; left: 0.8rem; top: 0.7rem; z-index: 1; padding: 0.2rem 0.6rem; border-radius: 999px; background: ${YELLOW}; color: ${NIGHT}; font-size: 0.7rem; font-weight: 900; letter-spacing: 0.08em; text-transform: uppercase; }

  .info { display: grid; gap: 0.2rem; align-content: start; padding: 0.9rem 1rem 1rem; }
  h4 { margin: 0 0 0.3rem; font-size: 1.05rem; line-height: 1.2; }
  h4.with-box { max-width: calc(100% - 70px); }
  .k { margin-top: 0.5rem; font-size: 0.7rem; font-weight: 900; letter-spacing: 0.14em; text-transform: uppercase; color: ${ORANGE_DEEP}; }
  .date { font-family: ${({ theme }) => theme.font.heading}; font-size: 1.7rem; font-weight: 700; line-height: 1.05; color: ${NIGHT}; }
  .in { font-weight: 800; color: ${ORANGE_DEEP}; }
  .in.late { color: ${RED}; }
  .span { font-size: 0.8rem; font-weight: 700; color: ${({ theme }) => theme.color.muted}; }
  .tight { margin-top: 0.4rem; padding: 0.4rem 0.6rem; border-radius: 0.6rem; background: rgba(224, 36, 94, 0.08); color: ${RED}; font-size: 0.78rem; font-weight: 800; }
  .limit { margin-top: 0.45rem; padding-top: 0.45rem; border-top: 1px dashed rgba(148, 163, 184, 0.45); font-size: 0.8rem; color: ${({ theme }) => theme.color.muted}; }
`;

function countdown(days: number): string {
  if (days === 0) return 'é hoje';
  if (days === 1) return 'amanhã';
  if (days > 1) return `faltam ${days} dias`;
  return days === -1 ? 'era ontem' : `passou há ${-days} dias`;
}

/** Today's date from this computer or phone, refreshed when the day turns (or when you come back to the tab). */
function useToday(): Date {
  const [today, setToday] = useState(() => new Date());
  useEffect(() => {
    const tick = () =>
      setToday((prev) => {
        const now = new Date();
        return now.toDateString() === prev.toDateString() ? prev : now;
      });
    const id = window.setInterval(tick, 60_000);
    document.addEventListener('visibilitychange', tick);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', tick);
    };
  }, []);
  return today;
}

const monthStart = (d: Date) => new Date(d.getFullYear(), d.getMonth(), 1);

/** From today's month (or the first recording's, if that's earlier) to the end of the last deadline's month. */
function useRange(today: Date) {
  return useMemo(() => {
    const first = day(episodes[0].record);
    const start = monthStart(today < first ? today : first);
    const lastIso = episodes.reduce((a, e) => ((e.deadline ?? e.record) > a ? (e.deadline ?? e.record) : a), episodes[0].record);
    const last = day(lastIso);
    const end = new Date(last.getFullYear(), last.getMonth() + 1, 1);
    const pct = (d: Date) => Math.min(100, Math.max(0, ((d.getTime() - start.getTime()) / (end.getTime() - start.getTime())) * 100));
    const ticks: { left: number; label: string; yy: string; year: boolean }[] = [];
    for (let d = new Date(start); d < end; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) {
      const year = d.getMonth() === 0 || d.getTime() === start.getTime();
      ticks.push({ left: pct(new Date(d.getFullYear(), d.getMonth(), 15)), label: monthName(d.getMonth()), yy: year ? ` ${String(d.getFullYear()).slice(2)}` : '', year });
    }
    return { start, end, pct, ticks };
  }, [today]);
}

function Timeline({ list, next, today, who }: { list: Episode[]; next?: Episode; today: Date; who: Who }) {
  const { start, end, pct, ticks } = useRange(today);
  const showToday = today >= start && today < end;
  const now = pct(today);
  const meetLefts = meetings.map((m) => pct(day(m.record)));
  return (
    <Gantt role="img" aria-label={`Linha do tempo das gravações, a partir de hoje (${longToday(today)})`} style={{ ['--months' as string]: ticks.length }}>
      <div className="months">
        <span className="spacer" />
        <div className={`ticks${showToday ? ' with-now' : ''}`}>
          {ticks.map((m) => (
            <span key={m.label + m.yy} className={`m${m.year ? ' year' : ''}`} style={{ left: `${m.left}%` }}>
              {m.label}
              {m.yy && <small>{m.yy}</small>}
            </span>
          ))}
          {meetLefts.map((l, i) => (
            <span key={meetings[i].id} className="meet-mark" style={{ left: `${l}%` }} title={`Reunião, ${shortDate(meetings[i].record)}`} />
          ))}
          {showToday && <span className="now" style={{ left: `${now}%` }}>hoje</span>}
        </div>
      </div>
      {list.map((e, i) => {
        const a = pct(day(e.record));
        const b = e.deadline ? pct(day(e.deadline)) : a;
        const days = daysUntil(e.record, today);
        const status = statusOf(e, today);
        const delay = Math.min(i, 12) * 0.05;
        return (
          <div className={`row ${e.kind}`} key={e.id}>
            <span className="name">
              <span className="t" title={e.title}>{e.kind === 'questlog' ? `Questlog · ${e.people.join(' e ')}` : e.title}</span>
              <small>
                {who === 'todos' && e.kind !== 'questlog' && e.people.map((p) => <i key={p} style={{ background: PERSON_COLOR[p] }} title={p} />)}
                {dayMonth(e.record)} ·{' '}
                {days >= 0 ? countdown(days) : status === 'late' ? (e.deadline ? `atrasado, prazo em ${daysUntil(e.deadline, today)} dias` : 'atrasado') : 'prazo encerrado'}
              </small>
            </span>
            <div className="track">
              {meetLefts.map((l, k) => <span key={k} className="meet" style={{ left: `${l}%` }} />)}
              {showToday && <span className="today" style={{ left: `${now}%` }} />}
              {days > 0 && (
                <>
                  <motion.span className="dist" style={{ left: `${now}%`, width: `${a - now}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.1 + delay, duration: 0.6, ease }} />
                  {a - now > 9 && <span className="dist-label" style={{ left: `${(now + a) / 2}%` }}>{days} dias</span>}
                </>
              )}
              {e.deadline && (
                <>
                  <motion.span className="window" style={{ left: `${a}%`, width: `${b - a}%` }} initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ delay: 0.45 + delay, duration: 0.7, ease }} />
                  <span className="end" style={{ left: `${b}%` }} />
                </>
              )}
              <motion.span className={`pin${e.id === next?.id ? ' next' : ''}`} style={{ left: `${a}%` }} initial={{ scale: 0 }} whileInView={{ scale: 1 }} viewport={{ once: true }} transition={{ delay: 0.4 + delay, type: 'spring', stiffness: 400, damping: 14 }} />
            </div>
          </div>
        );
      })}
    </Gantt>
  );
}

function PersonWindow({ who, active, today, index, onPick, register }: { who: Who; active: boolean; today: Date; index: number; onPick: () => void; register: (el: HTMLButtonElement | null) => void }) {
  const color = who === 'todos' ? ORANGE_DEEP : PERSON_COLOR[who];
  const list = recordingsFor(who);
  const upcoming = list.filter((e) => daysUntil(e.record, today) >= 0).length;
  const next = nextEpisode(today, who);
  const nextDays = next ? daysUntil(next.record, today) : -1;
  const load = monthlyLoad(who);
  const max = Math.max(...load, 1);
  const tight = tightPairs(who).length;
  return (
    <Win
      ref={register}
      type="button"
      role="radio"
      aria-checked={active}
      tabIndex={active ? 0 : -1}
      $color={color}
      $active={active}
      onClick={onPick}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: active ? -4 : 0 }}
      transition={{ delay: index * 0.05, type: 'spring', stiffness: 260, damping: 20 }}
    >
      <span className="bar">
        {who === 'todos' ? 'Todos' : who}
        <i aria-hidden="true"><b /><b /></i>
      </span>
      <span className="body">
        <span className="n">
          {list.length} <small>{list.length === 1 ? 'gravação' : 'gravações'}{upcoming < list.length ? `, ${upcoming} pela frente` : ''}</small>
        </span>
        {next && nextDays >= 0 ? (
          <span className="next">
            próxima: <b>{next.kind === 'questlog' ? 'Questlog' : next.title}</b>, {dayMonth(next.record)} · {countdown(nextDays)}
          </span>
        ) : (
          <span className="next">nada pela frente</span>
        )}
        <span className="load" aria-label={`Gravações por mês em 2027: ${load.map((n, m) => `${monthName(m)} ${n}`).join(', ')}`}>
          {load.map((n, m) => (
            <span key={m} style={n ? { background: color, opacity: 0.3 + (0.7 * n) / max } : undefined} />
          ))}
        </span>
        <span className="months" aria-hidden="true">
          {load.map((_, m) => <span key={m}>{monthName(m)[0]}</span>)}
        </span>
        {tight > 0 && <span className="warn">{tight === 1 ? '1 semana apertada' : `${tight} semanas apertadas`}</span>}
      </span>
    </Win>
  );
}

const WHO: Who[] = ['todos', ...PEOPLE];

export function GrindingCast() {
  const today = useToday();
  const [who, setWho] = useState<Who>(readWindow);
  const pick = (w: Who) => {
    setWho(w);
    try {
      localStorage.setItem(WINDOW_KEY, w);
    } catch {
      /* remembered only for this visit */
    }
  };
  const { onKeyDown, register } = useRadioKeys(WHO, who, pick);

  const list = recordingsFor(who);
  const next = nextEpisode(today, who);
  const nextDays = next ? daysUntil(next.record, today) : -1;
  const weeks = Math.min(52, Math.ceil(Math.max(0, nextDays) / 7));
  const meet = nextMeeting(today);
  const pairs = tightPairs(who);
  const total = recordingsFor('todos').length;

  return (
    <Wrap>
      <Hero initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }}>
        <motion.img src={logo} alt="GrindingCast, RPG eletrônico" initial={{ rotate: -8, scale: 0.8 }} animate={{ rotate: 0, scale: 1 }} transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }} />
        <div>
          <p className="eyebrow">Agenda de gravações · hoje é {longToday(today)}</p>
          <h2>Jogos do GrindingCast</h2>
          <p className="lead">
            {total} gravações e {meetings.length} reuniões entre janeiro e dezembro de 2027. Escolha a sua janela para ver só o que é seu: a data em
            destaque é a gravação prevista, e o prazo limite fica de reserva.
          </p>
        </div>
      </Hero>

      <Windows role="radiogroup" aria-label="De quem é a agenda" onKeyDown={onKeyDown}>
        {WHO.map((w, i) => (
          <PersonWindow key={w} who={w} index={i} active={w === who} today={today} onPick={() => pick(w)} register={register(i)} />
        ))}
      </Windows>

      {next && (
        <Next key={`${who}-${next.id}`} initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease }} aria-labelledby="gc-next">
          {next.art && <div className="art" style={{ backgroundImage: `url(${next.art})` }} aria-hidden="true" />}
          <div className="body">
            <span className="tags">
              <span className="tag">{who === 'todos' ? 'Próxima gravação' : `Próxima gravação de ${who}`}</span>
              <span className="tag soft">{KIND_LABEL[next.kind]}</span>
              {next.tags?.map((t) => <span key={t} className="tag soft">{TAG_LABEL[t]}</span>)}
            </span>
            <h3 id="gc-next">{next.title}</h3>
            <People e={next} />
            <span className="when">Gravação prevista</span>
            <span className="date">{shortDate(next.record)}</span>
            <span className="count">
              {nextDays > 1 ? (
                <>
                  faltam <b>{nextDays}</b> dias
                </>
              ) : (
                countdown(nextDays)
              )}
            </span>
            {nextDays > 0 && (
              <div className="road">
                <span className="span">{spanText(next.record, today)} · {weeksText(nextDays)}</span>
                <div className="ends">
                  <span className="from">Hoje, {today.getDate()} {monthName(today.getMonth())}</span>
                  <span className="to">Gravação, {dayMonth(next.record)}</span>
                </div>
                <div className="weeks" aria-hidden="true">
                  {Array.from({ length: weeks }, (_, w) => (
                    <motion.span key={w} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ delay: 0.3 + w * 0.02, duration: 0.25 }} />
                  ))}
                </div>
                <span className="hint">cada traço é uma semana</span>
              </div>
            )}
            <span className="limit">
              Prazo limite: {next.deadline ? longDate(next.deadline) : 'a confirmar'}
              {meet && ` · próxima reunião: ${dayMonth(meet.record)} (${countdown(daysUntil(meet.record, today))})`}
            </span>
          </div>
        </Next>
      )}

      <Pair>
        <Panel initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease }}>
          <h3>
            Reuniões
            <small>Com todo mundo, sem prazo limite.</small>
          </h3>
          <Meets>
            {meetings.map((m) => {
              const d = daysUntil(m.record, today);
              return (
                <li key={m.id} className={m.id === meet?.id ? 'next' : d < 0 ? 'past' : undefined}>
                  <b>{dayMonth(m.record)}</b>
                  <small>{d < 0 ? 'já foi' : countdown(d)}</small>
                </li>
              );
            })}
          </Meets>
        </Panel>
        <Panel initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.05, ease }}>
          <h3>
            Semanas apertadas
            <small>Duas gravações da mesma pessoa com menos de {TIGHT_DAYS} dias entre elas.</small>
          </h3>
          <Tight>
            {pairs.length === 0 && <li className="ok" style={{ borderLeftColor: '#16A34A', background: 'rgba(22, 163, 74, 0.07)' }}>Nenhuma: as gravações estão bem espaçadas.</li>}
            {pairs.map((p) => (
              <li key={`${p.person}-${p.a.id}-${p.b.id}`}>
                <span className="who" style={{ color: PERSON_COLOR[p.person] }}>{p.person}</span>
                <span>
                  {p.a.title} ({dayMonth(p.a.record)}) e {p.b.title} ({dayMonth(p.b.record)})
                </span>
                <span className="gap">{p.days === 1 ? '1 dia' : `${p.days} dias`} de distância</span>
              </li>
            ))}
          </Tight>
        </Panel>
      </Pair>

      <Panel key={`tl-${who}`} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, ease }}>
        <h3>
          Linha do tempo{who === 'todos' ? '' : ` de ${who}`}
          <small>{list.length} gravações. Quanto falta a partir de hoje, a data prevista e a folga até o prazo limite.</small>
        </h3>
        <Legend aria-hidden="true">
          <span><i className="ep" /> GrindingCast</span>
          <span><i className="ql" /> Questlog</span>
          <span><i className="dash" /> Quanto falta</span>
          <span><i className="win" /> Folga até o prazo</span>
          <span><i className="now" /> Hoje</span>
          <span><i className="mt" /> Reunião</span>
        </Legend>
        <Timeline list={list} next={next} today={today} who={who} />
      </Panel>

      <Cards key={`cards-${who}`}>
        {list.map((e, i) => {
          const status = statusOf(e, today);
          const days = daysUntil(e.record, today);
          const isNext = e.id === next?.id;
          const tight = who === 'todos' ? [] : tightFor(e, who);
          return (
            <Card
              key={e.id}
              $next={isNext}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.45, delay: (i % 3) * 0.08, ease }}
            >
              <div className="banner" style={{ backgroundImage: e.art ? `url(${e.art})` : undefined }}>
                {!e.art && (
                  <div className={`poster ${e.kind}`} aria-hidden="true">
                    <b>{e.kind === 'questlog' ? 'Questlog' : e.title}</b>
                  </div>
                )}
                {isNext && <span className="flag">Próxima</span>}
                <span className="corner">
                  {e.tags?.map((t) => <span key={t} className="tag">{TAG_LABEL[t]}</span>)}
                  <span className={`kind-${e.kind}`}>{e.platform ? `${KIND_LABEL[e.kind]} · ${e.platform}` : KIND_LABEL[e.kind]}</span>
                </span>
                <span className="num" aria-hidden="true">#{i + 1}</span>
                {e.cover && <img className="box" src={e.cover} alt="" loading="lazy" />}
              </div>
              <div className="info">
                <h4 className={e.cover ? 'with-box' : undefined}>{e.title}</h4>
                <People e={e} />
                <span className="k">Gravação prevista</span>
                <span className="date">{shortDate(e.record)}</span>
                <span className={`in${status === 'upcoming' ? '' : ' late'}`}>
                  {status === 'closed'
                    ? 'prazo encerrado'
                    : status === 'late'
                      ? e.deadline
                        ? `atrasado, prazo limite em ${daysUntil(e.deadline, today)} dias`
                        : 'atrasado'
                      : countdown(days)}
                </span>
                {days > 1 && <span className="span">{spanText(e.record, today)} a partir de hoje</span>}
                {tight.length > 0 && (
                  <span className="tight">
                    Perto de outra gravação: {tight.map((o) => `${o.kind === 'questlog' ? 'Questlog' : o.title} (${dayMonth(o.record)})`).join(', ')}
                  </span>
                )}
                <span className="limit">Prazo limite: {e.deadline ? shortDate(e.deadline) : 'a confirmar'}</span>
              </div>
            </Card>
          );
        })}
      </Cards>
    </Wrap>
  );
}

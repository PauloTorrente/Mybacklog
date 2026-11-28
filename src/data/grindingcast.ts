import bloodborne from '../assets/grindingcast/bloodborne.webp';
import borderlands from '../assets/grindingcast/borderlands-2.webp';
import dragonAge from '../assets/grindingcast/dragon-age-inquisition.webp';
import dragonQuest6 from '../assets/grindingcast/dragon-quest-vi.webp';
import liesOfP from '../assets/grindingcast/lies-of-p.webp';
import metalSlug from '../assets/grindingcast/metal-slug-tactics.webp';
import persona4 from '../assets/grindingcast/persona-4-revival.webp';
import pokemonWindsWaves from '../assets/grindingcast/pokemon-ventos-e-ondas.webp';
import skiesOfArcadia from '../assets/grindingcast/skies-of-arcadia.webp';
import talesOfEternia from '../assets/grindingcast/tales-of-eternia.webp';
import witcher3 from '../assets/grindingcast/the-witcher-3.webp';
import ultimaUnderworld from '../assets/grindingcast/ultima-underworld.webp';
import ultima7 from '../assets/grindingcast/ultima-vii.webp';
import { covers } from './covers';
import { wallpapers } from './wallpapers';

/**
 * Password for the GrindingCast cube. It lives in the code on purpose (no .env): the site is static,
 * so it only keeps casual visitors out; anyone reading the bundle can find it.
 */
export const GRINDINGCAST_PASSWORD = 'D1ddy K0ng';

/** The crew, in the order of their windows. */
export const PEOPLE = ['Torrente', 'Manoel', 'Chrys', 'Caio', 'Gustavo', 'Muriel'] as const;
export type Person = (typeof PEOPLE)[number];

/** Each person's colour: chips, window title bars, timeline pins. Dark enough for white text. */
export const PERSON_COLOR: Record<Person, string> = {
  Torrente: '#C2410C',
  Manoel: '#1D4ED8',
  Chrys: '#7E22CE',
  Caio: '#047857',
  Gustavo: '#B91C1C',
  Muriel: '#BE185D',
};

export type Kind = 'episode' | 'questlog' | 'meeting';
export type Tag = 'fria' | 'complexo';

export interface Episode {
  id: string;
  kind: Kind;
  title: string;
  /** When the recording (or meeting) is planned: the date that matters. */
  record: string;
  /** Last possible day to record. Meetings have none; one Questlog's deadline is still unknown. */
  deadline?: string;
  /** Who records. Meetings are for everybody. */
  people: Person[];
  /** Guests outside the crew. */
  guests?: string[];
  tags?: Tag[];
  /** Only for the games Torrente plays (from the first agenda). */
  platform?: 'Switch' | '3DS' | 'PC';
  /** Wide art for the banner (topics without a game get a drawn poster instead). */
  art?: string;
  /** Box art, for games already on a shelf. */
  cover?: string;
}

/** A game already on a shelf lends its wallpaper and cover. */
const shelf = (gameId: string) => ({ art: wallpapers.get(gameId), cover: covers.get(gameId)?.front });

const all = [...PEOPLE];

/** In date order. Dates are YYYY-MM-DD. */
export const episodes: Episode[] = [
  { id: 'som-musica-rpg', kind: 'episode', title: 'Som, Música, RPG!', record: '2027-01-10', deadline: '2027-04-12', people: ['Muriel', 'Caio', 'Chrys'], tags: ['fria'] },
  { id: 'questlog-2027-01', kind: 'questlog', title: 'Questlog', record: '2027-01-15', deadline: '2027-02-15', people: ['Chrys', 'Manoel'] },
  { id: 'metal-slug-tactics', kind: 'episode', title: 'Metal Slug Tactics', record: '2027-01-24', deadline: '2027-04-26', people: ['Muriel', 'Gustavo', 'Manoel'], art: metalSlug },
  { id: 'fromsoftware', kind: 'episode', title: 'FromSoftware', record: '2027-02-07', deadline: '2027-05-10', people: ['Caio', 'Manoel', 'Gustavo'], tags: ['complexo'] },
  { id: 'reuniao-2027-02', kind: 'meeting', title: 'Reunião', record: '2027-02-14', people: all },
  { id: 'marvel-ultimate-alliance-3', kind: 'episode', title: 'Marvel Ultimate Alliance 3', record: '2027-02-21', deadline: '2027-05-24', people: ['Chrys', 'Torrente'], guests: ['Marcelo Player'], platform: 'Switch', ...shelf('switch-marvel-ultimate-alliance-3') },
  { id: 'historia-dos-wrpgs-anos-80', kind: 'episode', title: 'História dos WRPGs: anos 80', record: '2027-03-14', deadline: '2027-06-14', people: ['Chrys', 'Caio', 'Manoel'], tags: ['complexo'] },
  { id: 'questlog-2027-03', kind: 'questlog', title: 'Questlog', record: '2027-03-21', deadline: '2027-04-19', people: ['Muriel', 'Manoel'] },
  { id: 'ultima-underworld', kind: 'episode', title: 'Ultima Underworld', record: '2027-03-28', deadline: '2027-06-28', people: ['Manoel', 'Caio', 'Gustavo'], art: ultimaUnderworld },
  { id: 'falhar-faz-parte', kind: 'episode', title: 'Falhar faz parte', record: '2027-04-11', deadline: '2027-07-12', people: ['Caio', 'Muriel', 'Gustavo'], tags: ['fria'] },
  { id: 'reuniao-2027-04', kind: 'meeting', title: 'Reunião', record: '2027-04-18', people: all },
  { id: 'bloodborne', kind: 'episode', title: 'Bloodborne', record: '2027-04-25', deadline: '2027-07-26', people: ['Manoel', 'Caio', 'Gustavo'], art: bloodborne },
  { id: 'persona-4-revival', kind: 'episode', title: 'Persona 4 Revival', record: '2027-05-09', deadline: '2027-08-16', people: ['Muriel', 'Torrente', 'Chrys'], platform: 'PC', art: persona4 },
  { id: 'questlog-2027-05', kind: 'questlog', title: 'Questlog', record: '2027-05-16', deadline: '2027-07-21', people: ['Chrys', 'Gustavo'] },
  { id: 'tales-of-eternia', kind: 'episode', title: 'Tales of Eternia', record: '2027-05-23', deadline: '2027-08-30', people: ['Manoel', 'Caio'], guests: ['Samuca'], art: talesOfEternia },
  { id: 'lies-of-p', kind: 'episode', title: 'Lies of P', record: '2027-06-13', deadline: '2027-09-13', people: ['Manoel', 'Caio', 'Gustavo'], art: liesOfP },
  { id: 'reuniao-2027-06', kind: 'meeting', title: 'Reunião', record: '2027-06-20', people: all },
  { id: 'digimon-survive', kind: 'episode', title: 'Digimon Survive', record: '2027-06-27', deadline: '2027-09-27', people: ['Muriel', 'Chrys', 'Torrente'], platform: 'Switch', ...shelf('switch-digimon-survive') },
  { id: 'skies-of-arcadia', kind: 'episode', title: 'Skies of Arcadia', record: '2027-07-11', deadline: '2027-10-11', people: ['Manoel', 'Muriel'], guests: ['Leon'], art: skiesOfArcadia },
  { id: 'questlog-2027-07', kind: 'questlog', title: 'Questlog', record: '2027-07-18', deadline: '2027-08-16', people: ['Gustavo', 'Muriel'] },
  { id: 'dragon-age-inquisition', kind: 'episode', title: 'Dragon Age: Inquisition', record: '2027-07-25', deadline: '2027-10-25', people: ['Manoel', 'Gustavo', 'Torrente'], platform: 'PC', art: dragonAge },
  { id: 'the-witcher-3-songs-of-the-past', kind: 'episode', title: 'The Witcher 3: Songs of the Past', record: '2027-08-08', deadline: '2027-11-15', people: ['Muriel', 'Gustavo', 'Manoel'], art: witcher3 },
  { id: 'reuniao-2027-08', kind: 'meeting', title: 'Reunião', record: '2027-08-15', people: all },
  { id: 'xenoblade-chronicles-3', kind: 'episode', title: 'Xenoblade Chronicles 3', record: '2027-08-22', deadline: '2027-11-29', people: ['Muriel', 'Chrys', 'Torrente'], platform: 'Switch', ...shelf('switch-xenoblade-chronicles-3') },
  { id: 'pokemon-omega-ruby-alpha-sapphire', kind: 'episode', title: 'Pokémon Omega Ruby / Alpha Sapphire', record: '2027-09-12', deadline: '2027-12-13', people: ['Chrys', 'Torrente'], platform: '3DS', ...shelf('3ds-pokemon-omega-ruby') },
  { id: 'questlog-2027-09', kind: 'questlog', title: 'Questlog', record: '2027-09-19', deadline: '2027-12-18', people: ['Muriel', 'Manoel'] },
  // No Switch cover yet: the announcement art stands in.
  { id: 'pokemon-ventos-e-ondas', kind: 'episode', title: 'Pokémon Ventos e Ondas', record: '2027-09-26', deadline: '2027-12-27', people: ['Chrys', 'Torrente'], platform: 'Switch', art: pokemonWindsWaves },
  { id: '9-anos-de-grindingcast', kind: 'episode', title: '9 anos de GrindingCast', record: '2027-10-10', deadline: '2028-01-10', people: ['Muriel', 'Chrys', 'Manoel', 'Gustavo'] },
  { id: 'reuniao-2027-10', kind: 'meeting', title: 'Reunião', record: '2027-10-17', people: all },
  { id: 'borderlands-2', kind: 'episode', title: 'Borderlands 2', record: '2027-10-24', deadline: '2028-01-24', people: ['Manoel', 'Gustavo', 'Torrente'], platform: 'PC', art: borderlands },
  { id: 'e-ruim-eu-gosto-e-dai', kind: 'episode', title: 'É ruim, eu gosto, e daí?', record: '2027-11-14', deadline: '2028-02-07', people: ['Muriel', 'Caio', 'Torrente'], tags: ['fria'] },
  // The agenda gave 13 Oct 2027 as the deadline, before the recording itself: left open until it's fixed.
  { id: 'questlog-2027-11', kind: 'questlog', title: 'Questlog', record: '2027-11-21', people: ['Chrys', 'Gustavo'] },
  { id: 'dragon-quest-vi', kind: 'episode', title: 'Dragon Quest VI: Realms of Revelation', record: '2027-11-28', deadline: '2028-02-21', people: ['Muriel', 'Caio', 'Chrys'], art: dragonQuest6 },
  { id: 'antes-do-rpg-eletronico-vol-1', kind: 'episode', title: 'Antes do RPG Eletrônico, vol. 1: Jogos de Guerra em Miniatura', record: '2027-12-03', deadline: '2028-03-06', people: ['Chrys', 'Caio', 'Gustavo'], tags: ['complexo'] },
  { id: 'ultima-vii-the-black-gate', kind: 'episode', title: 'Ultima VII: The Black Gate', record: '2027-12-10', deadline: '2028-03-20', people: ['Manoel', 'Caio', 'Chrys'], art: ultima7 },
  { id: 'reuniao-2027-12', kind: 'meeting', title: 'Reunião', record: '2027-12-17', people: all },
];

/** Everybody, or one person's windows. */
export type Who = Person | 'todos';

export const itemsFor = (who: Who, list = episodes) => (who === 'todos' ? list : list.filter((e) => e.people.includes(who)));
/** Recordings only (episodes and Questlog), no meetings. */
export const recordingsFor = (who: Who, list = episodes) => itemsFor(who, list).filter((e) => e.kind !== 'meeting');
export const meetings = episodes.filter((e) => e.kind === 'meeting');

/** Local midnight of a YYYY-MM-DD date (not UTC, so the day never shifts). */
export const day = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d);
};

/** Whole days from today to the date (negative once it has passed). */
export function daysUntil(iso: string, today = new Date()): number {
  const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((day(iso).getTime() - t.getTime()) / 86_400_000);
}

export type EpisodeStatus = 'upcoming' | 'late' | 'closed';

/** Before the planned date, between it and the deadline, or past the deadline. */
export function statusOf(e: Episode, today = new Date()): EpisodeStatus {
  if (daysUntil(e.record, today) >= 0) return 'upcoming';
  if (!e.deadline) return e.kind === 'meeting' ? 'closed' : 'late';
  return daysUntil(e.deadline, today) >= 0 ? 'late' : 'closed';
}

/** The next recording still ahead for someone (or their last one, once everything has passed). */
export function nextEpisode(today = new Date(), who: Who = 'todos'): Episode | undefined {
  const list = recordingsFor(who);
  return list.find((e) => daysUntil(e.record, today) >= 0) ?? list[list.length - 1];
}

export const nextMeeting = (today = new Date()) => meetings.find((e) => daysUntil(e.record, today) >= 0);

/** Recordings of the same person this close together get a warning. */
export const TIGHT_DAYS = 7;

/** For one person: their other recordings less than a week before or after this one. */
export function tightFor(e: Episode, who: Person, list = episodes): Episode[] {
  if (e.kind === 'meeting') return [];
  return recordingsFor(who, list).filter((o) => o.id !== e.id && Math.abs(daysUntil(o.record, day(e.record))) < TIGHT_DAYS);
}

/** Every pair of a person's recordings less than a week apart, for the warnings. */
export function tightPairs(who: Who, list = episodes): { person: Person; a: Episode; b: Episode; days: number }[] {
  const people = who === 'todos' ? [...PEOPLE] : [who];
  const out: { person: Person; a: Episode; b: Episode; days: number }[] = [];
  for (const person of people) {
    const mine = recordingsFor(person, list);
    for (let i = 1; i < mine.length; i++) {
      const days = daysUntil(mine[i].record, day(mine[i - 1].record));
      if (days < TIGHT_DAYS) out.push({ person, a: mine[i - 1], b: mine[i], days });
    }
  }
  return out;
}

const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
const MONTHS_LONG = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];

/** "21 fev 2027" */
export const shortDate = (iso: string) => {
  const d = day(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
};

/** "21 fev" */
export const dayMonth = (iso: string) => {
  const d = day(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
};

/** "21 de fevereiro de 2027" */
export const longDate = (iso: string) => {
  const d = day(iso);
  return `${d.getDate()} de ${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;
};

export const monthName = (i: number) => MONTHS[i];

/** "23 de novembro de 2026" for a Date. */
export const longToday = (d: Date) => `${d.getDate()} de ${MONTHS_LONG[d.getMonth()]} de ${d.getFullYear()}`;

/** Recordings per month of the agenda (January 2027 to December 2027) for the load strip in each window. */
export function monthlyLoad(who: Who, year = 2027): number[] {
  const out = Array<number>(12).fill(0);
  for (const e of recordingsFor(who)) {
    const d = day(e.record);
    if (d.getFullYear() === year) out[d.getMonth()] += 1;
  }
  return out;
}

/** Calendar months and leftover days from today to the date: 2027-02-21 seen on 2026-11-23 is 2 months and 29 days. */
export function monthsAndDays(iso: string, today = new Date()): { months: number; days: number } {
  const from = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const to = day(iso);
  if (to <= from) return { months: 0, days: 0 };
  let months = (to.getFullYear() - from.getFullYear()) * 12 + (to.getMonth() - from.getMonth());
  // Stepping a whole month from the 31st would spill into the next month; clamp to the month's last day.
  const step = (n: number) => {
    const last = new Date(from.getFullYear(), from.getMonth() + n + 1, 0).getDate();
    return new Date(from.getFullYear(), from.getMonth() + n, Math.min(from.getDate(), last));
  };
  if (step(months) > to) months -= 1;
  const days = Math.round((to.getTime() - step(months).getTime()) / 86_400_000);
  return { months, days };
}

/** "2 meses e 29 dias", "1 mês", "12 dias". */
export function spanText(iso: string, today = new Date()): string {
  const { months, days } = monthsAndDays(iso, today);
  const m = months === 1 ? '1 mês' : `${months} meses`;
  const d = days === 1 ? '1 dia' : `${days} dias`;
  if (!months) return d;
  return days ? `${m} e ${d}` : m;
}

/** "12 semanas e 6 dias" */
export function weeksText(days: number): string {
  const w = Math.floor(days / 7);
  const r = days % 7;
  const ws = w === 1 ? '1 semana' : `${w} semanas`;
  const rs = r === 1 ? '1 dia' : `${r} dias`;
  if (!w) return rs;
  return r ? `${ws} e ${rs}` : ws;
}

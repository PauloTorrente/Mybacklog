import { describe, expect, it } from 'vitest';
import {
  daysUntil,
  episodes,
  meetings,
  monthlyLoad,
  monthsAndDays,
  nextEpisode,
  nextMeeting,
  PEOPLE,
  recordingsFor,
  shortDate,
  spanText,
  statusOf,
  tightPairs,
  weeksText,
} from './grindingcast';

const on = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 15, 30);
};

describe('GrindingCast agenda', () => {
  it('is in date order, each deadline after its planned date', () => {
    const records = episodes.map((e) => e.record);
    expect(records).toEqual([...records].sort());
    for (const e of episodes) if (e.deadline) expect(e.deadline > e.record).toBe(true);
  });

  it('only uses the six people of the crew, and meetings are for everybody', () => {
    for (const e of episodes) for (const p of e.people) expect(PEOPLE).toContain(p);
    for (const m of meetings) expect(m.people).toEqual([...PEOPLE]);
    expect(meetings).toHaveLength(6);
  });

  it("splits the agenda per person (Torrente's first agenda plus 'É ruim, eu gosto, e daí?')", () => {
    expect(recordingsFor('Torrente').map((e) => e.title)).toEqual([
      'Marvel Ultimate Alliance 3',
      'Persona 4 Revival',
      'Digimon Survive',
      'Dragon Age: Inquisition',
      'Xenoblade Chronicles 3',
      'Pokémon Omega Ruby / Alpha Sapphire',
      'Pokémon Ventos e Ondas',
      'Borderlands 2',
      'É ruim, eu gosto, e daí?',
    ]);
    expect(recordingsFor('todos').every((e) => e.kind !== 'meeting')).toBe(true);
    expect(monthlyLoad('Torrente').reduce((a, b) => a + b, 0)).toBe(9);
  });

  it('counts whole days, ignoring the time of day', () => {
    expect(daysUntil('2027-02-21', on('2026-11-23'))).toBe(90);
    expect(daysUntil('2027-02-21', on('2027-02-21'))).toBe(0);
  });

  it('picks the next recording per person and tracks late ones', () => {
    expect(nextEpisode(on('2026-11-27'))?.title).toBe('Som, Música, RPG!');
    expect(nextEpisode(on('2026-11-27'), 'Torrente')?.title).toBe('Marvel Ultimate Alliance 3');
    expect(nextEpisode(on('2027-02-22'), 'Torrente')?.title).toBe('Persona 4 Revival');
    expect(nextMeeting(on('2027-02-15'))?.record).toBe('2027-04-18');
    const mua3 = episodes.find((e) => e.id === 'marvel-ultimate-alliance-3')!;
    expect(statusOf(mua3, on('2027-02-21'))).toBe('upcoming');
    expect(statusOf(mua3, on('2027-03-01'))).toBe('late');
    expect(statusOf(mua3, on('2027-05-25'))).toBe('closed');
  });

  it('has the game and topic episodes (no Questlog) and the meetings', () => {
    expect(episodes.filter((e) => e.kind === 'episode')).toHaveLength(24);
    expect(episodes.filter((e) => e.tags)).toHaveLength(6);
    // Every game has art; only topics may fall back to the drawn poster.
    expect(episodes.filter((e) => e.kind === 'episode' && !e.art && !e.tags).map((e) => e.title)).toEqual(['9 anos de GrindingCast']);
    expect(episodes.every((e) => e.kind === 'meeting' || e.deadline)).toBe(true);
    expect(episodes.map((e) => e.title)).toContain('FromSoftware');
    expect(episodes.map((e) => e.title)).not.toContain('Questlog');
  });

  it('flags a person with two recordings less than a week apart', () => {
    // The agenda is kept in date order, so the made-up recording goes in its place.
    const withTest = [
      ...episodes,
      { id: 'teste', kind: 'episode' as const, title: 'Teste', record: '2027-01-27', deadline: '2027-04-27', people: ['Gustavo' as const] },
    ].sort((a, b) => a.record.localeCompare(b.record));
    const tight = tightPairs('Gustavo', withTest).map((p) => `${p.a.title} > ${p.b.title}: ${p.days}`);
    expect(tight).toEqual(['Metal Slug Tactics > Teste: 3']);
    expect(tightPairs('Torrente')).toEqual([]);
  });

  it('writes dates in Portuguese', () => {
    expect(shortDate('2027-02-21')).toBe('21 fev 2027');
  });

  it('says how far a date is in months, days and weeks', () => {
    expect(monthsAndDays('2027-02-21', on('2026-11-23'))).toEqual({ months: 2, days: 29 });
    expect(spanText('2027-02-21', on('2026-11-23'))).toBe('2 meses e 29 dias');
    expect(spanText('2027-03-23', on('2027-02-23'))).toBe('1 mês');
    expect(spanText('2027-02-28', on('2027-01-31'))).toBe('1 mês'); // month-end: Jan 31 + 1 month = Feb 28
    expect(spanText('2026-11-24', on('2026-11-23'))).toBe('1 dia');
    expect(weeksText(90)).toBe('12 semanas e 6 dias');
    expect(weeksText(7)).toBe('1 semana');
  });
});

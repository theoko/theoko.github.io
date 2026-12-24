import test from 'node:test';
import assert from 'node:assert/strict';
import { EVENTS, RACES, diary } from '../tsearch/diary.js';
import { instant } from '../tsearch/instant.js';

const DAY = '2026-12-24', is = (l, day = DAY) => { for (const [q, ask, answer] of l) { const v = diary(q, day); assert.equal(v?.ask ?? null, ask, q); if (answer) assert.equal(v.answer, answer, q); } }, dow = d => new Date(`${d}T12:00:00Z`).getUTCDay();

test('an event by its name, with the year or with a word that asks for the date', () => {
  is([['Coachella 2027', 'Coachella', '9 to 11 April and 16 to 18 April 2027'], ['when is the Berlinale?', 'Berlinale', '10 to 21 February 2027'], ['oktoberfest dates', 'Oktoberfest', '18 September to 3 October 2027'], ['met gala 2027', 'Met Gala', 'Monday, 3 May 2027'], ['πότε είναι ο μαραθώνιος της Αθήνας;', 'Αυθεντικός Μαραθώνιος της Αθήνας', '13 έως 14 Νοεμβρίου 2027'], ['ημιμαραθώνιος Αθήνας 2027', 'Ημιμαραθώνιος της Αθήνας'], ['ΔΕΘ 2027', 'Διεθνής Έκθεση Θεσσαλονίκης'], ['Φεστιβάλ Καννών 2027', 'Φεστιβάλ των Καννών', '11 έως 22 Μαΐου 2027'], ['asian cup 2027', 'AFC Asian Cup', '23 December 2027 to 21 January 2028'], ['next marathon', 'The next one: Tokyo Marathon'], ['μαραθώνιοι 2027', 'Ο επόμενος: Μαραθώνιος του Τόκιο']]);
});

test('a bare name, another year, tickets and winners are other questions', () => {
  is(['coachella', 'the open', 'expo', 'coachella 2026', 'expo 2030', 'coachella tickets 2027', 'oscars 2027 winners', 'who won the golden globes 2027', 'us open 2027', 'australian open 2027', 'berlin 2027', 'final four 2027', 'marathon', 'when is the 2027 or 2028 expo'].map(q => [q, null]));
});

test('no answer after the last day, and "on now" only between the first and the last', () => {
  const lines = (q, day) => diary(q, day)?.lines.join(' ') ?? null;
  assert.match(lines('oktoberfest 2027', '2027-09-20'), /^It is on now\./); assert.match(lines('oktoberfest 2027', '2027-10-03'), /^It is on now\./); assert.equal(lines('oktoberfest 2027', '2027-10-04'), null); assert.match(lines('oktoberfest 2027', '2027-09-18'), /^It begins today\./); assert.match(lines('oktoberfest 2027', '2027-09-17'), /^That is tomorrow\./);
  // Between two weekends it counts to the second.
  assert.match(lines('coachella 2027', '2027-04-13'), /^In 3 days\./);
});

test('Formula 1: the next race, one race and the year', () => {
  is([['next f1 race', 'Bahrain, Grand Prix 2027', '12 to 14 March 2027'], ['first f1 race 2027', 'Bahrain, Grand Prix 2027'], ['Monaco Grand Prix 2027', 'Monaco, Grand Prix 2027', '4 to 6 June 2027'], ['spanish grand prix 2027', 'Spain, Grand Prix 2027'], ['belgian gp 2027', 'Belgium, Grand Prix 2027'], ['when is the austrian grand prix', 'Austria, Grand Prix 2027'], ['when is the australian grand prix', 'Australia, Grand Prix 2027'], ['last f1 race 2027', 'Abu Dhabi, Grand Prix 2027'], ['επόμενος αγώνας Formula 1', 'Γκραν Πρι 2027: Μπαχρέιν'], ['γκραν πρι Μονακό 2027', 'Γκραν Πρι 2027: Μονακό'], ['f1 calendar 2027', 'Formula 1 in 2027', '24 races'], ['πρόγραμμα formula 1 2027', 'Formula 1 το 2027', '24 αγώνες'], ['f1', null], ['f1 calendar 2026', null], ['f1 standings 2027', null], ['monaco grand prix', null], ['f1 tickets 2027', null]]);
  is([['next f1 race', 'Saudi Arabia, Grand Prix 2027'], ['bahrain grand prix 2027', null]], '2027-03-15'); is([['next f1 race', 'Bahrain, Grand Prix 2027']], '2027-03-14'); is([['next f1 race', null], ['f1 calendar 2027', null]], '2027-12-13');
  assert.equal(RACES.length, 24); assert.equal(RACES.filter(r => r.sprint).length, 10); for (const [i, r] of RACES.entries()) { assert.equal(dow(r.to), r.name[0] === 'Las Vegas' ? 6 : 0, r.name[0]); assert.equal(Date.parse(r.to) - Date.parse(r.from), 2 * 864e5, r.name[0]); if (i) assert.ok(RACES[i - 1].to < r.from, r.name[0]); }
  assert.match(diary('las vegas grand prix 2027', DAY).lines[0], /Saturday, 20 November/); assert.match(diary('next f1 race', DAY).lines[0], /Sunday, 14 March/);
});

test('elections: the day where there is one, and that there is none where there is none', () => {
  is([['πότε είναι οι εκλογές;', 'Οι επόμενες εθνικές εκλογές', 'Δεν έχει οριστεί ημέρα'], ['next greek election', 'Next Greek election', 'No day is set yet'], ['french election 2027', 'French presidential election', '11 April and 25 April 2027'], ['next uk general election', 'Next UK general election', 'By 15 August 2029'], ['next us presidential election', 'Next US presidential election', 'Tuesday, 7 November 2028'], ['εκλογές', null], ['δημοτικές εκλογές 2028', null], ['us election 2024', null], ['πότε είναι οι φοιτητικές εκλογές', null], ['election results 2027', null]]);
  assert.match(diary('εκλογές 2027', DAY).lines.join(' '), /24 Δεκεμβρίου 2026/); assert.equal(diary('εκλογές 2027', '2027-03-16'), null, 'by then a day is probably set');
  assert.equal(dow('2028-11-07'), 2); assert.equal(dow('2027-04-11'), 0); assert.equal(dow('2027-04-25'), 0);
});

test('every event: whole days in their order, its own name finds it, and a source', () => {
  for (const x of EVENTS) {
    for (const [a, b] of x.days) assert.ok(a <= b && /^202[78]-\d\d-\d\d$/.test(a) && !Number.isNaN(Date.parse(b)), x.name[0]);
    assert.ok(x.days.every((d, i) => !i || x.days[i - 1][1] < d[0]), x.name[0]); assert.match(x.source[1], /^https:\/\//);
  }
  for (const [d, n] of [['2027-02-07', 0], ['2027-05-03', 1], ['2027-01-10', 0], ['2027-03-14', 0], ['2027-11-14', 0], ['2027-09-04', 6], ['2027-11-08', 1]]) assert.equal(dow(d), n, d);
  for (const q of ['Tokyo Marathon', 'Athens Half Marathon', 'Glastonbury Festival', 'Burning Man', 'Critics Choice Awards', 'Golden Globes', 'Oscar nominations', 'BAFTA Film Awards', 'The Oscars', 'Grammy Awards', 'Cannes Film Festival', 'Venice Film Festival', 'Sundance Film Festival', 'gamescom', 'IFA Berlin', 'Rugby World Cup', 'Basketball World Cup', 'The Masters', 'PGA Championship', 'Ryder Cup', 'Cricket World Cup', 'World Athletics Championships', 'European Games', 'Tomorrowland', 'MWC Barcelona', 'CES']) assert.equal(diary(`when is ${q}`, DAY)?.ask, q);
  assert.equal(instant('coachella 2027', DAY).kind, 'basic'); assert.equal(instant('champions league final 2027', DAY).kind, 'champions'); assert.equal(instant('eurovision 2027', DAY)?.label === 'WHEN IT IS', false);
});

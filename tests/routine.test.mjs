// What a parish writes in its calendar for its own people, told apart from what a guest can go to. Every title here is made up.
import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, kindOf } from '../greek-events/extract.js';

const all = (kind, titles) => { for (const t of titles) assert.equal(kindOf(t), kind, t); };
const e = (title, more) => ({ title, start: '2027-02-09T18:00', end: null, allDay: false, place: '', url: '', about: '', kind: kindOf(title), source: 'Sample Parish', ...more });

test('groups that meet and days of the parish year are its routine', () => {
  all('regular', ['Young Adult Ministry', 'Comfort in Grief Ministry', 'Homeschool Co-Op', 'Home School Co-op', 'Men’s club 6pm', 'Ladies Club', 'Stewardship Sunday', 'Golden Circle', 'Faith Time', 'Sunrise Hope Group', 'Seniors @ Play', 'Daughters of Penelope', 'Daughters of Penelope-HR', 'President’s Day', "President's Day", 'Superbowl Sunday', 'Mah Jong Mondays']);
  all('event', ['Homeless Ministry Water Drive', 'Family Ministry Picnic', 'Vasilopita and Stewardship Sunday', 'Daughters of Penelope Bake Sale', 'Superbowl Party', "President's Day Glendi", 'Cooking Club Breakfast', 'Comedy Club Night', 'End of Ministry Year Celebration']);
});
test('the business of a parish stays its business when the title names a retreat, a tour or a sale', () => {
  all('regular', ['Final Day for 2026 Donations', 'Last day to order bread', 'Final Day of Religious Education', 'Sample Metropolis Clergy Assembly', 'Clergy Family Lenten Retreat', 'Parish Council Retreat (off-site)', 'Orthodox Catechism Class #24: Church Tour', 'Conference Room for Introduction to Orthodoxy', 'Bake Sale Distribution', 'DOP: Tsoureki pick up', 'K-8 Spring Pics', 'Church School resumes']);
  all('event', ['Last day to see the exhibition', 'Last Day of the Greek Festival', 'Parish Retreat', 'Church Tour', 'Youth Conference', 'Family Lenten Retreat', 'Bake Sale', 'Red Egg Dyeing & Distribution - hall']);
});
test('a Sunday that is known by its Gospel is a service', () => {
  all('service', ['Prodigal Son (Cathedral)', 'Myrrhbearers (Cathedral)', 'Paralytic', 'The Samaritan Woman', 'Blind Man (Chapel)', 'Publican & Pharisee', 'S.S. Constantine and Helen (Cathedral)']);
  all('event', ['Prodigal Son: a talk with dinner', 'The Prodigal Son, a play for children']);
});
test('a title that says nothing, and the name day of a priest, are left out', () => {
  assert.deepEqual(classify([e('Church event'), e('Church: Event'), e('Library event'), e('Parish Events'), e('Fr. Sample’s name day'), e("Father John Sample's Name Day"), e('Dn. Sample name day party')]).map(x => x.title), []);
  assert.deepEqual(classify([e('Name Day Luncheon'), e('St. Sample name day celebration'), e('Church Picnic'), e('Library Movie')]).map(x => x.title), ['Name Day Luncheon', 'St. Sample name day celebration', 'Church Picnic', 'Library Movie']);
});
test('a note for the staff does not stand in the place', () => {
  const at = place => classify([e('Sample Lecture', { place })])[0].place;
  assert.equal(at('Lobby - Hot Cider NO COFFEE SECURITY'), 'Lobby - Hot Cider'); assert.equal(at('Multi purpose room SECURITY'), 'Multi purpose room'); assert.equal(at('SECURITY'), '');
  assert.equal(at('Security Hall, 1 Sample Street'), 'Security Hall, 1 Sample Street'); assert.equal(at('Social Security Building'), 'Social Security Building');
});

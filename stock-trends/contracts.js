// Contracts of the U.S. government, from USAspending. The collector keeps the largest ones of each period, the page asks the source itself for one recipient. No DOM and no network here.
export const SOURCE = 'https://api.usaspending.gov/api/v2/search/spending_by_award/', MOST = 100, PERIODS = [30, 90, 365];
export const AGENCIES = ['Department of Defense', 'Department of Energy', 'Department of Health and Human Services', 'Department of Homeland Security', 'Department of Veterans Affairs', 'National Aeronautics and Space Administration', 'General Services Administration', 'Department of Transportation', 'Department of State', 'Department of the Treasury'];
const FIELDS = ['Award ID', 'Recipient Name', 'Award Amount', 'Description', 'Start Date', 'End Date', 'Awarding Agency', 'generated_internal_id'];
/** The question: the largest contracts that were signed or changed between two days, for one agency or for all, and for one recipient or for all. */
export const question = ({ from, to, agency = '', who = '' }) => ({
  filters: { award_type_codes: ['A', 'B', 'C', 'D'], time_period: [{ start_date: from, end_date: to }], ...(who && { recipient_search_text: [who] }), ...(agency && { agencies: [{ type: 'awarding', tier: 'toptier', name: agency }] }) },
  fields: FIELDS, sort: 'Award Amount', order: 'desc', limit: MOST, page: 1,
});
/** What a contract is for, in one line. The register writes it in capitals. */
export const about = s => (s || '').replace(/\s+/g, ' ').trim().toLowerCase().replace(/^./, c => c.toUpperCase()).slice(0, 180);
/** The answer as rows: { name, amount, agency, what, start, id }, where id leads to the page of the contract. */
export function rowsOf(j) {
  if (!Array.isArray(j?.results)) throw new Error('shape');
  return j.results.map(r => ({ name: r['Recipient Name'] || '', amount: r['Award Amount'] || 0, agency: r['Awarding Agency'] || '', what: about(r.Description), start: r['Start Date'] || '', id: r.generated_internal_id || '' }));
}
const KEYS = ['name', 'amount', 'agency', 'what', 'start', 'id'];
/** Rows without the names of their fields, as they stand in data/contracts, and back. */
export const pack = rows => rows.map(r => KEYS.map(k => r[k])), unpack = l => l.map(r => Object.fromEntries(KEYS.map((k, i) => [k, r[i]])));
/** The rows of the collected file for one agency, '' for all of them, or null when they are not in it. */
export const listed = (file, agency = '') => (Object.hasOwn(file?.by || {}, agency) ? unpack(file.by[agency]) : null);
/** Whether the collected file is new enough to stand for the answer of today. It is made once a day, and a run can come some hours late. */
export const recent = (file, now) => now - Date.parse(file?.updated) < 40 * 36e5;

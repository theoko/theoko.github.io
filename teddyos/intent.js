// What somebody wants who types into Search, from linux/teddyos-search/intent.py in github.com/theoko/os. Rules only: they are quick, they work without a network, and nobody has to guess what they do.
import { focus, isGoal, isTask, wantsEmail, wantsLinkedin, wantsWhatsapp } from './engine.js';

const NAME = { linkedin: 'LinkedIn', whatsapp: 'WhatsApp', email: 'email' };
/** kind: 'message' | 'project' | 'task' | 'lookup' | 'choose'. For 'choose' the ways to go on are in `options`. */
const intent = (kind, query, about, more) => ({ kind, query, about, channel: '', sure: 0, summary: '', options: [], ...more });
const reply = (query, about, channel, sure, summary = `AI help replying on ${NAME[channel]} — you always send.`) => intent('message', query, about, { channel, sure, summary });
const WORK = ['work on ', 'working on ', 'wanna work', 'want to work', 'open project', 'continue on '];

export function classify(text) {
  const q = (text || '').trim(); if (!q) return intent('lookup', '', '', { sure: 1, summary: 'Type what you need.' }); const low = q.toLowerCase(), about = focus(q), li = wantsLinkedin(q), wa = wantsWhatsapp(q);
  if (li && wa) { const l = [reply(q, about, 'linkedin', 0.7), reply(q, about, 'whatsapp', 0.7)]; if (low.lastIndexOf('whatsapp') > low.lastIndexOf('linkedin')) l.reverse(); return intent('choose', q, about, { channel: l[0].channel, sure: 0.7, options: l, summary: 'Looks like you want AI help replying to messages. Pick LinkedIn or WhatsApp — nothing is sent without you.' }); }
  for (const [yes, channel, what] of [[li, 'linkedin', 'LinkedIn messages'], [wa, 'whatsapp', 'WhatsApp messages'], [wantsEmail(q), 'email', 'email']]) if (yes) return reply(q, about, channel, 0.95, `Looks like you want AI help with ${what}. AI drafts; you always send.`);
  if (anyInbox(low)) return intent('choose', q, about, { sure: 0.55, summary: 'Looks like you want help replying to messages. Which inbox? AI only drafts — you always send.', options: [...['email', 'whatsapp', 'linkedin'].map(c => reply(q, about, c, 0.5, `Draft ${NAME[c]} replies with AI (you paste and send).`)), intent('lookup', q, about, { sure: 0.35, summary: 'Just search for this instead.' })] });
  if (isGoal(q)) {
    const folder = isFolder(about), named = WORK.some(p => low.includes(p)); if (isTask(q) && !folder) return intent('task', q, about, { sure: 0.85, summary: 'We’ll help with that in plain words.' });
    if (folder || named) return intent('project', q, about, { sure: named ? 0.85 : 0.7, summary: about ? `Looks like you want help with “${about}”.` : 'Looks like you want help with a project.' });
    return intent('choose', q, about, { sure: 0.5, summary: 'What do you want to do?', options: [intent('project', q, about, { sure: 0.5, summary: `Work on a project called “${about || 'this'}”.` }), intent('task', q, about, { sure: 0.45, summary: 'Just get help with what you typed.' })] });
  }
  return intent('lookup', q, about, { sure: 0.9, summary: 'Searching for that.' });
}
/** An option that somebody picked is certain. */
export const pick = o => ({ ...o, sure: 1, options: [] });
export const label = o => (o.kind === 'message' ? `Reply on ${o.channel === 'email' ? 'Email' : NAME[o.channel]} with AI` : o.kind === 'project' ? `Work on “${o.about || 'a project'}”` : o.kind === 'task' ? 'Get help with what I typed' : 'Just search');
export const under = o => ({ message: 'AI drafts paste-ready replies — you always send', project: 'Open tools for this project folder', task: 'Ask AI in plain words', lookup: 'Look it up in the guide and on the web' })[o.kind];

const INBOX = ['reply to my message', 'respond to my message', 'answer my message', 'clear my inbox', 'check my messages', 'check my inbox', 'catch up on my messages', 'help me reply', 'help me respond', 'draft a reply', 'draft replies', 'text people back', 'reply with ai', 'respond with ai'];
function anyInbox(low) { if (/linkedin|whatsapp|whats app/.test(low)) return false; return INBOX.some(p => low.includes(p)) || (/reply|respond|answer|draft/.test(low) && /message|inbox|dm/.test(low)); }
/** Does this look like the name of a folder or of a repository? */
function isFolder(about) {
  const s = about.trim(), low = s.toLowerCase(); if (!s || /message|email|inbox|reply|linkedin|whatsapp|meeting|calendar|help me/.test(low)) return false; const w = low.split(/\s+/); if (w.length >= 4) return false; if (/[/_-]/.test(s)) return true; return w.length === 1 ? w[0].length >= 2 : w.length === 2 && w.every(x => x.length >= 2) && !['my', 'the', 'a', 'an'].includes(w[0]);
}

const STEPS = {
  linkedin: { open: 'LinkedIn Messaging', paste: 'the latest message (or short thread)', draft: 'a warm, professional reply I can paste back into LinkedIn — under ~90 words, no hashtags, no fake claims about my work', two: '(A) short & friendly (B) a bit more formal' },
  whatsapp: { open: 'WhatsApp Web', paste: 'the latest message (or short thread)', draft: 'a natural reply I can paste back into WhatsApp — under ~80 words, match their tone (casual if they are casual), no corporate fluff, no fake claims', two: '(A) short & chill (B) a bit clearer / more careful' },
  email: { open: 'Email', paste: 'the email (or short thread)', draft: 'a clear reply I can paste into my mail app — under ~120 words, match their tone, no fake claims', two: '(A) short & friendly (B) a bit more formal' },
};
/** What is handed to an assistant for a round of replies. Nobody but the person sends anything. */
export function replyPrompt(channel, words = '') {
  const s = STEPS[channel], my = channel === 'email' ? 'email' : `${NAME[channel]} messages`; return `I want AI help replying to my ${my} right now. ${s.open} is open on this computer.\n\nYou are my reply co-pilot. Take one thread at a time:\n1) In one short sentence, ask me to paste ${s.paste} I need to answer.\n2) When I paste, draft ${s.draft}.\n3) Offer two options if useful: ${s.two}.\n4) End each draft with “Ready to paste — send the next one when you want.”\n5) Never claim you sent anything. You only draft; I paste and send.\n\nStart now with step 1.${words ? `\n\nTheir words: ${words}` : ''}`;
}
/** For a model in the browser that writes at once: the message is there already. */
export const draftPrompt = (channel, message) => `Draft ${STEPS[channel].draft}. Give two options: ${STEPS[channel].two}. Answer in the language of the message. Do not invent facts, dates or promises; where one is needed, write [fill in].\n\nThe message:\n${message}`;

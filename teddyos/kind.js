// Which of the five lines beside the answer a request belongs to. What it means is decided in intent.js, shelf.js and engine.js; this only finds its line on the page. No DOM.
/** i: what classify() says. files: it asks about the files themselves. web: the open web knows better. */
export const kindOf = (i, files, web) => (files ? 'files' : i.kind === 'lookup' ? (web ? 'web' : 'questions') : { message: 'messages', project: 'projects' }[(i.options[0] || i).kind] || 'questions');

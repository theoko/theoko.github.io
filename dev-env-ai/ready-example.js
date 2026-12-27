// A made-up project with the usual slips, for somebody who wants to see the check first. Nobody's work, and the key in it belongs to nobody.
const KEY = ['sk', 'live', 'MadeUpKeyOfNobody42x'].join('_'), Q = "'"; // the quotes stand apart, so that the names in the text are not taken for files of this page
const FILES = {
  'package.json': `{
  "name": "lantern-shop",
  "description": "A made-up shop that sells paper lanterns.",
  "scripts": { "dev": "NODE_ENV=development node server.js", "seed": "node scripts/seed.js", "test": "node --test" },
  "dependencies": { "react": "^19.0.0", "react-dom": "^19.0.0" }
}
`,
  'server.js': `import express from 'express';
import fs from 'node:fs';
import { prices } from ${Q}./src/prices.local.js${Q};
import Card from ${Q}./src/components/card.jsx${Q};

const app = express();
const stripeKey = '${KEY}';
const lanterns = fs.readFileSync('/Users/ann/Desktop/lanterns.csv', 'utf8');
connect(process.env.DATABASE_URL);
app.listen(process.env.PORT || 3000);
`,
  'src/prices.local.js': 'export const prices = { small: 4, large: 9 };\n',
  'src/components/Card.jsx': 'export default ({ name }) => <article>{name}</article>;\n',
  '.gitignore': 'node_modules/\n*.local.js\n',
  '.env': 'DATABASE_URL=postgres://localhost/lanterns\n',
};
/** The files as the browser would hand over a folder. */
export const example = () => Object.entries(FILES).map(([path, text]) => { const f = new File([text], path.split('/').pop()); Object.defineProperty(f, 'webkitRelativePath', { value: `lantern-shop/${path}` }); return f; });

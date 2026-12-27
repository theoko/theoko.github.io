// Explains a configuration file line by line: a Dockerfile, a file of Docker Compose or a workflow of GitHub Actions. It builds and starts nothing. Pure functions, no DOM.
import { fileKind } from './file-kind.js'; import { docker } from './file-docker.js'; import { compose } from './file-compose.js'; import { flow } from './file-flow.js';

const HOW = { docker, compose, flow };
/**
 * text: the file. facts: { name, lines, today }, where lines are the supported versions of the tools and today the day as YYYY-MM-DD.
 * Returns { kind, title, says, runs: [{ text, code }], parts: [{ from, to, code, title, rows, runs }], warns: [{ level, line, lines, text, fix }] }, or null for a text that is none of the three. Every text comes as [English, Greek].
 */
export function tellFile(text, facts = {}) { const s = String(text).replace(/^\uFEFF/, ''), kind = facts.kind || fileKind(s, facts.name); return kind ? HOW[kind](s, facts) : null; }

/** Files to try the page with. Nobody's work, and each has a few of the usual slips. */
export const EXAMPLES = {
  docker: `FROM node:22
WORKDIR /app
COPY . .
RUN npm install
ENV NODE_ENV=production
EXPOSE 3000
CMD npm start
`,
  compose: `services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      DATABASE_URL: postgres://shop:lantern@localhost:5432/shop
    depends_on:
      - db
  db:
    image: postgres:17
    environment:
      POSTGRES_USER: shop
      POSTGRES_PASSWORD: lantern
      POSTGRES_DB: shop
    ports:
      - "5432:5432"
`,
  flow: `name: Tests
on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    strategy:
      matrix:
        python-version: [3.10, 3.12, 3.14]
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: \${{ matrix.python-version }}
          cache: pip
      - run: pip install -r requirements.txt
      - run: pytest | tee result.txt
      - uses: actions/upload-artifact@v3
        if: always()
        with:
          name: result
          path: result.txt
`,
};

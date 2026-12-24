// From a new project to a running one: the file to begin with where a framework makes none, the commands that start it, and the address where it answers. Pure data and functions, no DOM.
// scripts/try-start.mjs does all of this for real on Ubuntu, Fedora and Arch, and asks each address for an answer.

const web = port => `http://localhost:${port}`, npm = (run, port, more) => ({ in: 'my-app', run, at: web(port), ...more });
const EXPRESS = `const express = require('express');
const app = express();

app.get('/', (req, res) => res.send('It works.'));

app.listen(3000, () => console.log('Open http://localhost:3000'));
`;
const FASTIFY = `const app = require('fastify')({ logger: true });

app.get('/', async () => ({ message: 'It works.' }));

app.listen({ port: 3000 });
`;
const DASH = `from dash import Dash, Input, Output, callback, dcc, html

app = Dash()
app.layout = [dcc.Input(id="name", placeholder="Your name"), html.P(id="hello")]


@callback(Output("hello", "children"), Input("name", "value"))
def greet(name):
    return f"Hello {name or 'there'}"


if __name__ == "__main__":
    app.run(debug=True)
`;
const THREE = `<!doctype html>
<meta charset="utf-8">
<title>A cube</title>
<style>body { margin: 0 }</style>
<script type="module">
  import * as THREE from 'three';

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 100);
  camera.position.z = 3;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(innerWidth, innerHeight);
  document.body.append(renderer.domElement);

  const cube = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshNormalMaterial());
  scene.add(cube);

  renderer.setAnimationLoop(time => {
    cube.rotation.set(time / 2000, time / 1000, 0);
    renderer.render(scene, camera);
  });
</script>
`;
const GRADIO = `import gradio as gr


def greet(name):
    return f"Hello {name or 'there'}"


gr.Interface(fn=greet, inputs="text", outputs="text").launch()
`;
const GIN = `package main

import "github.com/gin-gonic/gin"

func main() {
	app := gin.Default()
	app.GET("/", func(c *gin.Context) { c.String(200, "It works.") })
	app.Run("127.0.0.1:8080")
}
`;
const AXUM = `use axum::{routing::get, Router};

#[tokio::main]
async fn main() {
    let app = Router::new().route("/", get(|| async { "It works." }));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
`;
const MERN = `const express = require('express');
const mongoose = require('mongoose');

const Note = mongoose.model('Note', { text: String });
const app = express();
app.use(express.json());

app.get('/api/notes', async (req, res) => res.json(await Note.find()));
app.post('/api/notes', async (req, res) => res.json(await Note.create({ text: req.body.text })));

mongoose.connect('mongodb://127.0.0.1:27017/my-app').then(() => app.listen(3000, () => console.log('Open http://localhost:3000/api/notes')));
`;
const FLASK = `from flask import Flask

app = Flask(__name__)


@app.get("/")
def home():
    return "It works."
`;
const FASTAPI = `from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "It works."}
`;
const STREAMLIT = `import streamlit as st

name = st.text_input("Your name")
st.write("Hello", name or "there")
`;
const DISCORD_JS = `const { Client, Events, GatewayIntentBits } = require('discord.js');

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once(Events.ClientReady, async me => {
  await me.application.commands.create({ name: 'ping', description: 'Says whether the bot is awake' });
  console.log(me.user.tag + ' is online. Write /ping on your server.');
});

client.on(Events.InteractionCreate, async i => {
  if (i.isChatInputCommand() && i.commandName === 'ping') await i.reply('It works.');
});

try { process.loadEnvFile(); } catch { /* there is no .env yet */ }
const token = process.env.DISCORD_TOKEN;
if (token) client.login(token);
else console.log('No token yet. Put it into the file .env, as DISCORD_TOKEN=...');
`;
const DISCORD_PY = `import os

import discord
from discord import app_commands
from dotenv import load_dotenv


class Bot(discord.Client):
    async def setup_hook(self):
        await tree.sync()

    async def on_ready(self):
        print(f"{self.user} is online. Write /ping on your server.")


bot = Bot(intents=discord.Intents.default())
tree = app_commands.CommandTree(bot)


@tree.command(description="Says whether the bot is awake")
async def ping(interaction: discord.Interaction):
    await interaction.response.send_message("It works.")


load_dotenv()
token = os.getenv("DISCORD_TOKEN")
if token:
    bot.run(token)
else:
    print("No token yet. Put it into the file .env, as DISCORD_TOKEN=...")
`;
const GRAMMY = `const { Bot } = require('grammy');

function begin(token) {
  const bot = new Bot(token);
  bot.command('start', ctx => ctx.reply('It works. Write something.'));
  bot.on('message:text', ctx => ctx.reply('You wrote: ' + ctx.message.text));
  bot.start({ onStart: me => console.log('@' + me.username + ' is online. Write to it in Telegram.') });
}

try { process.loadEnvFile(); } catch { /* there is no .env yet */ }
const token = process.env.TELEGRAM_TOKEN;
if (token) begin(token);
else console.log('No token yet. Put it into the file .env, as TELEGRAM_TOKEN=...');
`;
const TELEGRAM_PY = `import os

from dotenv import load_dotenv
from telegram import Update
from telegram.ext import ApplicationBuilder, CommandHandler, ContextTypes, MessageHandler, filters


async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("It works. Write something.")


async def answer(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text("You wrote: " + update.message.text)


async def online(app):
    print(f"@{app.bot.username} is online. Write to it in Telegram.")


load_dotenv()
token = os.getenv("TELEGRAM_TOKEN")
if token:
    app = ApplicationBuilder().token(token).post_init(online).build()
    app.add_handler(CommandHandler("start", start))
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, answer))
    app.run_polling()
else:
    print("No token yet. Put it into the file .env, as TELEGRAM_TOKEN=...")
`;
const PHP = `<?php
echo 'It works. This is PHP ' . PHP_VERSION;
`;
/** A bot signs in with a token. The starting files read it from the file .env, so that it never stands in the code. */
const SECRET = name => `Save it next to the bot in a file with the name .env, as one line: ${name}=, and the token right after it. Whoever has the token has the bot, so show it to nobody, and write .env into the file .gitignore before you use Git.`;
const DISCORD = `The bot needs an account first. At discord.com/developers/applications press “New Application”, and on its page “Bot” get the token. ${SECRET('DISCORD_TOKEN')} Under “OAuth2” tick “bot” and “applications.commands”, and open the address that comes out to bring the bot to your server.`;
const TELEGRAM = `The bot needs an account first. Write /newbot to @BotFather in Telegram, and it gives you the token. ${SECRET('TELEGRAM_TOKEN')}`;
const TAILWIND = [{ path: 'vite.config.mjs', text: `import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({ plugins: [tailwindcss()] });
` }, { path: 'style.css', text: '@import "tailwindcss";\n' }, { path: 'index.html', text: `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>My page</title>
<link rel="stylesheet" href="/style.css">
<h1 class="p-8 text-3xl font-bold underline">It works.</h1>
</html>
` }];
const ELEVENTY = `---
title: My site
---
# {{ title }}

It works. Every Markdown file in this folder becomes a page.
`;
const VITEPRESS = `# My docs

It works. Every Markdown file in this folder becomes a page.
`;
const HUGO = `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>{{ .Site.Title }}</title>
<h1>{{ .Site.Title }}</h1>
<p>It works.</p>
<ul>{{ range .Site.RegularPages }}<li><a href="{{ .RelPermalink }}">{{ .Title }}</a></li>{{ end }}</ul>
</html>
`;
const PYGAME = `import pygame

pygame.init()
screen = pygame.display.set_mode((640, 400))
pygame.display.set_caption("My game")
clock = pygame.time.Clock()
x, y = 320, 200

running = True
while running:
    for event in pygame.event.get():
        if event.type == pygame.QUIT:
            running = False
    keys = pygame.key.get_pressed()
    x += (keys[pygame.K_RIGHT] - keys[pygame.K_LEFT]) * 5
    y += (keys[pygame.K_DOWN] - keys[pygame.K_UP]) * 5
    screen.fill("midnightblue")
    pygame.draw.circle(screen, "gold", (x, y), 20)
    pygame.display.flip()
    clock.tick(60)

pygame.quit()
`;
// The two programs take the key from .env or from “ant auth login”, whichever is there. When a model declines, the API lets another one answer: https://platform.claude.com/docs/en/build-with-claude/refusals-and-fallback
const CLAUDE_PY = `import anthropic
from dotenv import load_dotenv

load_dotenv()
client = anthropic.Anthropic()
messages = []
print("Write to Claude. An empty line ends it.")

while text := input("You: ").strip():
    messages.append({"role": "user", "content": text})
    try:
        with client.beta.messages.stream(
            model="claude-opus-5-6",
            max_tokens=64000,
            messages=messages,
            betas=["server-side-fallback-2026-07-01"],
            fallbacks="default",
        ) as stream:
            for part in stream.text_stream:
                print(part, end="", flush=True)
            answer = stream.get_final_message()
    except (anthropic.AnthropicError, TypeError) as problem:
        print(problem)
        break
    print()
    if answer.stop_reason == "refusal":
        print("Claude does not answer that one.")
        messages.pop()
    else:
        messages.append({"role": "assistant", "content": answer.content})
`;
const CLAUDE_JS = `const { Anthropic } = require('@anthropic-ai/sdk');
const { createInterface } = require('node:readline/promises');

try { process.loadEnvFile(); } catch { /* there is no .env yet */ }

async function chat() {
  const client = new Anthropic();
  const lines = createInterface({ input: process.stdin, output: process.stdout });
  const messages = [];
  console.log('Write to Claude. An empty line ends it.');
  for (let text; (text = (await lines.question('You: ')).trim());) {
    messages.push({ role: 'user', content: text });
    const stream = client.beta.messages.stream({
      model: 'claude-opus-5-6',
      max_tokens: 64000,
      messages,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
    });
    stream.on('text', part => process.stdout.write(part));
    const answer = await stream.finalMessage();
    console.log();
    if (answer.stop_reason === 'refusal') {
      console.log('Claude does not answer that one.');
      messages.pop();
    } else messages.push({ role: 'assistant', content: answer.content });
  }
  lines.close();
}

chat().catch(problem => { console.log(problem.message); process.exit(1); });
`;
const CLAUDE = `It is a conversation in the terminal. The API has an account of its own at platform.claude.com, which you pay by use, apart from any plan of claude.ai. Sign in once with “ant auth login” (platform.claude.com/docs/en/cli-sdks-libraries/cli/quickstart has that program), or make a key there and save it next to the program in a file with the name .env, as one line: ANTHROPIC_API_KEY=, and the key right after it. Whoever has the key spends your money, so show it to nobody, and write .env into the file .gitignore before you use Git.`;
const jupyter = { run: 'jupyter lab', at: web(8888) + '/lab', says: 'Jupyter opens in your browser by itself.' };

/**
 * What each framework needs after its project is made. in: the folder. file, or files: what to save first. first: commands that run once. run: the command that starts it every time.
 * at: where it answers. says: what else a person should know. asks: the one question that no option answers beforehand. data: where a database server is set, for frameworks that begin with SQLite.
 */
export const START = {
  React: [npm('npm run dev', 5173, { first: ['npm install'] })],
  'Next.js': [npm('npm run dev', 3000)],
  Vue: [npm('npm run dev', 5173, { first: ['npm install'] })],
  Nuxt: [npm('npm run dev', 3000)],
  // Its own installation gives up after a while on a slow computer and only says so, so the packages are asked for once more. That does nothing when they are there.
  Astro: [npm('npm run dev', 4321, { first: ['npm install'] })],
  Ember: [npm('npm start', 4200)],
  Svelte: [npm('npm run dev', 5173)],
  SolidJS: [npm('npm run dev', 5173, { first: ['npm install'] })],
  Preact: [npm('npm run dev', 5173, { first: ['npm install'] })],
  'Three.js': [{ file: { path: 'index.html', text: THREE }, run: 'npx vite', at: web(5173) }],
  'Browser extension': [{ in: 'my-app', first: ['npm install'], run: 'npm run dev', says: 'WXT opens a browser with the extension in it, and loads it again when you save a file. “npm run build” makes the finished one in the folder .output.' }],
  'Tailwind CSS': [{ files: TAILWIND, run: 'npx vite', at: web(5173) }],
  'VS Code extension': [{ run: 'code my-app', says: 'Press F5 there. A second window opens with your extension in it. Open its Command Palette and run “Hello World”. The code is in src/extension.ts.' }],
  Hugo: [{ in: 'my-app', files: [{ path: 'my-app/layouts/index.html', text: HUGO }], run: 'hugo server', at: web(1313), says: 'A new site of Hugo is empty. This file is its first page, and themes.gohugo.io has finished looks.' }],
  Jekyll: [{ in: 'my-app', run: 'bundle exec jekyll serve', at: web(4000), says: 'The posts are the files in _posts. GitHub Pages builds such a site by itself.' }],
  Eleventy: [{ file: { path: 'index.md', text: ELEVENTY }, run: 'npx @11ty/eleventy --serve', at: web(8080) }],
  VitePress: [{ file: { path: 'docs/index.md', text: VITEPRESS }, run: 'npx vitepress dev docs', at: web(5173) }],
  Docusaurus: [npm('npm start', 3000)],
  MkDocs: [{ run: 'mkdocs serve', at: web(8000), says: 'The pages are the Markdown files in the folder docs.' }],
  Angular: [npm('npm start', 4200, { asks: 'Angular asks once whether it may collect how you use it. Both answers are fine.' })],
  'React Native': [npm('npm run web', 8081, { says: 'That is the app in the browser. For a phone run “npm start” and scan the code with the Expo Go app.' })],
  Express: [{ file: { path: 'index.js', text: EXPRESS }, run: 'node index.js', at: web(3000) }],
  'React Router': [npm('npm run dev', 5173)],
  Fastify: [{ file: { path: 'app.js', text: FASTIFY }, run: 'node app.js', at: web(3000) }],
  Hono: [npm('npm run dev', 3000)],
  NestJS: [npm('npm run start:dev', 3000)],
  Electron: [{ in: 'my-app', run: 'npm start', says: 'The app opens in a window of its own.' }],
  'MERN stack': [{ part: 'the page', in: 'client', first: ['npm install'], run: 'npm run dev', at: web(5173) }, { part: 'the server', file: { path: 'server.js', text: MERN }, run: 'node server.js', at: web(3000) + '/api/notes', says: 'It needs MongoDB to be running, and a terminal of its own next to the one of the page.' }],
  Django: [{ first: ['python manage.py migrate'], run: 'python manage.py runserver', at: web(8000), data: 'DATABASES in mysite/settings.py' }],
  Flask: [{ file: { path: 'app.py', text: FLASK }, run: 'flask run --debug --port 8000', at: web(8000) }],
  FastAPI: [{ file: { path: 'main.py', text: FASTAPI }, run: 'fastapi dev main.py', at: web(8000) + '/docs' }],
  'Data science': [jupyter],
  PyTorch: [jupyter],
  TensorFlow: [jupyter],
  Streamlit: [{ file: { path: 'streamlit_app.py', text: STREAMLIT }, run: 'streamlit run streamlit_app.py --server.headless true', at: web(8501) }],
  Gradio: [{ file: { path: 'gradio_app.py', text: GRADIO }, run: 'python gradio_app.py', at: web(7860) }],
  Dash: [{ file: { path: 'dash_app.py', text: DASH }, run: 'python dash_app.py', at: web(8050) }],
  'discord.js': [{ file: { path: 'discord-bot.js', text: DISCORD_JS }, run: 'node discord-bot.js', says: DISCORD }],
  'discord.py': [{ file: { path: 'discord_bot.py', text: DISCORD_PY }, run: 'python discord_bot.py', says: DISCORD }],
  grammY: [{ file: { path: 'telegram-bot.js', text: GRAMMY }, run: 'node telegram-bot.js', says: TELEGRAM }],
  'python-telegram-bot': [{ file: { path: 'telegram_bot.py', text: TELEGRAM_PY }, run: 'python telegram_bot.py', says: TELEGRAM }],
  Pygame: [{ file: { path: 'game.py', text: PYGAME }, run: 'python game.py', says: 'A window opens with a ball that the arrow keys move. pygame-ce is the Pygame that its community keeps up to date, and the code is the same for both.' }],
  'Claude API with Python': [{ file: { path: 'claude_chat.py', text: CLAUDE_PY }, run: 'python claude_chat.py', says: CLAUDE }],
  'Claude API with Node.js': [{ file: { path: 'claude-chat.js', text: CLAUDE_JS }, run: 'node claude-chat.js', says: CLAUDE }],
  Gin: [{ file: { path: 'main.go', text: GIN }, first: ['go mod tidy'], run: 'go run .', at: web(8080) }],
  Axum: [{ file: { path: 'src/main.rs', text: AXUM }, run: 'cargo run', at: web(3000), says: 'The first start compiles for a minute or two.' }],
  Laravel: [{ in: 'my-app', run: 'php artisan serve', at: web(8000), data: 'the DB_ lines in .env' }],
  Symfony: [{ in: 'my-app', run: 'php -S localhost:8000 -t public', at: web(8000), says: 'Symfony greets you with its welcome page until you write a first page of your own.' }],
  WordPress: [{ run: 'php -S localhost:8000 -t wordpress', at: web(8000), says: 'WordPress asks there for the name, user and password of an empty database in MySQL.' }],
  'LAMP stack': [{ file: { path: 'index.php', text: PHP }, run: 'php -S localhost:8000', at: web(8000), says: 'PHP serves the page itself here. Apache is only needed on a real server.' }],
  'Ruby on Rails': [{ in: 'my-app', first: ['ruby bin/rails db:prepare'], run: 'ruby bin/rails server', at: web(3000), data: 'config/database.yml' }],
  'Spring Boot': [{ in: 'my-app', run: 'sh ./mvnw spring-boot:run', at: web(8080) + '/actuator/health' }],
  Phoenix: [{ in: 'my_app', first: ['mix ecto.create'], run: 'mix phx.server', at: web(4000), data: 'config/dev.exs' }],
  Tauri: [{ in: 'my-app', first: ['npm install'], run: 'npm run tauri dev', says: 'The first start compiles for some minutes. Then the app opens in a window of its own.' }],
  'ASP.NET': [{ run: 'dotnet run --project my-app --urls http://localhost:5080', at: web(5080) }],
};

/** Frameworks that can be told at the start which database server they get. */
const DATABASE = { 'Ruby on Rails': { postgres: ' --database=postgresql', mysql: ' --database=mysql' }, Phoenix: { postgres: '', mysql: ' --database mysql', none: ' --database sqlite3' } };
const SERVERS = { postgres: 'PostgreSQL', mysql: 'MySQL', mariadb: 'MariaDB' };
/** The Pythons that a framework has packages for, where the newest one is not among them. scripts/check-registry.mjs says when this has changed. */
export const PYTHON = { TensorFlow: '>=3.10,<3.15' };
const slug = s => s.toLowerCase().replace(/\bon rails\b|\W/g, '');

/**
 * The commands that make the projects of these frameworks, and the way each one starts. tools: the ids of the plan.
 * Two frameworks that would both make “my-app” get a folder with their own name each. Returns { project, starts, asks }, all for every system. Each start has its files, none or more. A stack can bring starts of its own, as tailwind.js does. asks holds the versions that a framework needs, as plan() reads them.
 */
export function begin(stacks, tools = []) {
  const each = (c, f) => (typeof c === 'string' ? f(c) : Object.fromEntries(Object.entries(c).map(([os, x]) => [os, f(x)]))), own = stacks.filter(s => s.project.some(c => JSON.stringify(c).includes('my-app'))).length > 1, db = Object.keys(SERVERS).find(id => tools.includes(id));
  const of = s => { const to = c => (own ? c.replace(/\bmy-app\b/g, `${slug(s.name)}-app`) : c), d = DATABASE[s.name], flag = d ? d[db] ?? d.none ?? '' : ''; return { to, make: c => each(c, x => to(x) + (/^mix phx\.new |\brails"? new /.test(x) ? flag : '')), served: d ? flag !== (d.none ?? '') : false }; };
  const old = stacks.find(s => PYTHON[s.name]);
  return {
    asks: new Map(old ? [['python', { range: PYTHON[old.name], from: old.name }]] : []),
    project: stacks.flatMap(s => s.project.map(of(s).make)),
    starts: stacks.flatMap(s => { const { to, served } = of(s); return (s.starts || START[s.name] || []).map(({ data, file, files = file ? [file] : [], ...x }) => ({ name: s.name, ...x, files: files.map(f => ({ ...f, path: to(f.path) })), in: x.in && to(x.in), first: (x.first || []).map(to), run: to(x.run), says: [x.says, db && data && (served ? `It looks for ${SERVERS[db]} with the user and password in ${data}, so set yours there first.` : `It begins with SQLite, a database in one file. ${SERVERS[db]} is set in ${data}.`)].filter(Boolean).join(' ') })); }),
  };
}
/** The command of one system, from one that is the same everywhere or from { linux, fedora, arch }. Empty when that system needs none. */
export const forSystem = (c, os) => (typeof c === 'string' ? c : c[os] || '');
/** One start as the lines to type, one after the other. */
/** The programs that a project of Gradle or Maven brings along, by their names on Windows. */
export const wrapped = c => c.replace(/^sh \.\/gradlew/, '.\\gradlew.bat').replace(/^sh \.\/mvnw/, '.\\mvnw.cmd');
export const typing = (s, os) => [...(s.in ? [`cd ${s.in}`] : []), ...s.first, s.run].map(c => (os === 'win' ? wrapped(c).replace(/ -- /g, " '--' ") : c));
/** Two of them on one port cannot run side by side. Returns the names that share one, like [['Flask', 'Laravel', '8000']]. */
export function clashes(starts) {
  const seen = new Map(), out = []; for (const s of starts) { const port = s.at?.match(/:(\d+)/)?.[1]; if (!port) continue; if (seen.has(port)) out.push([seen.get(port), s.name, port]); else seen.set(port, s.name); }
  return out;
}

#!/usr/bin/env node
// Installs shared agent config from this repo into Pi and OpenCode, and .config/ into ~/.config.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import readline from 'node:readline/promises';
import { fileURLToPath } from 'node:url';

const REPO = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = REPO;
const CONFIG_SOURCE = path.join(REPO, '.config');
const HOME = os.homedir();
const AGENTS_DIR = path.join(HOME, '.agents');
const PI_DIR = path.join(HOME, '.pi', 'agent');
const CONFIG_DIR = path.join(HOME, '.config');
const OPENCODE_DIR = path.join(CONFIG_DIR, 'opencode');
const IGNORED = new Set(['node_modules', '.DS_Store', '.git']);
// Any home dir not named heymynameisrob is the n8n machine.
const IS_N8N = path.basename(HOME) !== 'heymynameisrob';
const N8N_TAG = /\.n8n(?=\.|$)/;

const log = (message) => console.log(message);
const src = (...parts) => path.join(SOURCE, ...parts);

function exists(target) {
	try {
		fs.lstatSync(target);
		return true;
	} catch {
		return false;
	}
}

// Returns the *.n8n.* variant of a file on the n8n machine, if one exists.
function variant(file) {
	if (!IS_N8N) return file;
	const ext = path.extname(file);
	const n8nFile = `${file.slice(0, file.length - ext.length)}.n8n${ext}`;
	return exists(n8nFile) ? n8nFile : file;
}

// Inside a copied dir: on n8n, *.n8n.* files replace their base file. Elsewhere, drop them.
function resolveVariants(dir) {
	for (const name of fs.readdirSync(dir)) {
		const file = path.join(dir, name);
		if (fs.lstatSync(file).isDirectory()) resolveVariants(file);
		else if (N8N_TAG.test(name)) {
			if (IS_N8N) fs.renameSync(file, path.join(dir, name.replace(N8N_TAG, '')));
			else fs.rmSync(file);
		}
	}
}

function copy(source, to) {
	const from = variant(source);
	fs.rmSync(to, { recursive: true, force: true });
	fs.mkdirSync(path.dirname(to), { recursive: true });
	fs.cpSync(from, to, { recursive: true, filter: (file) => !IGNORED.has(path.basename(file)) });
	if (fs.lstatSync(to).isDirectory()) resolveVariants(to);
	log(`copy    ${to}${from === source ? '' : ' (n8n)'}`);
}

function copyEntries(fromDir, toDir) {
	if (!fs.existsSync(fromDir)) return;
	if (exists(toDir) && fs.lstatSync(toDir).isSymbolicLink()) {
		fs.rmSync(toDir);
		log(`unlink  ${toDir}`);
	}
	for (const name of fs.readdirSync(fromDir)) {
		if (!IGNORED.has(name) && !N8N_TAG.test(name)) copy(path.join(fromDir, name), path.join(toDir, name));
	}
}

function link(target, linkPath) {
	if (exists(linkPath)) {
		const stat = fs.lstatSync(linkPath);
		if (stat.isSymbolicLink() && path.resolve(path.dirname(linkPath), fs.readlinkSync(linkPath)) === target) return;
		if (stat.isDirectory() && !stat.isSymbolicLink()) {
			// Keep anything only present locally before replacing the directory with a link.
			for (const name of fs.readdirSync(linkPath)) {
				const dest = path.join(target, name);
				if (!exists(dest)) fs.renameSync(path.join(linkPath, name), dest);
			}
		}
		fs.rmSync(linkPath, { recursive: true, force: true });
	}
	fs.mkdirSync(path.dirname(linkPath), { recursive: true });
	fs.symlinkSync(target, linkPath);
	log(`link    ${linkPath} -> ${target}`);
}

function installShared() {
	const skills = path.join(AGENTS_DIR, 'skills');
	fs.mkdirSync(skills, { recursive: true });
	copyEntries(src('skills'), skills);
	link(skills, path.join(PI_DIR, 'skills'));
	link(skills, path.join(OPENCODE_DIR, 'skills'));

	const commands = path.join(AGENTS_DIR, 'commands');
	fs.mkdirSync(commands, { recursive: true });
	copyEntries(src('commands'), commands);
	copyEntries(commands, path.join(PI_DIR, 'prompts'));
	copyEntries(commands, path.join(OPENCODE_DIR, 'commands'));

	for (const name of ['AGENTS.md', 'GLOSSARY.md']) {
		const file = path.join(AGENTS_DIR, name);
		copy(src(name), file);
		link(file, path.join(PI_DIR, name));
		link(file, path.join(OPENCODE_DIR, name));
	}
}

function installPi() {
	const plugins = src('plugins', 'pi');
	for (const name of fs.readdirSync(plugins)) {
		if (IGNORED.has(name) || N8N_TAG.test(name)) continue;
		const from = path.join(plugins, name);
		if (fs.statSync(from).isDirectory()) copyEntries(from, path.join(PI_DIR, name));
		else copy(from, path.join(PI_DIR, name));
	}
	copyEntries(src('themes', 'pi'), path.join(PI_DIR, 'themes'));
	copy(src('.pi', 'agent', 'mcp.json'), path.join(PI_DIR, 'mcp.json'));
}

// Asks before replacing an existing file. Answers: y(es), n(o), a(ll), s(kip all).
async function confirmReplace(file, state) {
	if (state.answer === 'a') return true;
	if (state.answer === 's' || !process.stdin.isTTY) return false;
	state.rl ??= readline.createInterface({ input: process.stdin, output: process.stdout });
	/** Ctrl+D or closed input means skip all. **/
	const reply = await state.rl.question(`replace ${file}? [y/n/a/s] `).then(
		(answer) => answer.trim().toLowerCase(),
		() => 's',
	);
	if (reply === 'a' || reply === 's') state.answer = reply;
	return reply === 'y' || reply === 'a';
}

async function copyConfigFiles(fromDir, toDir, state) {
	for (const name of fs.readdirSync(fromDir)) {
		if (IGNORED.has(name) || N8N_TAG.test(name)) continue;
		const from = path.join(fromDir, name);
		const to = path.join(toDir, name);
		if (fs.statSync(from).isDirectory()) {
			await copyConfigFiles(from, to, state);
			continue;
		}
		if (exists(to) && !(await confirmReplace(to, state))) {
			log(`skip    ${to}`);
			continue;
		}
		copy(from, to);
	}
}

/** OpenCode is left out here because installOpencode() handles it. **/
async function installConfig() {
	const state = { answer: '', rl: null };
	for (const name of fs.readdirSync(CONFIG_SOURCE)) {
		if (IGNORED.has(name) || name === 'opencode') continue;
		await copyConfigFiles(path.join(CONFIG_SOURCE, name), path.join(CONFIG_DIR, name), state);
	}
	state.rl?.close();
}

function installOpencode() {
	copy(path.join(CONFIG_SOURCE, 'opencode', 'opencode.json'), path.join(OPENCODE_DIR, 'opencode.json'));
	copyEntries(src('plugins', 'opencode'), path.join(OPENCODE_DIR, 'plugins'));
	copyEntries(src('themes', 'opencode'), path.join(OPENCODE_DIR, 'themes'));
}

installShared();
installPi();
installOpencode();
await installConfig();
log('Done. Run `npm ci` in ~/.pi/agent if Pi dependencies changed.');

import { execFile } from "node:child_process";
import { randomBytes } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { promisify } from "node:util";

import { marked } from "marked";

import type { AssistantMessage } from "@earendil-works/pi-ai";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const execFileAsync = promisify(execFile);

/** Extract text blocks from an assistant message. */
function textContent(content: unknown): string {
	if (!Array.isArray(content)) return "";

	return content
		.filter(function isTextBlock(block): block is { type: "text"; text: string } {
			return (
				typeof block === "object" &&
				block !== null &&
				"type" in block &&
				block.type === "text" &&
				"text" in block &&
				typeof block.text === "string"
			);
		})
		.map(function getText(block) {
			return block.text;
		})
		.join("\n\n");
}

/** Escape text before insertion into an HTML document. */
function escapeHtml(value: string): string {
	const entities: Record<string, string> = {
		"&": "&amp;",
		"<": "&lt;",
		">": "&gt;",
		'"': "&quot;",
		"'": "&#39;",
	};
	return value.replace(/[&<>"']/g, function replaceCharacter(character) {
		return entities[character] ?? character;
	});
}

/** Convert relative file links to absolute Zed links. */
function scopeFileLinks(html: string, repoPath: string): string {
	return html.replace(/href="([^"]+)"/g, function replaceLink(_match, href: string) {
		if (href.startsWith("#") || /^[a-z][a-z\d+.-]*:/i.test(href)) return _match;

		const fragmentIndex = href.search(/[?#]/);
		const filePath = fragmentIndex === -1 ? href : href.slice(0, fragmentIndex);
		const suffix = fragmentIndex === -1 ? "" : href.slice(fragmentIndex);
		if (!filePath) return _match;

		const absolutePath = resolve(repoPath, filePath);
		return `href="zed://${encodeURI(absolutePath)}${suffix}"`;
	});
}

/** Join wrapped table rows without changing fenced code blocks. */
function joinTableRows(markdown: string): string {
	const lines: string[] = [];
	let inTable = false;
	let fence: string | undefined;

	for (const line of markdown.split("\n")) {
		const marker = /^\s{0,3}(`{3,}|~{3,})/.exec(line)?.[1];
		if (marker && !fence) {
			fence = marker;
		} else if (marker && fence && marker[0] === fence[0] && marker.length >= fence.length) {
			fence = undefined;
			lines.push(line);
			continue;
		}
		if (fence) {
			inTable = false;
			lines.push(line);
			continue;
		}

		if (/^\s*\|\s*:?-+:?\s*\|/.test(line)) inTable = true;
		if (!line.trim()) inTable = false;

		if (inTable && line.trim() && !line.trimStart().startsWith("|")) {
			const previous = lines.pop() ?? "";
			lines.push(`${previous.trimEnd()} ${line.trim()}`);
		} else {
			lines.push(line);
		}
	}

	return lines.join("\n");
}

/** Build an HTML preview with the stored typeset styles. */
function htmlDocument(markdown: string, title: string, repoPath: string, styles: string): string {
	const html = scopeFileLinks(marked.parse(joinTableRows(markdown)), repoPath)
		.replace(/<table>/g, '<div class="typeset-scroll"><table>')
		.replace(/<\/table>/g, '</table></div>');
	return `<!doctype html>
<html lang="en">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${escapeHtml(title)}</title>
	<link rel="preconnect" href="https://fonts.googleapis.com">
	<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
	<link href="https://fonts.googleapis.com/css2?family=Geist:wght@100..900&amp;family=Geist+Mono:wght@100..900&amp;display=swap" rel="stylesheet">
	<style>
		${styles}
		:root {
			--font-heading: "Geist", sans-serif;
			--font-mono: "Geist Mono", monospace;
			font-family: "Geist", sans-serif;
			color: #0f172a;
			background: #f8fafc;
		}
		* { box-sizing: border-box; }
		body { margin: 0; padding: 2.5rem 1rem; }
		main { max-width: 48rem; margin-inline: auto; padding: 2rem clamp(1.5rem, 5vw, 2.5rem); border-radius: 0.75rem; background: white; box-shadow: 0 1px 2px rgb(0 0 0 / 0.05); }
		@media print {
			:root { background: white; }
			body { padding: 0; }
			main { max-width: none; padding: 0; box-shadow: none; }
		}
	</style>
</head>
<body>
	<main class="typeset">
		${html}
	</main>
</body>
</html>
`;
}

/** Return the current Git branch or a stable fallback. */
async function getBranchName(pi: ExtensionAPI, cwd: string): Promise<string> {
	const result = await pi.exec("git", ["branch", "--show-current"], { cwd });
	const branch = result.code === 0 ? result.stdout.trim() : "";
	return branch || basename(cwd) || "preview";
}

/** Convert a branch name to a safe file-name segment. */
function safeFileSegment(value: string): string {
	const segment = value
		.toLowerCase()
		.replace(/[^a-z0-9._-]+/g, "-")
		.replace(/^-+|-+$/g, "");
	return segment || "preview";
}

/** Create a short URL-safe random identifier. */
function randomId(length = 6): string {
	const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";
	const bytes = randomBytes(length);
	let value = "";
	for (const byte of bytes) value += alphabet[byte % alphabet.length];
	return value;
}

/** Open a local file in the default browser. */
async function openInBrowser(path: string): Promise<void> {
	const command = process.platform === "darwin" ? "open" : "xdg-open";
	await execFileAsync(command, [path]);
}

export default function readExtension(pi: ExtensionAPI) {
	pi.registerCommand("read", {
		description: "Open the latest assistant response as a temporary HTML page",
		async handler(_args, ctx) {
			await ctx.waitForIdle();

			const branch = ctx.sessionManager.getBranch();
			let assistantMessage: AssistantMessage | undefined;
			for (let index = branch.length - 1; index >= 0; index--) {
				const entry = branch[index];
				if (entry?.type === "message" && entry.message.role === "assistant") {
					assistantMessage = entry.message;
					break;
				}
			}

			if (!assistantMessage) {
				ctx.ui.notify("No assistant response to read", "warning");
				return;
			}

			const markdown = textContent(assistantMessage.content);
			if (!markdown.trim()) {
				ctx.ui.notify("The latest assistant response has no Markdown text", "warning");
				return;
			}

			const branchName = safeFileSegment(await getBranchName(pi, ctx.cwd));
			const fileName = `${branchName}-${randomId()}.html`;
			const path = resolve(process.env.TMPDIR ?? "/tmp", fileName);
			const styles = await readFile(new URL("./typeset.css", import.meta.url), "utf8");
			await writeFile(path, htmlDocument(markdown, branchName, ctx.cwd, styles), "utf8");

			try {
				await openInBrowser(path);
			} catch (error) {
				ctx.ui.notify(`Created ${path}`, "info");
				ctx.ui.notify(`Could not open HTML preview: ${String(error)}`, "warning");
				return;
			}

			ctx.ui.notify(`Opened ${path}`, "info");
		},
	});
}

// Dependency-free static verification for the Stage 1 prototype (run: node scripts/verify.mjs).
// Covers the repeatable static checks from AGENTS.md section 4 so they cannot be skipped or miswritten;
// browser smoke and click-driven checks still run separately via headless Chromium / CDP.

import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
let passedSections = 0;

// Resolve every relative path against the repo root so the script works from any working directory.
const fromRoot = rel => path.join(rootDir, rel);
const toPosix = p => p.split(path.sep).join("/");
const relFromRoot = abs => toPosix(path.relative(rootDir, abs));

const listFiles = (subdir, ext) =>
	fs
		.readdirSync(fromRoot(subdir))
		.filter(name => name.endsWith(ext))
		.sort()
		.map(name => path.join(fromRoot(subdir), name));

// One section reporter keeps exit status non-zero if any assertion failed while still showing all failures.
const runSection = (label, fn) => {
	const before = errors.length;
	fn();
	const failed = errors.length - before;
	if (failed === 0) {
		passedSections += 1;
		console.log(`PASS  ${label}`);
	} else {
		console.log(`FAIL  ${label} (${failed} issue${failed === 1 ? "" : "s"})`);
	}
};

// Shared HTML/XML comment rules: balanced markers and no "--" inside comment text (AGENTS.md section 3).
const checkComments = (text, fileLabel) => {
	const openCount = (text.match(/<!--/g) || []).length;
	const closeCount = (text.match(/-->/g) || []).length;
	if (openCount !== closeCount) {
		errors.push(`${fileLabel}: unbalanced comment markers (<!-- = ${openCount}, --> = ${closeCount})`);
		return null;
	}
	const comments = text.match(/<!--[\s\S]*?-->/g) || [];
	if (comments.length !== openCount) {
		errors.push(`${fileLabel}: malformed or overlapping comment markers`);
		return null;
	}
	for (const comment of comments) {
		const inner = comment.slice(4, -3);
		if (inner.includes("--")) {
			errors.push(`${fileLabel}: comment contains "--" inside text: ${comment.slice(0, 60)}...`);
		}
	}
	return text.replace(/<!--[\s\S]*?-->/g, "");
};

// Tokenizer ignores quoted attribute values so '>' inside an attribute never splits a tag in half,
// and skips XML declarations (<?xml ... ?>) plus HTML doctypes (<!doctype html>). Uses exec() in a
// while loop rather than matchAll() because matchAll clones the regex and ignores lastIndex jumps.
const TAG_TOKEN = /<\?[\s\S]*?\?>|<![^>]*>|<\/?[a-zA-Z][a-zA-Z0-9-]*(?:"[^"]*"|'[^']*'|[^"'<>])*>/g;
const ATTR_VALUE = /([a-zA-Z_:][a-zA-Z0-9_.:-]*)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g;
const HTML_VOID = new Set([
	"area", "base", "br", "col", "embed", "hr", "img", "input",
	"link", "meta", "param", "source", "track", "wbr"
]);

const readTags = markup => {
	const tags = [];
	const stack = [];
	const lower = markup.toLowerCase();

	let match;
	while ((match = TAG_TOKEN.exec(markup)) !== null) {
		const token = match[0];
		if (token.startsWith("<!") || token.startsWith("<?")) continue;

		if (token.startsWith("</")) {
			const name = token.slice(2, token.indexOf(">")).trim().toLowerCase();
			const top = stack.pop();
			if (top !== name) {
				tags.push({ error: `mismatched </${name}> (open stack top: ${top || "none"})` });
				return { tags, stack, unbalanced: true };
			}
			continue;
		}

		const nameMatch = token.match(/^<([a-zA-Z][a-zA-Z0-9-]*)/);
		const name = nameMatch[1].toLowerCase();
		const selfClosing = token.endsWith("/>") || HTML_VOID.has(name);
		const attrs = {};
		for (const attrMatch of token.matchAll(ATTR_VALUE)) {
			const value = attrMatch[2] ?? attrMatch[3] ?? attrMatch[4] ?? "";
			attrs[attrMatch[1].toLowerCase()] = value;
		}

		tags.push({ name, attrs, selfClosing, raw: token });

		if (!selfClosing) {
			// Inline script/style bodies can contain "<" characters; skip raw text up to the closing tag.
			if (name === "script" || name === "style") {
				const closeIdx = lower.indexOf(`</${name}`, TAG_TOKEN.lastIndex);
				if (closeIdx === -1) {
					tags.push({ error: `unclosed raw-text element <${name}>` });
					return { tags, stack: [name], unbalanced: true };
				}
				const closeEnd = markup.indexOf(">", closeIdx);
				if (closeEnd === -1) {
					tags.push({ error: `unclosed closing tag for <${name}>` });
					return { tags, stack: [name], unbalanced: true };
				}
				TAG_TOKEN.lastIndex = closeEnd + 1;
			} else {
				stack.push(name);
			}
		}
	}

	return { tags, stack, unbalanced: stack.length > 0 };
};

// ---------------------------------------------------------------------------
// 1. HTML structure, unique IDs, local href/src targets, and anchor fragments
// ---------------------------------------------------------------------------
const htmlFiles = fs
	.readdirSync(rootDir)
	.filter(name => name.endsWith(".html"))
	.sort()
	.map(name => path.join(rootDir, name));

const pageIds = new Map();
const allIds = new Set();
const pageScripts = new Map();

runSection(`HTML nesting, IDs, local refs, and comments (${htmlFiles.length} pages)`, () => {
	if (htmlFiles.length === 0) {
		errors.push("No root .html pages found");
		return;
	}

	for (const file of htmlFiles) {
		const label = relFromRoot(file);
		const raw = fs.readFileSync(file, "utf8");
		const stripped = checkComments(raw, label);
		if (stripped === null) continue;

		const { tags, stack, unbalanced } = readTags(stripped);
		if (unbalanced) {
			errors.push(`${label}: unclosed tags [${stack.join(", ")}] or ${tags.find(t => t.error)?.error || "nesting mismatch"}`);
		}

		const ids = new Set();
		const scripts = [];
		for (const tag of tags) {
			if (tag.error) continue;

			if (tag.attrs.id !== undefined) {
				if (tag.attrs.id.trim() === "") {
					errors.push(`${label}: empty id attribute on <${tag.name}>`);
				} else if (ids.has(tag.attrs.id)) {
					errors.push(`${label}: duplicate id "${tag.attrs.id}"`);
				} else {
					ids.add(tag.attrs.id);
					allIds.add(tag.attrs.id);
				}
			}

			if (tag.name === "script") {
				scripts.push(tag);
			}

			for (const attr of ["href", "src"]) {
				const value = tag.attrs[attr];
				if (!value || /^(?:https?:)?\/\//i.test(value) || /^(?:mailto|tel|data|javascript):/i.test(value)) {
					continue;
				}

				const hashIdx = value.indexOf("#");
				const hash = hashIdx === -1 ? "" : value.slice(hashIdx + 1);
				const withoutHash = hashIdx === -1 ? value : value.slice(0, hashIdx);
				const queryIdx = withoutHash.indexOf("?");
				const filePart = queryIdx === -1 ? withoutHash : withoutHash.slice(0, queryIdx);

				if (filePart === "") {
					continue; // same-page anchors are checked in pass 2 once all page IDs are collected
				}

				const target = path.resolve(path.dirname(file), decodeURIComponent(filePart));
				if (!target.startsWith(rootDir + path.sep)) {
					errors.push(`${label}: local reference escapes repo root: ${value}`);
					continue;
				}
				if (!fs.existsSync(target)) {
					errors.push(`${label}: broken ${attr} target "${value}"`);
					continue;
				}

				// Cross-page anchors are checked in a second pass once every page's IDs are indexed.
			}
		}

		pageIds.set(label, ids);
		pageScripts.set(label, scripts);
	}

	// Second pass resolves cross-page #fragment links regardless of file iteration order.
	for (const file of htmlFiles) {
		const label = relFromRoot(file);
		const raw = fs.readFileSync(file, "utf8");
		const { tags } = readTags(raw.replace(/<!--[\s\S]*?-->/g, ""));
		for (const tag of tags) {
			if (tag.error) continue;
			for (const attr of ["href", "src"]) {
				const value = tag.attrs[attr];
				if (!value || !value.includes("#")) continue;
				if (/^(?:https?:)?\/\//i.test(value) || /^(?:mailto|tel|data):/i.test(value)) continue;
				const [rawPart, hash] = value.split("#");
				if (!hash) continue;
				const cleanPart = rawPart.split("?")[0];
				if (cleanPart === "") {
					if (!pageIds.get(label).has(decodeURIComponent(hash))) {
						errors.push(`${label}: same-page anchor "#${hash}" has no matching id`);
					}
					continue;
				}
				const target = path.resolve(path.dirname(file), decodeURIComponent(cleanPart));
				const targetIds = pageIds.get(relFromRoot(target));
				if (targetIds && !targetIds.has(decodeURIComponent(hash))) {
					errors.push(`${label}: anchor "${value}" target id not found in ${relFromRoot(target)}`);
				}
			}
		}
	}
});

// ---------------------------------------------------------------------------
// 2. JavaScript syntax and getElementById cross-check
// ---------------------------------------------------------------------------
runSection("JavaScript syntax and getElementById cross-check", () => {
	const jsFiles = listFiles("js", ".js");
	const mjsFiles = listFiles("scripts", ".mjs");
	if (jsFiles.length === 0) {
		errors.push("No js/*.js files found");
		return;
	}

	for (const file of [...jsFiles, ...mjsFiles]) {
		const res = spawnSync(process.execPath, ["--check", file], { encoding: "utf8" });
		if (res.error || res.status !== 0) {
			errors.push(`${relFromRoot(file)}: node --check failed: ${res.error ? res.error.message : res.stderr.trim()}`);
		}
	}

	// Match getElementById literals directly on source (never strip comments with //.*, which eats URLs in strings).
	const callRe = /getElementById\(\s*["'`]([^"'`]+)["'`]\s*\)/g;
	const referenced = new Map();
	for (const file of jsFiles) {
		const src = fs.readFileSync(file, "utf8");
		for (const match of src.matchAll(callRe)) {
			if (!referenced.has(match[1])) referenced.set(match[1], []);
			referenced.get(match[1]).push(relFromRoot(file));
		}
	}

	// Guard against a broken matcher silently passing an empty set (happened manually in a past build).
	if (referenced.size === 0) {
		errors.push("getElementById matcher found 0 calls — matcher is broken, refusing to treat as a pass");
	}

	for (const [id, sources] of referenced) {
		if (!allIds.has(id)) {
			errors.push(`getElementById("${id}") referenced in ${sources.join(", ")} but not found in any HTML page`);
		}
	}
});

// ---------------------------------------------------------------------------
// 3. CSS comment and brace balance (string-aware so content: "{" cannot skew depth)
// ---------------------------------------------------------------------------
runSection("CSS brace and comment balance", () => {
	const cssFiles = listFiles("css", ".css");
	if (cssFiles.length === 0) {
		errors.push("No css/*.css files found");
		return;
	}

	for (const file of cssFiles) {
		const label = relFromRoot(file);
		const raw = fs.readFileSync(file, "utf8");
		const open = (raw.match(/\/\*/g) || []).length;
		const close = (raw.match(/\*\//g) || []).length;
		if (open !== close) {
			errors.push(`${label}: unbalanced /* */ markers (${open} open, ${close} close)`);
			continue;
		}

		const code = raw.replace(/\/\*[\s\S]*?\*\//g, "");
		let depth = 0;
		let quote = null;
		for (let i = 0; i < code.length; i += 1) {
			const ch = code[i];
			if (quote) {
				if (ch === "\\") i += 1;
				else if (ch === quote) quote = null;
				continue;
			}
			if (ch === "'" || ch === '"') {
				quote = ch;
			} else if (ch === "{") {
				depth += 1;
			} else if (ch === "}") {
				depth -= 1;
				if (depth < 0) {
					errors.push(`${label}: unexpected closing } at offset ${i}`);
					break;
				}
			}
		}
		if (quote) errors.push(`${label}: unclosed string literal`);
		if (depth !== 0) errors.push(`${label}: unbalanced { } braces (net depth ${depth})`);
	}
});

// ---------------------------------------------------------------------------
// 4. SVG XML validity, comment rules, and toggle-pair consistency basics
// ---------------------------------------------------------------------------
runSection("SVG XML and comment checks", () => {
	const svgFiles = listFiles("assets", ".svg");
	if (svgFiles.length === 0) {
		errors.push("No assets/*.svg files found");
		return;
	}

	for (const file of svgFiles) {
		const label = relFromRoot(file);
		const raw = fs.readFileSync(file, "utf8");
		const stripped = checkComments(raw, label);
		if (stripped === null) continue;

		const { tags, stack, unbalanced } = readTags(stripped);
		if (unbalanced) {
			errors.push(`${label}: XML tag nesting invalid (${stack.join(", ")})`);
		}
		const firstElement = tags.find(t => t.name);
		if (!firstElement || firstElement.name !== "svg") {
			errors.push(`${label}: root element is not <svg>`);
		}
	}

	// Prefer a real XML parser when Python 3 is installed; skip gracefully on machines without it.
	const pyScript = "import sys, xml.etree.ElementTree as ET\nfor p in sys.argv[1:]:\n    ET.parse(p)\n";
	const res = spawnSync("python3", ["-c", pyScript, ...svgFiles], { encoding: "utf8" });
	if (res.error && res.error.code === "ENOENT") {
		console.log("      note: python3 not found — skipped ElementTree XML parse (tag-stack check above still ran)");
	} else if (res.error || res.status !== 0) {
		errors.push(`ElementTree XML parse failed: ${res.error ? res.error.message : res.stderr.trim()}`);
	}
});

// ---------------------------------------------------------------------------
// 5. Trailing newlines on text files (.nojekyll deliberately excluded)
// ---------------------------------------------------------------------------
runSection("Trailing newlines and .nojekyll marker", () => {
	const textFiles = [
		...htmlFiles,
		...fs.readdirSync(rootDir).filter(n => n.endsWith(".md")).sort().map(n => fromRoot(n)),
		...listFiles("css", ".css"),
		...listFiles("js", ".js"),
		...listFiles("scripts", ".mjs"),
		...listFiles("assets", ".svg")
	];

	for (const file of textFiles) {
		if (!fs.readFileSync(file, "utf8").endsWith("\n")) {
			errors.push(`${relFromRoot(file)}: missing trailing newline`);
		}
	}

	// GitHub Pages ignores Jekyll when .nojekyll exists; keep it present and 0 bytes by convention.
	const nojekyll = fromRoot(".nojekyll");
	if (!fs.existsSync(nojekyll)) {
		errors.push(".nojekyll is missing (needed so GitHub Pages serves the static site without Jekyll)");
	} else if (fs.statSync(nojekyll).size !== 0) {
		errors.push(".nojekyll should stay a 0-byte marker file");
	}
});

// ---------------------------------------------------------------------------
// 6. Session and head-guard script conventions (AGENTS.md section 5)
// ---------------------------------------------------------------------------
runSection("Session script loading conventions", () => {
	for (const [label, scripts] of pageScripts) {
		const globalScript = scripts.find(s => s.attrs.src === "./js/global.js");
		if (!globalScript || !/\bdefer\b/.test(globalScript.raw)) {
			errors.push(`${label}: ./js/global.js must load with defer`);
		}
	}

	// Boolean attributes like defer have no =value pair, so check raw tag text and confirm placement in <head>.
	const assertBlockingHeadGuard = (page, src) => {
		const scripts = pageScripts.get(page) || [];
		const guard = scripts.find(s => s.attrs.src === src);
		if (!guard || /\bdefer\b/.test(guard.raw) || /\basync\b/.test(guard.raw)) {
			errors.push(`${page}: needs a non-deferred, non-async ${src} guard script`);
			return;
		}
		const raw = fs.readFileSync(fromRoot(page), "utf8");
		const pos = raw.indexOf(guard.raw);
		if (pos === -1 || pos > raw.indexOf("</head>")) {
			errors.push(`${page}: ${src} must load inside <head> so it runs before body markup paints`);
		}
	};

	assertBlockingHeadGuard("login.html", "./js/auth-guard.js");
	assertBlockingHeadGuard("signup.html", "./js/auth-guard.js");
	assertBlockingHeadGuard("dashboard.html", "./js/dashboard.js");
});

if (errors.length > 0) {
	console.log("\nVerification failed:");
	for (const err of errors) console.log(`  - ${err}`);
	process.exit(1);
}

console.log(`\nAll ${passedSections} static check sections passed (${errors.length} errors).`);

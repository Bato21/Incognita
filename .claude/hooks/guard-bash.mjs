// PreToolUse guard for subagents. Usage: node guard-bash.mjs <build|verify|diff>
// Exit code 2 blocks the command. This is a second barrier, not a sandbox.
import { readFileSync } from 'node:fs';

const mode = process.argv[2];

const FORBIDDEN = [
  /\bgit\b[^;&|\n]*\s(merge(?!-)|push|send-pack|pull|rebase)\b/,
  /\bgit\b[^;&|\n]*\balias\./,
  /\bgh\b[^;&|\n]*\s(merge|api|workflow|release|repo\s+(edit|delete))\b/,
  /\bwrangler(@\S+)?\b[^;&|\n]*\s(deploy|publish|rollback|versions|triggers|pages|secret|delete|r2|d1|kv)\b/,
  /\beas(-cli)?(@\S+)?\s[^;&|\n]*\b(build|submit|update|deploy|workflow|env|credentials)\b/,
  /\bsupabase(@\S+)?\b[^;&|\n]*\s(push|deploy|link|secrets|projects|reset|repair|up)\b/,
  /\b(npm|yarn|pnpm|bun)\b[^;&|\n]*\sdeploy/,
  /(^|[\s;&|/])claude\s/,
  /(^|[\s"'=/<:])\.env(?!\.example)/,
  /\.dev\.vars/,
];

const WRITES = [
  /\bgit\b[^;&|\n]*\s(add|commit|reset|checkout|switch|restore|clean|stash|apply|am|cherry-pick|revert|tag|rm|mv)\b/,
  /\bsed\b[^;&|\n]*\s(-\w*i|--in-place)/,
  /(^|[\s;&|])(rm|mv|cp|tee|truncate|dd|patch|touch|ln)\s/,
  /--fix\b/,
  /(^|[^0-9&>])>{1,2}\s*(?!\/dev\/null|&)\S/,
];

const READ_ONLY_GIT = /^git (diff|log|show|status|merge-base|rev-parse)( [^;&|<>$`\n\\]*)?$/;

function reject(raw) {
  // Commit messages are text, not commands. Double quotes that can expand are kept.
  const command = raw.replace(/(\s(?:-m|--message)[\s=]+)("[^"$`\\]*"|'[^']*')/g, '$1MSG');
  if (mode === 'diff') {
    return !READ_ONLY_GIT.test(command) || /--(output|ext-diff|textconv|no-index)/.test(command) || /\.env(?!\.example)/.test(command);
  }
  const rules = mode === 'verify' ? [...FORBIDDEN, ...WRITES] : FORBIDDEN;
  return rules.some((rule) => rule.test(command));
}

let command;
try {
  command = JSON.parse(readFileSync(0, 'utf8')).tool_input.command.trim();
} catch {
  process.stderr.write('guard-bash: unreadable hook input, blocked.');
  process.exit(2);
}
if (!['build', 'verify', 'diff'].includes(mode) || reject(command)) {
  process.stderr.write(`guard-bash: command not allowed for this agent (${mode}). Report it to the main session.`);
  process.exit(2);
}

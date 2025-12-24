import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { z } from "zod";
import { execFile } from "node:child_process";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

// IMPORTANT: For stdio servers, never write to stdout.
// If you need logs, write to stderr.
function log(...args: unknown[]) {
  process.stderr.write(args.map(String).join(" ") + "\n");
}

const DraftReleaseNotesSchema = z.object({
  repoPath: z.string().min(1).describe("Absolute path to a git repository"),
  range: z
    .string()
    .min(1)
    .describe("Git revision range, e.g. v1.2.0..HEAD or HEAD~50..HEAD"),
  maxCommits: z.number().int().min(1).max(200).default(50),
});

const server = new Server(
  { name: "release-notes-mcp", version: "0.1.0" },
  { capabilities: { tools: {} } }
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "draft_release_notes",
        description:
          "Draft release notes from git history for a given repo and revision range.",
        inputSchema: {
          type: "object",
          properties: {
            repoPath: { type: "string", description: "Absolute repo path" },
            range: { type: "string", description: "Git revision range" },
            maxCommits: { type: "number", description: "Max commits (1..200)" },
          },
          required: ["repoPath", "range"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name !== "draft_release_notes") {
    throw new Error(`Unknown tool: ${request.params.name}`);
  }

  const args = DraftReleaseNotesSchema.parse(request.params.arguments);

  // Get commit subjects in a compact form
  const { stdout } = await execFileAsync("git", [
    "-C",
    args.repoPath,
    "log",
    args.range,
    "-n",
    String(args.maxCommits),
    "--pretty=format:%s",
  ]);

  const lines = stdout
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  // Super simple grouping, tweak as you like
  const features = lines.filter((l) => /^feat(\(|:)/i.test(l));
  const fixes = lines.filter((l) => /^fix(\(|:)/i.test(l));
  const other = lines.filter((l) => !features.includes(l) && !fixes.includes(l));

  const md = [
    "# Release Notes (Draft)",
    "",
    "## Features",
    ...(features.length ? features.map((x) => `- ${x}`) : ["- None"]),
    "",
    "## Fixes",
    ...(fixes.length ? fixes.map((x) => `- ${x}`) : ["- None"]),
    "",
    "## Other changes",
    ...(other.length ? other.map((x) => `- ${x}`) : ["- None"]),
    "",
    "## Notes",
    "- This draft is generated from commit subjects. Edit for clarity.",
  ].join("\n");

  return {
    content: [{ type: "text", text: md }],
  };
});

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  log("release-notes-mcp running over stdio");
}

main().catch((err) => {
  log("Fatal:", err);
  process.exit(1);
});


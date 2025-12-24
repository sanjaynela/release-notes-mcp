# Release Notes MCP Server

A minimal Model Context Protocol (MCP) server that generates release notes from git commit history.

## Overview

This MCP server exposes a single tool `draft_release_notes` that:
- Takes a repository path and git revision range
- Extracts commit messages from git history
- Groups commits into Features, Fixes, and Other changes
- Returns a formatted markdown draft

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Git installed and accessible in PATH

## Installation

1. Install dependencies:
```bash
npm install
```

2. Build the TypeScript project:
```bash
npm run build
```

## Usage

### Running the Server

Start the server:
```bash
npm start
```

**Important**: The server runs over stdio and waits for MCP client connections. When you run `npm start` directly, you'll see:
```
release-notes-mcp running over stdio
```

This is **expected behavior** - the server is waiting for MCP protocol messages. It won't do anything interactive until a client (like Cursor or MCP Inspector) connects to it.

To actually use the server, you need to either:
1. Connect it to Cursor (see "Connecting to Cursor" below)
2. Test it with MCP Inspector (see "Debugging with MCP Inspector" below)

### Debugging with MCP Inspector

Before connecting to an AI client, test the server with MCP Inspector:

```bash
npx @modelcontextprotocol/inspector -- node dist/index.js
```

This allows you to:
- Verify the tool appears in `listTools`
- Test `draft_release_notes` with real repository paths and ranges
- Debug issues before integrating with your AI client

### Connecting to Cursor

Add this to your `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "release-notes": {
      "command": "node",
      "args": ["/absolute/path/to/release-notes-mcp/dist/index.js"]
    }
  }
}
```

Replace `/absolute/path/to/release-notes-mcp` with the actual path to this project.

After adding the config:
1. Restart Cursor completely
2. Go to Settings → Tools & MCP
3. Verify "release-notes" appears in Installed MCP Servers
4. Use Agent mode to call the tool

### Example Tool Usage

Once connected, you can ask your AI assistant:

```
"Use the release notes tool to draft release notes for /Users/sanjay/personalProjects/release-notes-mcp from HEAD~10..HEAD"
```

Or with a tag range:
```
"Draft release notes for /path/to/repo from v1.2.0..HEAD"
```

## How It Works

1. **Tool Discovery**: The server responds to `listTools` requests with the `draft_release_notes` tool definition
2. **Tool Execution**: When called, it:
   - Validates input parameters using Zod
   - Runs `git log` with the specified range
   - Parses commit subjects
   - Groups commits by conventional commit prefixes (`feat`, `fix`)
   - Formats output as markdown

## Project Structure

```
release-notes-mcp/
├── src/
│   └── index.ts          # Main server implementation
├── dist/                 # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
└── README.md
```

## Key Concepts

- **Stdio Transport**: The server communicates over stdin/stdout, so logging goes to stderr
- **Input Validation**: Uses Zod schemas to validate and parse tool arguments
- **Conventional Commits**: Groups commits by `feat` and `fix` prefixes (customizable)

## Customization

To modify the commit grouping logic, edit the filtering logic in `src/index.ts`:

```typescript
const features = lines.filter((l) => /^feat(\(|:)/i.test(l));
const fixes = lines.filter((l) => /^fix(\(|:)/i.test(l));
```

You can add more categories or change the regex patterns to match your commit message conventions.

## References

- [MCP Documentation](https://modelcontextprotocol.io)
- [GitHub MCP Server](https://github.com/github/github-mcp-server)
- [MCP SDK](https://github.com/modelcontextprotocol/typescript-sdk)

## License

MIT


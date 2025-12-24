# Quick Setup Guide

## Step 1: Install Dependencies

```bash
cd /Users/sanjay/personalProjects/release-notes-mcp
npm install
```

This will install:
- `@modelcontextprotocol/sdk` - The MCP SDK for building servers
- `zod` - Runtime type validation
- `typescript` - TypeScript compiler
- `@types/node` - Node.js type definitions

## Step 2: Build the Project

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory.

## Step 3: Test with MCP Inspector

Before connecting to Cursor, test the server:

```bash
npx @modelcontextprotocol/inspector -- node dist/index.js
```

In the inspector:
1. Check that `draft_release_notes` appears in the tools list
2. Try calling it with:
   - `repoPath`: `/Users/sanjay/personalProjects/release-notes-mcp`
   - `range`: `HEAD~10..HEAD`
   - `maxCommits`: `50`

## Step 4: Connect to Cursor

Add to `.cursor/mcp.json` (in your project root) or `~/.cursor/mcp.json` (global):

```json
{
  "mcpServers": {
    "release-notes": {
      "command": "node",
      "args": ["/Users/sanjay/personalProjects/release-notes-mcp/dist/index.js"]
    }
  }
}
```

**Important**: Use the absolute path to `dist/index.js`.

## Step 5: Verify in Cursor

1. Restart Cursor completely
2. Go to Settings → Tools & MCP
3. Look for "release-notes" in Installed MCP Servers
4. It should show 1 tool available

## Step 6: Test in Agent Mode

Try asking:
```
"Use the release notes MCP tool to draft release notes for /Users/sanjay/personalProjects/release-notes-mcp from HEAD~5..HEAD"
```

## Troubleshooting

### Server doesn't appear in Cursor
- Verify the JSON syntax is valid
- Check the file path is correct (use absolute path)
- Restart Cursor completely (not just reload window)

### Tool execution fails
- Ensure the repository path exists and is a valid git repo
- Check that git is installed and accessible
- Verify the revision range is valid (e.g., `HEAD~10..HEAD`)

### Build errors
- Make sure Node.js v18+ is installed: `node --version`
- Try deleting `node_modules` and `dist`, then `npm install` again


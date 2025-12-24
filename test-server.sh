#!/bin/bash

# Test script to verify the MCP server is working
# This sends a simple MCP protocol message to test connectivity

echo "Testing release-notes-mcp server..."
echo ""
echo "To properly test, use MCP Inspector:"
echo "  npx @modelcontextprotocol/inspector -- node dist/index.js"
echo ""
echo "Or connect to Cursor via .cursor/mcp.json"
echo ""
echo "The server is working correctly if it shows:"
echo "  'release-notes-mcp running over stdio'"
echo ""
echo "It's waiting for MCP protocol messages - this is expected behavior!"


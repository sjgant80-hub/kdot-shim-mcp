#!/usr/bin/env node
// kdot-shim-mcp · MCP stdio server wrapping kdot-shim-sdk · MIT · AI-Native Solutions
import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema } from '@modelcontextprotocol/sdk/types.js';

const server = new Server({ name: 'kdot-shim-mcp', version: '1.0.0' }, { capabilities: { tools: {} } });

const TOOLS = [
  {
    name: 'kdot-shim_render_measure',
    description: 'renderMeasure · from kdot-shim-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { renderMeasure } = await import('@ai-native-solutions/kdot-shim-sdk');
      return typeof renderMeasure === 'function' ? await renderMeasure(args) : { error: 'renderMeasure not callable' };
    }
  },
  {
    name: 'kdot-shim_encode',
    description: 'encode · from kdot-shim-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { encode } = await import('@ai-native-solutions/kdot-shim-sdk');
      return typeof encode === 'function' ? await encode(args) : { error: 'encode not callable' };
    }
  },
  {
    name: 'kdot-shim_add_row',
    description: 'addRow · from kdot-shim-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { addRow } = await import('@ai-native-solutions/kdot-shim-sdk');
      return typeof addRow === 'function' ? await addRow(args) : { error: 'addRow not callable' };
    }
  },
  {
    name: 'kdot-shim_$',
    description: '$ · from kdot-shim-sdk',
    inputSchema: { type: 'object', properties: {} },
    handler: async (args) => {
      const { $ } = await import('@ai-native-solutions/kdot-shim-sdk');
      return typeof $ === 'function' ? await $(args) : { error: '$ not callable' };
    }
  }
];

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: TOOLS.map(({ handler, ...rest }) => rest)
}));

server.setRequestHandler(CallToolRequestSchema, async (req) => {
  const t = TOOLS.find(x => x.name === req.params.name);
  if (!t) throw new Error('unknown tool: ' + req.params.name);
  const result = await t.handler(req.params.arguments || {});
  return { content: [{ type: 'text', text: JSON.stringify(result) }] };
});

await server.connect(new StdioServerTransport());
console.error('kdot-shim-mcp v1.0.0 · stdio ready');

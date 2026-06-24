#!/usr/bin/env node

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const API_BASE = process.env.MEMORY_API_URL || "http://localhost:5055/api";

async function apiCall(path, method = "GET", body = null) {
  const url = `${API_BASE}${path}`;
  const opts = {
    method,
    headers: { "Content-Type": "application/json" },
  };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(url, opts);
  const data = await res.json();
  if (!res.ok) throw new Error(data.detail || JSON.stringify(data));
  return data;
}

const tools = [
  {
    name: "memory_search",
    description:
      "Search agent memory across all stored knowledge: wiki pages, ChatGPT transcripts, decisions, business docs, session logs, and manually written memories. Returns ranked results with source attribution.",
    inputSchema: {
      type: "object",
      properties: {
        query: { type: "string", description: "Search query text" },
        namespace: {
          type: "string",
          description: "Filter by namespace (e.g. /business/decisions)",
        },
        knowledge_type: {
          type: "string",
          enum: ["fact", "decision", "preference", "error", "plan", "procedure", "context"],
          description: "Filter by knowledge type (memory chunks only)",
        },
        lifecycle: {
          type: "string",
          enum: ["active", "validated", "stale", "archived"],
          description: "Filter by lifecycle state (memory chunks only)",
        },
        limit: { type: "number", description: "Max results (default 10)", default: 10 },
      },
      required: ["query"],
    },
  },
  {
    name: "memory_write",
    description:
      "Write a new memory chunk. Stores agent knowledge persistently with namespace, type, and confidence.",
    inputSchema: {
      type: "object",
      properties: {
        text: { type: "string", description: "Memory content to store" },
        namespace: {
          type: "string",
          description: "Namespace path (e.g. /business/nomadixgear/decisions)",
          default: "/general",
        },
        knowledge_type: {
          type: "string",
          enum: ["fact", "decision", "preference", "error", "plan", "procedure", "context"],
          description: "Type of knowledge",
          default: "fact",
        },
        source: {
          type: "string",
          description: "Source of the memory (agent, human, wiki, session, auto)",
          default: "agent",
        },
        confidence: { type: "number", description: "Confidence score 0-1", default: 1.0 },
        path: { type: "string", description: "Optional file path reference" },
        half_life_days: {
          type: "number",
          description: "Days until decay halves score (default 30)",
          default: 30,
        },
      },
      required: ["text"],
    },
  },
  {
    name: "memory_get",
    description: "Retrieve a specific memory chunk by ID.",
    inputSchema: {
      type: "object",
      properties: {
        chunk_id: { type: "string", description: "Memory chunk ID (e.g. memory_chunk:xxx)" },
      },
      required: ["chunk_id"],
    },
  },
  {
    name: "memory_update",
    description: "Update an existing memory chunk's fields.",
    inputSchema: {
      type: "object",
      properties: {
        chunk_id: { type: "string", description: "Memory chunk ID" },
        text: { type: "string", description: "Updated text" },
        lifecycle: {
          type: "string",
          enum: ["active", "validated", "stale", "archived"],
        },
        confidence: { type: "number" },
        half_life_days: { type: "number" },
      },
      required: ["chunk_id"],
    },
  },
  {
    name: "memory_delete",
    description: "Delete a memory chunk and all associated decay/edge records.",
    inputSchema: {
      type: "object",
      properties: {
        chunk_id: { type: "string", description: "Memory chunk ID to delete" },
      },
      required: ["chunk_id"],
    },
  },
  {
    name: "memory_dream",
    description:
      "Run the dream cycle: decay scoring, lifecycle transitions, and graph edge building. Call periodically (e.g. daily) to keep memory healthy.",
    inputSchema: { type: "object", properties: {} },
  },
  {
    name: "memory_graph_neighbors",
    description: "Get neighboring memory chunks connected by graph edges.",
    inputSchema: {
      type: "object",
      properties: {
        chunk_id: { type: "string", description: "Memory chunk ID" },
        limit: { type: "number", description: "Max neighbors (default 20)", default: 20 },
      },
      required: ["chunk_id"],
    },
  },
  {
    name: "memory_goals",
    description: "List, create, or update tracked goals.",
    inputSchema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          enum: ["list", "create", "update"],
          description: "Action to perform",
        },
        title: { type: "string", description: "Goal title (for create/update)" },
        namespace: { type: "string", description: "Namespace (default /general)" },
        goal_id: { type: "string", description: "Goal ID (for update)" },
        status: {
          type: "string",
          enum: ["active", "complete", "abandoned"],
          description: "New status (for update)",
        },
      },
      required: ["action"],
    },
  },
  {
    name: "memory_failures",
    description: "Query known failure patterns to avoid repeating mistakes.",
    inputSchema: {
      type: "object",
      properties: {
        action: {
          type: "string",
          enum: ["list", "create"],
          description: "List existing failures or create a new one",
        },
        pattern_text: { type: "string", description: "Failure pattern description (for create)" },
        namespace: { type: "string", description: "Namespace filter or for new failure" },
      },
      required: ["action"],
    },
  },
  {
    name: "memory_stats",
    description: "Get memory system statistics: chunk counts by lifecycle/namespace, goal counts, and source counts from imported wiki.",
    inputSchema: { type: "object", properties: {} },
  },
];

function formatSearchResults(wikiResults, memoryResults, query) {
  const parts = [];

  if (wikiResults.length > 0) {
    parts.push(`=== Wiki/Knowledge Base (${wikiResults.length} results) ===`);
    for (const r of wikiResults) {
      const score = r.similarity ? ` [vec=${r.similarity.toFixed(3)}]` : r.relevance ? ` [text=${r.relevance.toFixed(1)}]` : "";
      const matches = r.matches ? r.matches.slice(0, 1).map(m => m.substring(0, 200)).join(" | ") : "";
      parts.push(`${score} ${r.title || r.id}${matches ? "\n  >> " + matches : ""}`);
    }
  }

  if (memoryResults.length > 0) {
    parts.push(`\n=== Agent Memories (${memoryResults.length} results) ===`);
    for (const r of memoryResults) {
      const score = r.score ? ` [${r.score.toFixed(3)}]` : "";
      parts.push(`${score} ${r.namespace} | ${r.knowledge_type} | ${r.text}`);
    }
  }

  if (parts.length === 0) {
    return `No results found for: "${query}"`;
  }

  return parts.join("\n");
}

async function handleToolCall(name, args) {
  switch (name) {
    case "memory_search": {
      const limit = args.limit || 10;

      const [wikiVec, wikiText, memoryResults] = await Promise.allSettled([
        apiCall("/search", "POST", { query: args.query, type: "vector", limit }).then(d => d.results || []),
        apiCall("/search", "POST", { query: args.query, type: "text", limit }).then(d => d.results || []),
        apiCall("/memory/search", "POST", {
          query: args.query,
          namespace: args.namespace,
          knowledge_type: args.knowledge_type,
          lifecycle: args.lifecycle,
          limit: Math.ceil(limit / 2),
        }).then(d => d.results || []).catch(() => []),
      ]);

      const vec = wikiVec.status === "fulfilled" ? wikiVec.value : [];
      const txt = wikiText.status === "fulfilled" ? wikiText.value : [];
      const memory = memoryResults.status === "fulfilled" ? memoryResults.value : [];

      const seen = new Set();
      const merged = [];
      for (const r of [...vec, ...txt]) {
        if (!seen.has(r.id)) {
          seen.add(r.id);
          merged.push(r);
        }
      }

      return {
        content: [{ type: "text", text: formatSearchResults(merged, memory, args.query) }],
      };
    }
    case "memory_write": {
      const body = {
        text: args.text,
        namespace: args.namespace || "/general",
        knowledge_type: args.knowledge_type || "fact",
        source: args.source || "agent",
        confidence: args.confidence ?? 1.0,
        path: args.path,
        half_life_days: args.half_life_days ?? 30,
      };
      const data = await apiCall("/memory/write", "POST", body);
      return {
        content: [{ type: "text", text: `Written: ${data.id} (${data.namespace}/${data.knowledge_type})` }],
      };
    }
    case "memory_get": {
      const data = await apiCall(`/memory/${encodeURIComponent(args.chunk_id)}`);
      return {
        content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
      };
    }
    case "memory_update": {
      const body = {};
      if (args.text) body.text = args.text;
      if (args.lifecycle) body.lifecycle = args.lifecycle;
      if (args.confidence !== undefined) body.confidence = args.confidence;
      if (args.half_life_days !== undefined) body.half_life_days = args.half_life_days;
      const data = await apiCall(`/memory/${encodeURIComponent(args.chunk_id)}`, "PUT", body);
      return {
        content: [{ type: "text", text: `Updated: ${data.id}` }],
      };
    }
    case "memory_delete": {
      const data = await apiCall(`/memory/${encodeURIComponent(args.chunk_id)}`, "DELETE");
      return {
        content: [{ type: "text", text: `Deleted: ${data.id}` }],
      };
    }
    case "memory_dream": {
      const data = await apiCall("/memory/dream", "POST");
      return {
        content: [{
          type: "text",
          text: `Dream cycle complete: decayed=${data.decayed}, transitions=${data.transitions}, edges=${data.edges_created}`,
        }],
      };
    }
    case "memory_graph_neighbors": {
      const data = await apiCall(
        `/memory/${encodeURIComponent(args.chunk_id)}/neighbors?limit=${args.limit || 20}`
      );
      return {
        content: [{
          type: "text",
          text: `${data.count} neighbors for ${args.chunk_id}:\n${JSON.stringify(data.neighbors, null, 2)}`,
        }],
      };
    }
    case "memory_goals": {
      if (args.action === "list") {
        const ns = args.namespace ? `?namespace=${encodeURIComponent(args.namespace)}` : "";
        const data = await apiCall(`/memory/goals${ns}`);
        const lines = data.goals.map((g) => `[${g.status}] ${g.id} | ${g.title}`);
        return {
          content: [{ type: "text", text: `${data.goals.length} goals:\n${lines.join("\n")}` }],
        };
      }
      if (args.action === "create") {
        const data = await apiCall("/memory/goals", "POST", {
          title: args.title,
          namespace: args.namespace || "/general",
        });
        return {
          content: [{ type: "text", text: `Goal created: ${data.id} - ${data.title}` }],
        };
      }
      if (args.action === "update") {
        const body = { status: args.status };
        if (args.title) body.title = args.title;
        const data = await apiCall(`/memory/goals/${encodeURIComponent(args.goal_id)}`, "PUT", body);
        return {
          content: [{ type: "text", text: `Goal updated: ${data.id} - ${data.status}` }],
        };
      }
      break;
    }
    case "memory_failures": {
      if (args.action === "list") {
        const data = await apiCall("/memory/failures");
        const lines = data.failures.map((f) => `[${f.count}x] ${f.namespace} | ${f.pattern_text}`);
        return {
          content: [{ type: "text", text: `${data.failures.length} failure patterns:\n${lines.join("\n")}` }],
        };
      }
      if (args.action === "create") {
        const data = await apiCall("/memory/failures", "POST", {
          pattern_text: args.pattern_text,
          namespace: args.namespace || "/general",
        });
        return {
          content: [{ type: "text", text: `Failure recorded: ${data.id}` }],
        };
      }
      break;
    }
    case "memory_stats": {
      const [memStats, notebooks] = await Promise.allSettled([
        apiCall("/memory/stats"),
        apiCall("/notebooks"),
      ]);
      const ms = memStats.status === "fulfilled" ? memStats.value : {};
      const nbs = notebooks.status === "fulfilled" ? notebooks.value : [];
      const totalSources = nbs.reduce((sum, nb) => sum + (nb.source_count || 0), 0);
      return {
        content: [{
          type: "text",
          text: JSON.stringify({
            memory_chunks: ms,
            imported_sources: {
              notebooks: nbs.length,
              total_sources: totalSources,
            },
          }, null, 2),
        }],
      };
    }
    default:
      throw new Error(`Unknown tool: ${name}`);
  }
}

async function main() {
  const server = new Server(
    { name: "agent-memory", version: "2.0.0" },
    { capabilities: { tools: {} } }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    try {
      return await handleToolCall(name, args || {});
    } catch (err) {
      return {
        content: [{ type: "text", text: `Error: ${err.message}` }],
        isError: true,
      };
    }
  });

  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch((err) => {
  console.error("Fatal:", err);
  process.exit(1);
});

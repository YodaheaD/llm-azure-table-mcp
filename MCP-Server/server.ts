// mcp-server/server.ts
import express from "express";
import { TableClient } from "@azure/data-tables";
import "dotenv/config";

const app = express();
app.use(express.json());

const PORT = 3333;

// --------------------------
// Helper to get TableClient
// --------------------------
function getTableClient(tableName: string) {
  const connectionString = process.env.AZURE_STORAGE_CONNECTION_STRING;
  if (!connectionString)
    throw new Error("AZURE_STORAGE_CONNECTION_STRING not set");
  return TableClient.fromConnectionString(connectionString, tableName);
}

// --------------------------
// MCP Tools
// --------------------------
const tools = {
  countTableEntities: async ({ tableName, filter }: { tableName: string; filter?: string }) => {
    const tableClient = getTableClient(tableName);

    const queryOptions: any = {};
    if (filter) queryOptions.filter = filter;

    let count = 0;
    console.log("Query options:", queryOptions);

    // ✅ Pass queryOptions directly, do NOT wrap in {}
    for await (const _ of tableClient.listEntities({queryOptions})) {
      count++;
    }

    return {
      content: [
        {
          type: "text",
          text: `The Azure Table "${tableName}" contains ${count} entities matching filter: "${
            filter ?? "none"
          }".`,
        },
      ],
    };
  },

  queryTableEntities: async ({
    tableName,
    filter,
    top,
    select,
  }: {
    tableName: string;
    filter?: string;
    top?: number;
    select?: string;
  }) => {
    const tableClient = getTableClient(tableName);

    const queryOptions: any = {};
    if (filter) queryOptions.filter = filter;
    if (select) queryOptions.select = select.split(",").map((s) => s.trim());

    const results: any[] = [];
    let count = 0;
    const maxResults = top ?? 100;

    // ✅ Pass queryOptions directly
    for await (const entity of tableClient.listEntities({queryOptions})) {
      if (count >= maxResults) break;
      results.push(entity);
      count++;
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              table: tableName,
              filter: filter ?? "none",
              top: maxResults,
              select: select ?? "all",
              resultCount: count,
              entities: results,
              timestamp: new Date().toISOString(),
            },
            null,
            2
          ),
        },
      ],
    };
  },
};

// --------------------------
// HTTP Endpoint
// --------------------------
app.post("/mcp", async (req, res) => {
  // Accept either 'arguments' or 'args'
  const { tool } = req.body;
  let args = req.body.arguments ?? req.body.args ?? {};

  if (!tool || !(tool in tools)) {
    return res.status(400).json({ error: `Tool "${tool}" not found.` });
  }

  // Ensure filter is string or undefined
  if (args.filter == null) args.filter = undefined;

  try {
    console.log("MCP Tool Call:", tool, args); // debug
    const result = await tools[tool as keyof typeof tools](args);
    res.json(result);
  } catch (err) {
    console.error("ERROR OCCURRED", err);
    res
      .status(500)
      .json({ error: err instanceof Error ? err.message : "Unknown error" });
  }
});

// --------------------------
// Start Server
// --------------------------
app.listen(PORT, () => {
  console.log(`✅ 2 MCP Server running on http://localhost:${PORT}/mcp`);
});

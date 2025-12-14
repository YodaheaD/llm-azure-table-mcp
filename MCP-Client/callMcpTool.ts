import fetch from "node-fetch";

const MCP_URL = "http://localhost:3333/mcp";

export async function callMcpTool(tool: string, args: Record<string, any>) {
  const res = await fetch(MCP_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tool, arguments: args }),
  });

  if (!res.ok) throw new Error(`MCP server error: ${res.statusText}`);

  return res.json();
}

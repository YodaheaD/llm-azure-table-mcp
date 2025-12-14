// mcp-client/askLocalLLM.ts
import fetch from "node-fetch";

const LLM_ENDPOINT = "http://127.0.0.1:1234/v1/chat/completions";
const LLM_MODEL = "llama-3.2-1b-instruct";

// System prompt that fixes the tableName to 'mainData' and enforces JSON output
const SYSTEM_PROMPT = `
You are an MCP reasoning assistant for Azure Table Storage. 
Every response MUST be valid JSON with exactly two fields:

{
  "tool": "<tool_name>",
  "args": { "<arg_name>": "<arg_value>", ... }
}

Rules:
- Do NOT provide any natural language explanations, comments, or text outside JSON.
- The only table is "mainData".
- The only columns you may filter by are valid table columns (e.g., "city").
- The "filter" field must always be an OData expression string.
  For example: city eq 'Atlanta' or city eq 'Lyon'
- Never return the filter as a JSON object.

Available tools: 
- countTableEntities: counts entities in a table with optional filter
- queryTableEntities: returns entities from a table with optional filter, select, and top

Always infer the correct tool and arguments based on the user request. Provide examples if needed:
User: Count entities with city Lyon
LM Output: { "tool": "countTableEntities", "args": { "tableName": "mainData", "filter": "city eq 'Lyon'" } }
User: Count entities with city Atlanta
LM Output: { "tool": "countTableEntities", "args": { "tableName": "mainData", "filter": "city eq 'Atlanta'" } }
`;

export async function askLocalLLM(prompt: string): Promise<any> {
  const res = await fetch(LLM_ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: LLM_MODEL,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        { role: "user", content: prompt },
      ],
      max_tokens: 500,
    }),
  });

  if (!res.ok) throw new Error(`LLM error: ${res.statusText}`);

  const json: any = await res.json();
  const content = json?.choices?.[0]?.message?.content;
  if (!content) throw new Error("No response from LLM");

  // Parse JSON safely
  let lmOutput;
  try {
    lmOutput = JSON.parse(content);
  } catch (err) {
    throw new Error(`Invalid JSON from LLM: ${content}`);
  }

  // Ensure filter is defined for MCP Server
  if (lmOutput.args?.filter == null) {
    lmOutput.args.filter = undefined;
  }

  return lmOutput;
}

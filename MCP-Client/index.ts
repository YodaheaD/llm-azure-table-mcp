// mcp-client/index.ts
import { askLocalLLM } from "./askLocalLLM";
import { callMcpTool } from "./callMcpTool";

async function main() {
  const prompt = process.argv[2];
  if (!prompt) {
    console.error("❌ Please provide a prompt as a command line argument.");
    process.exit(1);
  }

  try {
    // 1️⃣ Ask the LLM which tool to use and the arguments
    const lmOutput = await askLocalLLM(prompt);

    const tool = lmOutput.tool;
    const args = lmOutput.args;

    if (!tool || !args) {
      throw new Error("LLM output missing tool or args");
    }

    // 2️⃣ Call MCP Server with the tool and args
    const response = await callMcpTool(tool, args);
    console.log("===== MCP Response =====");
    console.log(JSON.stringify(response, null, 2));
  } catch (err) {
    console.error("❌ MCP call failed:", err);
  }
}

main();

// Ex: npx tsx index.ts "Give me the count of entities with city as Sevilla"
// Ex: npx tsx index.ts "Give me the count of entities with country as Germany"

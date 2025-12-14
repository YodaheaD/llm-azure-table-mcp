# MCP Client - LLM to Azure Table Storage Bridge

A Model Context Protocol (MCP) client that bridges LM Studio-hosted LLMs with Azure Table Storage through an MCP server. This client enables natural language queries to be translated into Azure Table Storage operations.

## Overview

The MCP Client acts as an intelligent intermediary that:
1. **Receives natural language prompts** from command line
2. **Queries LM Studio's LLM** to determine the appropriate tool and parameters
3. **Calls the MCP Server** with the structured request
4. **Returns formatted results** from Azure Table Storage

## Architecture

```
User Input → MCP Client → LM Studio (LLM) → MCP Client → MCP Server → Azure Table Storage
                ↑                                      ↓
                └─────────── Structured Response ──────┘
```

### Components

- **LM Studio**: Hosts the LLM (Llama 3.2 1B Instruct) with HTTP API endpoint
- **MCP Client**: This application - translates between natural language and structured MCP calls
- **MCP Server**: Provides Azure Table Storage tools via HTTP API
- **Azure Table Storage**: Your data source

## Features

- **Natural Language Interface**: Ask questions in plain English
- **Intelligent Tool Selection**: LLM automatically chooses the right Azure Table Storage operation
- **Structured Output**: Clean, formatted responses from table queries
- **Error Handling**: Comprehensive error management across the entire pipeline

### Supported Operations

Through the MCP Server, you can:
- **Count entities** with optional filtering
- **Query entities** with filtering, field selection, and pagination
- **Filter by any column** using natural language (e.g., "city Lyon", "country Germany")

## Prerequisites

### Required Software
- **Node.js** (v14 or higher)
- **LM Studio** with Llama 3.2 1B Instruct model (or compatible)
- **Running MCP Server** (see MCP-Server directory)

### Required Services
- **LM Studio HTTP Server** running on `http://127.0.0.1:1234`
- **MCP Server** running on `http://localhost:3333`
- **Azure Table Storage** with data (configured in MCP Server)

## Installation

### 1. Install Dependencies

```bash
npm install node-fetch
npm install -D @types/node typescript tsx
```

### 2. Set Up LM Studio

1. Download and install [LM Studio](https://lmstudio.ai/)
2. Download the **Llama 3.2 1B Instruct** model
3. Start the HTTP server on port 1234:
   - Open LM Studio
   - Go to "Local Server" tab
   - Load the Llama 3.2 1B Instruct model
   - Start server on `http://127.0.0.1:1234`

### 3. Start MCP Server

Ensure the MCP Server is running (see MCP-Server README):
```bash
cd ../MCP-Server
npm run dev
```

## Usage

### Basic Command Structure

```bash
npx tsx index.ts "<your natural language prompt>"
```

### Example Queries

#### Count Operations
```bash
# Count all entities in a specific city
npx tsx index.ts "Give me the count of entities with city as Lyon"

# Count entities by country
npx tsx index.ts "Give me the count of entities with country as Germany"

# Count entities in Sevilla
npx tsx index.ts "Give me the count of entities with city as Sevilla"
```

#### Query Operations
```bash
# Get entities from a specific location
npx tsx index.ts "Show me all entities from Atlanta"

# Query recent entries
npx tsx index.ts "Get the latest 10 entries from the table"

# Find entities with specific criteria
npx tsx index.ts "Show me users from France with their details"
```

### Sample Output

```bash
$ npx tsx index.ts "Give me the count of entities with city as Lyon"

===== MCP Response =====
{
  "content": [
    {
      "type": "text",
      "text": "The Azure Table \"mainData\" contains 15 entities matching filter: \"city eq 'Lyon'\"."
    }
  ]
}
```

## How It Works

### 1. Natural Language Processing

When you provide a prompt, the client sends it to the LLM with a system prompt that:
- Enforces JSON-only responses
- Maps requests to available MCP tools
- Ensures proper OData filter formatting
- Uses the fixed table name "mainData"

### 2. LLM Tool Selection

The LLM analyzes your request and returns structured JSON:

```json
{
  "tool": "countTableEntities",
  "args": {
    "tableName": "mainData",
    "filter": "city eq 'Lyon'"
  }
}
```

### 3. MCP Server Communication

The client forwards this structured request to the MCP server, which:
- Validates the request
- Executes the Azure Table Storage operation
- Returns formatted results

## Configuration

### LLM Settings

Default configuration in `askLocalLLM.ts`:
- **Endpoint**: `http://127.0.0.1:1234/v1/chat/completions`
- **Model**: `llama-3.2-1b-instruct`
- **Max Tokens**: 500

### MCP Server Settings

Default configuration in `callMcpTool.ts`:
- **Endpoint**: `http://localhost:3333/mcp`

### System Prompt

The LLM is configured with a specialized system prompt that:
- Enforces JSON-only output format
- Maps natural language to MCP tools
- Handles OData filter syntax
- Uses the "mainData" table exclusively

## File Structure

```
MCP-Client/
├── askLocalLLM.ts     # LM Studio communication module
├── callMcpTool.ts     # MCP server communication module
├── index.ts           # Main application entry point
├── package.json       # Dependencies and scripts
└── README.md          # This documentation
```

## API Reference

### askLocalLLM(prompt: string)

Sends a natural language prompt to LM Studio and returns structured tool information.

**Parameters:**
- `prompt`: Natural language query string

**Returns:**
```typescript
{
  tool: string;           // MCP tool name
  args: {                // Tool arguments
    tableName: string;
    filter?: string;
    top?: number;
    select?: string;
  };
}
```

### callMcpTool(tool: string, args: Record<string, any>)

Calls the MCP server with structured tool request.

**Parameters:**
- `tool`: Tool name (e.g., "countTableEntities", "queryTableEntities")
- `args`: Tool-specific arguments

**Returns:**
- MCP server response with Azure Table Storage results

## Troubleshooting

### Common Issues

1. **LM Studio Not Running**
   ```
   Error: LLM error: connect ECONNREFUSED 127.0.0.1:1234
   ```
   - Start LM Studio and enable the HTTP server
   - Ensure the server is running on port 1234

2. **MCP Server Not Running**
   ```
   Error: MCP server error: connect ECONNREFUSED localhost:3333
   ```
   - Start the MCP server: `cd ../MCP-Server && npm run dev`

3. **Invalid JSON from LLM**
   ```
   Error: Invalid JSON from LLM: [response content]
   ```
   - The LLM might need retraining on the system prompt
   - Try rephrasing your query more clearly

4. **No Response from LLM**
   ```
   Error: No response from LLM
   ```
   - Check LM Studio model is loaded and responding
   - Verify the model name matches configuration

### Debugging Tips

1. **Check LM Studio Response**: Look at the raw LLM output before JSON parsing
2. **Verify MCP Server**: Test the MCP server directly with curl
3. **Review System Prompt**: Ensure the LLM understands the expected format
4. **Test Simple Queries**: Start with basic count operations

## Development

### Adding New Query Types

To support new types of natural language queries:

1. **Update System Prompt** in `askLocalLLM.ts`
2. **Add Examples** for the new query pattern
3. **Test LLM Response** with various phrasings

### Modifying Endpoints

To change service endpoints:

1. **LM Studio**: Update `LLM_ENDPOINT` in `askLocalLLM.ts`
2. **MCP Server**: Update `MCP_URL` in `callMcpTool.ts`

### Error Handling

The client includes error handling for:
- Network connectivity issues
- Invalid JSON responses
- Missing LLM responses
- MCP server errors

## Examples in Different Languages

The natural language interface supports various ways to phrase the same request:

### Counting Examples
- "Count entities in Lyon"
- "How many records have city Lyon?"
- "Give me the count for Lyon city"
- "Number of entities with city as Lyon"

### Query Examples  
- "Show me data from Germany"
- "Get all entries for country Germany"
- "List entities where country is Germany"
- "Find records with Germany as country"

## License

MIT License - Feel free to use this client in your projects.


*This MCP Client enables seamless natural language querying of Azure Table Storage through LM Studio's LLM capabilities.*
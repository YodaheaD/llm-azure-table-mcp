# Local LLM to Azure Table Storage - MCP Project

A complete Model Context Protocol (MCP) solution that enables natural language queries against Azure Table Storage using locally-hosted LLMs through LM Studio.

## Overview

This project demonstrates how to bridge natural language processing with structured data operations using the Model Context Protocol. The system translates plain English queries into Azure Table Storage operations through an intelligent three-tier architecture.

## Architecture

```
User Input → MCP Client → LM Studio (LLM) → MCP Client → MCP Server → Azure Table Storage
                ↑                                      ↓
                └─────────── Structured Response ──────┘
```

### System Components

1. **MCP-Client**: Natural language interface that communicates with LM Studio
2. **LM Studio**: Hosts the Llama 3.2 1B Instruct model with HTTP API
3. **MCP-Server**: Provides Azure Table Storage tools via HTTP endpoint
4. **Azure Table Storage**: Your data source

## Key Features

### Natural Language Interface
- Ask questions in plain English about your data
- Automatic translation from natural language to structured queries
- Support for various phrasings of the same request

### Intelligent Processing
- LLM-powered tool selection and parameter extraction
- Automatic OData filter generation for Azure Table Storage
- JSON-structured communication between components

### Azure Table Storage Operations
- **Count Operations**: Get entity counts with optional filtering
- **Query Operations**: Retrieve entities with filtering, field selection, and pagination
- **OData Support**: Full support for Azure Table Storage OData query syntax

## Project Structure

```
Local_LM/
├── README.md                    # This overview document
├── MCP-Client/                  # Natural language interface
│   ├── askLocalLLM.ts          # LM Studio communication
│   ├── callMcpTool.ts          # MCP Server communication  
│   ├── index.ts                # Main application entry
│   ├── package.json            # Client dependencies
│   └── README.md               # Client documentation
└── MCP-Server/                 # Azure Table Storage interface
    ├── server.ts               # MCP server implementation
    ├── package.json            # Server dependencies
    └── README.md               # Server documentation
```

## Quick Start

### Prerequisites
- Node.js (v14+)
- LM Studio with Llama 3.2 1B Instruct model
- Azure Storage Account with Table Storage
- Azure Storage connection string

### 1. Set Up MCP Server
```bash
cd MCP-Server
npm install
# Create .env with AZURE_STORAGE_CONNECTION_STRING
npm run dev  # Starts on http://localhost:3333
```

### 2. Set Up MCP Client
```bash
cd MCP-Client
npm install
# Ensure LM Studio is running on http://127.0.0.1:1234
```

### 3. Start LM Studio
- Load Llama 3.2 1B Instruct model
- Start HTTP server on port 1234

### 4. Run Queries
```bash
npx tsx index.ts "Give me the count of entities with city as Lyon"
```

## Usage Examples

### Natural Language Queries

**Count Operations:**
```bash
# Various ways to count entities
npx tsx index.ts "Count entities in Lyon"
npx tsx index.ts "How many records have city Lyon?"
npx tsx index.ts "Give me the count of entities with country as Germany"
```

**Query Operations:**
```bash
# Different ways to retrieve data
npx tsx index.ts "Show me all entities from Atlanta"
npx tsx index.ts "Get entries for country Germany"
npx tsx index.ts "Find records with Germany as country"
```

### Sample Output
```json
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
The MCP Client receives your plain English query and sends it to the LLM with a specialized system prompt that:
- Enforces JSON-only responses
- Maps natural language to available MCP tools
- Generates proper OData filter syntax
- Uses the configured table name

### 2. LLM Tool Selection
The LLM analyzes the request and returns structured JSON:
```json
{
  "tool": "countTableEntities",
  "args": {
    "tableName": "mainData", 
    "filter": "city eq 'Lyon'"
  }
}
```

### 3. MCP Server Execution
The MCP Server receives the structured request and:
- Validates parameters
- Executes Azure Table Storage operations
- Returns formatted results in MCP-compatible format

### 4. Response Formatting
Results are presented in a clean, readable format for the user.

## Configuration

### Default Endpoints
- **LM Studio**: `http://127.0.0.1:1234/v1/chat/completions`
- **MCP Server**: `http://localhost:3333/mcp`
- **Model**: `llama-3.2-1b-instruct`

### Supported Table Operations
- `countTableEntities`: Count entities with optional filtering
- `queryTableEntities`: Retrieve entities with filtering, selection, and pagination

### OData Filter Examples
```javascript
// Equality filters
"city eq 'Lyon'"
"country eq 'Germany'"

// Comparison operations  
"Timestamp gt datetime'2023-01-01T00:00:00Z'"
"Age ge 18"

// String operations
"substringof('test', Name)"
"startswith(Email, 'admin')"

// Logical operators
"city eq 'Lyon' and country eq 'France'"
"Status eq 'pending' or Status eq 'processing'"
```

## Development

### Adding New Query Types
1. Update the system prompt in `MCP-Client/askLocalLLM.ts`
2. Add new tool implementations in `MCP-Server/server.ts`
3. Test with various natural language phrasings

### Error Handling
The system includes comprehensive error handling for:
- Network connectivity issues
- Invalid JSON responses from LLM
- Azure Table Storage service errors
- Missing configuration parameters

### Troubleshooting
- **LM Studio Connection**: Ensure HTTP server is running on port 1234
- **MCP Server Connection**: Verify server is running on port 3333
- **Azure Connection**: Check connection string and table existence
- **JSON Parsing**: LLM responses must be valid JSON format

## Use Cases

### Data Analysis
- Quick entity counts and statistics
- Filtered data retrieval
- Exploratory data analysis through natural language

### Business Intelligence
- Ask questions about your data in plain English
- Generate reports through conversational queries
- Analyze trends and patterns

### Development and Testing
- Test Azure Table Storage queries
- Validate data integrity
- Prototype natural language interfaces

## Benefits

### Natural Language Interface
- No need to learn OData syntax
- Intuitive query formulation
- Multiple ways to phrase the same request

### Local Processing
- LLM runs locally through LM Studio
- No external API dependencies for language processing
- Privacy-focused approach

### Extensible Architecture
- Easy to add new Azure Table Storage operations
- Modular design for adding new data sources
- Clear separation of concerns

## License

MIT License - Feel free to use this project as a foundation for your own natural language data interfaces.

---

*This project demonstrates the power of combining local LLMs with cloud data services through the Model Context Protocol, enabling intuitive natural language querying of structured data.*
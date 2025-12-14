# Azure Table Storage MCP Server

A Model Context Protocol (MCP) server that provides Azure Table Storage tools for LLM interactions via LM Studio.

## Overview

This MCP server enables Large Language Models (LLMs) hosted through LM Studio to interact with Azure Table Storage. It provides two main tools for querying and counting table entities, allowing the LLM to retrieve and analyze data from your Azure tables.

## Architecture

```
LM Studio (LLM) ↔ MCP Client ↔ MCP Server ↔ Azure Table Storage
```

- **LM Studio**: Hosts the LLM with HTTP API
- **MCP Client**: Communicates between LLM and MCP Server
- **MCP Server**: This application - provides Azure Table Storage tools
- **Azure Table Storage**: Your data source

## Features

### Available Tools

1. **countTableEntities**
   - Counts entities in an Azure table
   - Supports optional OData filtering
   - Returns total count matching the filter criteria

2. **queryTableEntities**
   - Queries entities from an Azure table
   - Supports filtering, field selection, and result limiting
   - Returns detailed entity data in JSON format

## Prerequisites

- Node.js (v14 or higher)
- Azure Storage Account with Table Storage enabled
- Azure Storage connection string
- LM Studio with a hosted LLM model
- Compatible MCP Client

## Setup

### 1. Install Dependencies

```bash
npm install express @azure/data-tables dotenv
npm install -D @types/node typescript ts-node
```

### 2. Environment Configuration

Create a `.env` file in the project root:

```env
AZURE_STORAGE_CONNECTION_STRING=DefaultEndpointsProtocol=https;AccountName=youraccountname;AccountKey=youraccountkey;EndpointSuffix=core.windows.net
```

### 3. Start the Server

```bash
# Development
npm run dev

# Production
npm start
```

The server will start on `http://localhost:3333`

## API Documentation

### Endpoint

`POST /mcp`

### Tool: countTableEntities

Counts entities in a specified Azure table.

**Request:**
```json
{
  "tool": "countTableEntities",
  "arguments": {
    "tableName": "MyTable",
    "filter": "PartitionKey eq 'partition1'" // Optional OData filter
  }
}
```

**Response:**
```json
{
  "content": [
    {
      "type": "text",
      "text": "The Azure Table \"MyTable\" contains 25 entities matching filter: \"PartitionKey eq 'partition1'\"."
    }
  ]
}
```

### Tool: queryTableEntities

Queries and retrieves entities from a specified Azure table.

**Request:**
```json
{
  "tool": "queryTableEntities",
  "arguments": {
    "tableName": "MyTable",
    "filter": "Timestamp gt datetime'2023-01-01T00:00:00Z'", // Optional
    "top": 10, // Optional, defaults to 100
    "select": "PartitionKey,RowKey,Name" // Optional, comma-separated fields
  }
}
```

**Response:**
```json
{
  "content": [
    {
      "type": "text",
      "text": "{\n  \"table\": \"MyTable\",\n  \"filter\": \"Timestamp gt datetime'2023-01-01T00:00:00Z'\",\n  \"top\": 10,\n  \"select\": \"PartitionKey,RowKey,Name\",\n  \"resultCount\": 10,\n  \"entities\": [...],\n  \"timestamp\": \"2023-12-14T10:30:00.000Z\"\n}"
    }
  ]
}
```

## Usage Examples

### Example 1: Count All Entities
```bash
curl -X POST http://localhost:3333/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "countTableEntities",
    "arguments": {
      "tableName": "Users"
    }
  }'
```

### Example 2: Query Recent Entries
```bash
curl -X POST http://localhost:3333/mcp \
  -H "Content-Type: application/json" \
  -d '{
    "tool": "queryTableEntities",
    "arguments": {
      "tableName": "Logs",
      "filter": "Timestamp gt datetime'\''2023-12-01T00:00:00Z'\''",
      "top": 50,
      "select": "PartitionKey,RowKey,Message,Timestamp"
    }
  }'
```

## OData Filter Examples

Azure Table Storage supports OData filtering. Here are common patterns:

```javascript
// Equality
"PartitionKey eq 'user123'"

// Comparison
"Timestamp gt datetime'2023-01-01T00:00:00Z'"
"Age ge 18"

// String operations
"substringof('test', Name)"
"startswith(Email, 'admin')"

// Logical operators
"PartitionKey eq 'active' and Age gt 21"
"Status eq 'pending' or Status eq 'processing'"
```

## MCP Client Integration

This server is designed to work with MCP clients that can:
1. Connect to the HTTP endpoint at `http://localhost:3333/mcp`
2. Send tool requests in the expected JSON format
3. Handle the structured responses
4. Pass tool results back to the LLM

## Error Handling

The server includes comprehensive error handling:
- Missing connection string validation
- Invalid tool name detection
- Azure service error propagation
- Structured error responses

## Development

### File Structure
```
MCP-Server/
├── server.ts          # Main server implementation
├── package.json       # Dependencies and scripts
├── .env              # Environment variables
└── README.md         # This file
```

### Adding New Tools

To add new Azure Table Storage tools:

1. Add the tool function to the `tools` object in `server.ts`
2. Follow the existing pattern for parameter handling and error management
3. Return results in the MCP-compatible format

## Troubleshooting

### Common Issues

1. **Connection String Error**
   - Ensure `AZURE_STORAGE_CONNECTION_STRING` is set correctly
   - Verify Azure Storage Account access

2. **Table Not Found**
   - Check that the table name exists in your Azure Storage Account
   - Ensure proper permissions

3. **Filter Syntax Error**
   - Validate OData filter syntax
   - Check for proper datetime formatting

4. **Port Already in Use**
   - Change the PORT variable or stop conflicting services

## License

MIT License - Feel free to use this server in your projects.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

---

*This MCP server bridges the gap between LLMs and Azure Table Storage, enabling AI-powered data analysis and retrieval workflows.*
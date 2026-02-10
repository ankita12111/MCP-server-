import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// We define the type right here
type EmployeeLeave = {
  employeeId: string;
  name: string;
  [key: string]: unknown; 
};

const server = new McpServer({
  name: "leave-mcp",
  version: "1.0.0",
});

server.registerTool(
  "get_leave_summary",
  {
    description: "Returns employee leave summary from the local JSON file",
    inputSchema: {
      employeeId: z.string().optional().describe("Optional: The ID of the employee"),
    },
  },
  async ({ employeeId }) => {
    try {
      const filePath = path.join(__dirname, "leaveData.json");
      
      if (!fs.existsSync(filePath)) {
        return {
          content: [{ type: "text", text: `Error: File not found at ${filePath}` }],
          isError: true
        };
      }

      const rawData = fs.readFileSync(filePath, "utf-8");
      // Cast the parsed JSON to our type array
      const data = JSON.parse(rawData) as EmployeeLeave[];

      let result = data;

      if (employeeId) {
        result = data.filter((emp) => emp.employeeId === employeeId);
      }

      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(result, null, 2),
          },
        ],
      };
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : String(error);
      return {
        content: [{ type: "text", text: `Server Error: ${msg}` }],
        isError: true,
      };
    }
  }
);

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Leave MCP Server running");
}

main().catch((err) => {
  console.error("Fatal Error:", err);
  process.exit(1);
});
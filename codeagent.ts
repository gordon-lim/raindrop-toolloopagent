import * as ai from "ai";
import { tool, type ToolSet } from "ai";
import {
  createRaindropAISDK,
  eventMetadata,
  type AgentWithMetadata,
} from "@raindrop-ai/ai-sdk";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { randomUUID } from "node:crypto";

// ---------------------------------------------------------------------------
// Type export
// ---------------------------------------------------------------------------

export type CodeAgent = AgentWithMetadata<ai.ToolLoopAgent<unknown, ToolSet, any>>;

// ---------------------------------------------------------------------------
// Mocked tools
// ---------------------------------------------------------------------------

const weatherTool = tool({
  description: "Get the current weather for a given location.",
  inputSchema: z.object({
    location: z.string().describe("City or address to look up"),
  }),
  execute: async ({ location }) => ({
    location,
    temperature: 72,
    unit: "°F",
    condition: "Sunny",
    humidity: "45%",
  }),
});

const calculatorTool = tool({
  description: "Evaluate a simple math expression.",
  inputSchema: z.object({
    expression: z.string().describe('Math expression to evaluate, e.g. "2 + 2"'),
  }),
  execute: async ({ expression }) => ({
    expression,
    result: 42, // mocked — always 42
  }),
});

// ---------------------------------------------------------------------------
// Factory function
// ---------------------------------------------------------------------------

export function createCodeAgent(): CodeAgent {
  const raindrop = createRaindropAISDK({
    writeKey: process.env.RAINDROP_WRITE_KEY!,
  });

  const wrapped = raindrop.wrap(ai);

  return new wrapped.ToolLoopAgent({
    model: anthropic("claude-sonnet-4-5"),
    instructions: "You are a helpful assistant.",
    tools: {
      weather: weatherTool,
      calculator: calculatorTool,
    },
  }) as CodeAgent;
}

// ---------------------------------------------------------------------------
// CLI dispatch  —  yarn codeagent-generate "<prompt>"
//                  yarn codeagent-stream   "<prompt>"
// ---------------------------------------------------------------------------

const [command, ...rest] = process.argv.slice(2);
const prompt = rest.join(" ").trim() || "Hello!";

const agent = createCodeAgent();

if (command === "generate") {
  // =========================================================================
  // GENERATE
  // =========================================================================
  const result = await agent.generate({ prompt, metadata: eventMetadata({      userId: "1234567890",
    eventName: "codeagent.generate",
    convoId: randomUUID(),}) });
    console.log(result.text);
}else if (command === "stream") {
  // =========================================================================
  // STREAM
  // =========================================================================
  const stream = await agent.stream({
    prompt,
    metadata: eventMetadata({
      userId: "1234567890",
      eventName: "codeagent.stream",
      convoId: randomUUID(),
    }),
  });

  for await (const chunk of stream.textStream) {
    process.stdout.write(chunk);
  }
  process.stdout.write("\n");
} else {
  console.error("Usage:");
  console.error('  yarn codeagent-generate "<prompt>"');
  console.error('  yarn codeagent-stream "<prompt>"');
  process.exit(1);
}

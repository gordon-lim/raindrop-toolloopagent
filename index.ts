import * as ai from "ai";
import { tool } from "ai";
import {
  createRaindropAISDK,
  eventMetadata,
  type AgentWithMetadata,
} from "@raindrop-ai/ai-sdk";
import { anthropic } from "@ai-sdk/anthropic";
import { z } from "zod";
import { randomUUID } from "node:crypto";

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
// Raindrop integration
// ---------------------------------------------------------------------------

const raindrop = createRaindropAISDK({
  writeKey: process.env.RAINDROP_WRITE_KEY!,
});

const wrapped = raindrop.wrap(ai);

// Explicit typing helps TS accept `metadata` on wrapped agent methods.
// const ToolLoopAgent: new (
//   ...args: ConstructorParameters<typeof ai.ToolLoopAgent>
// ) => AgentWithMetadata<InstanceType<typeof ai.ToolLoopAgent>> = wrapped.ToolLoopAgent;

// ---------------------------------------------------------------------------
// Agent setup
// ---------------------------------------------------------------------------

const agent = new wrapped.ToolLoopAgent({
  model: anthropic("claude-sonnet-4-5"),
  instructions: "You are a helpful assistant.",
  tools: {
    weather: weatherTool,
    calculator: calculatorTool,
  },
});

// ---------------------------------------------------------------------------
// CLI dispatch  —  yarn generate "<prompt>"  |  yarn stream "<prompt>"
// ---------------------------------------------------------------------------

const [command, ...rest] = process.argv.slice(2);
const prompt = rest.join(" ").trim() || "Hello!";

if (command === "generate") {
  // =========================================================================
  // GENERATE
  // =========================================================================
  const result = await agent.generate({ prompt, metadata: eventMetadata({userId: "1234567890", eventName: "toolloopagent.stream", convoId: randomUUID()}) });
  console.log(result.text);
} else if (command === "stream") {
  // =========================================================================
  // STREAM
  // =========================================================================
  const stream = await agent.stream({ prompt, metadata: eventMetadata({userId: "1234567890", eventName: "toolloopagent.stream", convoId: randomUUID()}) });

  for await (const chunk of stream.textStream) {
    process.stdout.write(chunk);
  }
  process.stdout.write("\n");
} else {
  console.error('Usage:');
  console.error('  yarn generate "<prompt>"');
  console.error('  yarn stream "<prompt>"');
  process.exit(1);
}

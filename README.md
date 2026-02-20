# tool-loop-agent

A minimal [AI SDK](https://sdk.vercel.ai) `ToolLoopAgent` exposed through a CLI supporting to demonstrate Raindrop integration.

## Quickstart

**1. Install dependencies**

```bash
yarn
```

**2. Set up environment variables**

```bash
cp .env.example .env
```

Open `.env` and fill in your keys:

```
ANTHROPIC_API_KEY=sk-ant-...   # https://console.anthropic.com
RAINDROP_WRITE_KEY=...         # your Raindrop write key
```

**3. Verify types compile**

```bash
yarn typecheck
```

**4. Run the agent**

Blocking (waits for the full response):

```bash
yarn generate "What is the weather in Tokyo?"
```

Streaming (prints tokens as they arrive):

```bash
yarn stream "What is 123 * 456?"
```

### Typing

`raindrop.wrap(ai)` changes the `ToolLoopAgent` method signatures to accept top-level `metadata`, so typing against `ai.ToolLoopAgent` can cause TypeScript errors.
If you define your own agent type, wrap the AI SDK type with `AgentWithMetadata` so `metadata` is still accepted on `generate()` and `stream()`:
See `codeagent.ts` for a full example. To run it:

Blocking (waits for the full response):

```bash
yarn codeagent-generate "What is the weather in Tokyo?"
```

Streaming (prints tokens as they arrive):

```bash
yarn codeagent-generate "What is 123 * 456?"
```

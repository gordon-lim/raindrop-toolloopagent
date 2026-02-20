# tool-loop-agent

A minimal [AI SDK](https://sdk.vercel.ai) `ToolLoopAgent` exposedthrough a CLI supporting to demonstrate Raindrop integration.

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

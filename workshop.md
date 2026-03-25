# Workshop: Building a Complete Application with GitHub Copilot Agents

## Zero Code, Full App — Learn to Orchestrate AI Agents

---

## Workshop Overview

| | |
|---|---|
| **Duration** | ~3 hours (self-paced) |
| **Level** | Intermediate developer (familiar with VS Code, basic web concepts) |
| **Goal** | Build a fully working Stock Markets application **without writing a single line of code yourself** — using GitHub Copilot chat, custom agents, and prompt engineering |
| **What you'll learn** | Creating custom agents, configuring MCP servers, choosing cost-effective models, writing detailed agent instructions, planning with AI, generating full applications, understanding generated code, writing unit tests with AI |
| **Prerequisites** | VS Code with GitHub Copilot (Chat) extension, Node.js 18+, a GitHub Copilot subscription |

### Essential reading before you start

This workshop uses several GitHub Copilot customization features that you may not have seen before. **Spend 10 minutes skimming these docs** — you don't need to memorize them, but knowing they exist will help you understand what we're building.

| Concept | What it is | Documentation link |
|---------|-----------|--------------------|
| **Copilot Chat** | The AI chat interface inside VS Code | [Using GitHub Copilot Chat in VS Code](https://code.visualstudio.com/docs/copilot/copilot-chat) |
| **Custom agents** (`.agent.md`) | Reusable AI personas with specific tools, models, and instructions | [Custom chat agents](https://code.visualstudio.com/docs/copilot/copilot-customization#_chat-agents) |
| **Instruction files** (`.instructions.md`) | Rules that apply to Copilot when working with matching files | [Instruction files](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) |
| **Prompt files** (`.prompt.md`) | Reusable prompt templates you can invoke from chat | [Prompt files (reusable prompts)](https://code.visualstudio.com/docs/copilot/copilot-customization#_reusable-prompts-prompt-files) |
| **MCP servers** (`mcp.json`) | External tool servers that give agents live data (component docs, APIs, etc.) | [MCP servers in VS Code](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) |
| **Copilot customization overview** | The umbrella page explaining all customization options | [Customizing Copilot in VS Code](https://code.visualstudio.com/docs/copilot/copilot-customization) |
| **Model selection** | Choosing which AI model Copilot uses for different tasks | [AI models in Copilot Chat](https://docs.github.com/en/copilot/using-github-copilot/ai-models/changing-the-ai-model-for-copilot-chat) |

> **Tip**: Bookmark the [Copilot customization overview](https://code.visualstudio.com/docs/copilot/copilot-customization) page — you'll refer back to it often.

---

## Part 0 — Setup & Orientation (15 min)

### 0.1 Clone the starter repository

You receive a repository with only these files:

```
api-key.txt          ← Alpha Vantage API key
assignment.md            ← Application requirements (in Dutch + English)
questions.txt        ← Example prompts (cheat sheet, don't peek yet)
.vscode/mcp.json     ← MCP server configuration (PrimeVue component library)
```

### 0.2 Read the requirements

Open `assignment.md`. It describes:
- A stock market search application
- Two Alpha Vantage API endpoints (symbol search + daily time series)
- The ability to display multiple charts side-by-side and remove them
- An API key is provided in `api-key.txt`

> **Action**: Read `assignment.md` carefully. You will feed this to an AI agent to plan the project — so understanding the requirements yourself is critical. You are the architect; the agent is your developer.

### 0.3 Verify your environment

1. Open VS Code
2. Confirm GitHub Copilot Chat is active (look for the Copilot icon in the sidebar)
3. Confirm you can open the Copilot Chat panel (`Ctrl+Shift+I` or click the chat icon)
4. Confirm Node.js is installed: open a terminal and run `node --version`

---

## Part 1 — Understanding Copilot Models & Cost Efficiency (15 min)

Before you start building, you need to understand **which model to use when**. GitHub Copilot gives you access to multiple models — and they have different strengths and cost profiles.

> **Documentation**: See the full list of available models and how to switch between them:
> [Changing the AI model for Copilot Chat](https://docs.github.com/en/copilot/using-github-copilot/ai-models/changing-the-ai-model-for-copilot-chat)

### 1.1 Model selection strategy

| Task | Recommended Model | Why |
|------|-------------------|-----|
| Planning, architecture, detailed plans | **GPT-4.1** or **Claude Sonnet 4** | Good reasoning, cheaper than top-tier models |
| Code generation (implement a plan) | **Claude Sonnet 4** | Fast, capable, cost-effective for code |
| Complex debugging, refactoring | **Claude Opus 4** or **o4-mini** | Deep reasoning for hard problems |
| Quick questions, explanations | **GPT-4.1-mini** or **GPT-4o-mini** | Cheapest, fast, good enough for simple Q&A |
| Inline completions (tab-complete) | **Default (Copilot)** | Automatic, no manual selection needed |

### 1.2 How to switch models

1. In Copilot Chat, click the **model selector** dropdown at the bottom of the chat input
2. Choose a model — start with **GPT-4.1** for planning tasks
3. You can switch models mid-conversation

> **Key insight**: Don't use the most expensive model for everything. Use cheap models for simple tasks (explanations, small edits) and powerful models only when you need deep reasoning. This mirrors real-world cost optimization.

### 1.3 Exercise — Try it yourself

1. Open Copilot Chat
2. Select **GPT-4.1-mini** and ask: *"What is the Vue 3 Composition API?"*
3. Switch to **Claude Sonnet 4** and ask the same question
4. Compare: both give good answers, but the mini model is cheaper and faster for simple knowledge questions

> **Rule of thumb**: If the task is "generate" or "plan", use a mid-tier model. If the task is "explain" or "answer a simple question", use a mini model.

---

## Part 2 — Creating Your First Custom Agent: The Planner (30 min)

Custom agents let you create reusable AI personas with specific instructions, tools, and model preferences. Instead of repeating instructions every time, you encode them once.

> **Documentation**: Read the official docs on custom chat agents before proceeding:
> [Custom chat agents — VS Code Docs](https://code.visualstudio.com/docs/copilot/copilot-customization#_chat-agents)

### 2.1 What is a custom agent?

A custom agent is a Markdown file (`.agent.md`) placed in `.github/agents/` in your repository. It defines:
- **name** — how you invoke it (e.g., `@vue_planning_agent`)
- **model** — which AI model it uses
- **tools** — what VS Code tools it can access
- **description** — what it does
- **instructions** — the system prompt (best practices, rules, constraints)

The file format uses **YAML frontmatter** (the `---` delimited block at the top) for configuration, followed by a **Markdown body** that serves as the agent's system instructions. See the [agent file format reference](https://code.visualstudio.com/docs/copilot/copilot-customization#_chat-agents) for all available frontmatter fields.

### 2.2 Create the planning agent

1. Create the folder `.github/agents/` in your repository root
2. Create a file `.github/agents/vue_planning.agent.md`
3. **Don't write it yourself!** Open Copilot Chat and use a prompt like:

> *"Create a custom Copilot agent file (.agent.md) for a Vue.js planning agent. The agent should:*
> - *Help plan Vue.js application structure and tasks*
> - *Create detailed step-by-step implementation plans that a junior developer (or another agent) can follow*
> - *Follow Vue 3 best practices: Composition API, TypeScript, Pinia for state management*
> - *Use a cost-effective model like GPT-4.1*
> - *Have access to tools: vscode, read, search, edit*
> - *NOT write code itself, only produce plans*
> - *The plan should be so detailed that no further questions are needed*
> - *Include definition-of-done for each step"*

4. Review the generated file. It should have YAML frontmatter at the top:

```yaml
---
model: GPT-4.1
tools: ['vscode', 'read', 'search', 'edit']
description: Creates detailed implementation plans for Vue.js applications
name: vue_planning_agent
---
```

5. The body should contain **comprehensive, detailed instructions** — this is the most important part of the agent file.

### 2.2.1 Why the markdown body matters more than the frontmatter

The YAML frontmatter (model, tools, name) is just configuration. The **body** of the markdown file is the agent's brain — its knowledge, rules, and personality. A vague body produces vague results. A detailed body produces consistent, high-quality output.

Think of the agent body as **onboarding documentation for a senior developer joining your team**. It should contain everything they need to make good decisions without asking questions.

Your planning agent body should include detailed sections on:

- **Vue 3 best practices**: Composition API with `<script setup>`, TypeScript mandatory, reactive refs vs reactive objects
- **State management rules**: When to use Pinia vs local state, store organization patterns, action vs getter guidelines
- **Directory structure**: Exact folder layout expected (feature-based: `features/`, `shared/`, `services/`, `stores/`, `composables/`)
- **File naming conventions**: PascalCase for components, camelCase for services/utilities, kebab-case for CSS files
- **Component architecture**: Presentational vs container components, single responsibility per component, prop/emit patterns
- **Anti-patterns to avoid**: No direct DOM manipulation, no prop mutation, no hardcoded API keys, no magic strings/numbers
- **Error handling standards**: Try-catch patterns, user-friendly error messages, centralized error handling approach
- **Definition-of-done format**: Each plan step must include a clear "how do you know this is done" section

Here's an example of a **weak** vs **strong** agent body:

**Weak** (produces inconsistent results):
```markdown
Help plan Vue.js applications. Use best practices.
```

**Strong** (produces detailed, actionable plans):
```markdown
You are a Vue.js architect. You create detailed implementation plans 
so thorough that a junior developer can follow them without asking 
a single question.

## Rules
- Every step must include: what to create, where to put it, what 
  it should contain, and a definition-of-done
- Always specify file paths relative to the project root
- When mentioning a library, specify the install command
- When describing a component, list its props, emits, and state
- Include code structure hints (e.g., "use a computed property for 
  filtered results") but not actual code

## Vue 3 Standards
- Composition API with <script setup lang="ts"> — never Options API
- TypeScript required for all .ts and .vue files
- Pinia for state management — one store per feature domain
- Feature-based directory structure:
  src/features/<feature>/components/
  src/features/<feature>/stores/
  src/features/<feature>/services/
  src/features/<feature>/composables/
  src/shared/components/
  src/shared/utils/

## Anti-patterns to flag
- Hardcoded API keys (must use environment variables)
- Components longer than 200 lines (split them)
- Business logic in components (move to stores or composables)
- Direct DOM manipulation (use Vue's reactivity)
```

> **Exercise**: After generating your agent file, review the body. Is it at least 30-50 lines of detailed instructions? If it's only 5-10 lines, ask Copilot to expand it: *"Make the instructions in this agent file much more detailed. Include specific Vue 3 coding standards, naming conventions, directory structure rules, and anti-patterns to avoid."*

> **Reflection point**: Notice how the agent uses **GPT-4.1** — a mid-tier model. Planning doesn't need the most powerful model; it needs structured thinking and adherence to rules. This is a cost-effective choice.

### 2.3 Understand agent tool permissions

The `tools` array controls what the agent can do. For a full list of built-in tools and how to reference MCP tools, see the [agent tools documentation](https://code.visualstudio.com/docs/copilot/copilot-customization#_chat-agents).

| Tool | What it does | When to include |
|------|-------------|-----------------|
| `vscode` | Access VS Code features (open files, show diffs) | Almost always |
| `read` | Read files in the workspace | When the agent needs context |
| `edit` | Edit/create files | Only for agents that should modify code |
| `execute` | Run terminal commands | Only when you trust the agent to run commands |
| `search` | Search the codebase | When the agent needs to find things |
| `agent` | Invoke other agents | For orchestration (agent calls agent) |

> **Security note**: Be intentional about `execute` and `edit`. A planning agent should NOT have `execute` — it only plans. A developer agent needs `edit` and `execute` to build things.

### 2.4 Exercise — Test your planning agent

1. Open Copilot Chat
2. Type `@vue_planning_agent` (the name you gave it) followed by your prompt:

> *"Create a front-end application plan based on the #file:Readme.md — include no testing steps, use cool styling like Tailwind, and write the plan into a file called detailed_plan.md"*

3. The agent should read `Readme.md`, analyze the requirements, and produce a detailed plan
4. Review the generated `detailed_plan.md`

> **Checkpoint**: Your plan should cover project setup, Tailwind, state management, API integration, components, chart library, and styling. Compare it with the reference plan if you get stuck.

---

## Part 3 — Creating the Developer Agent (20 min)

Now you need an agent that **implements** the plan — writes actual code.

### 3.1 Create the developer agent

1. Create `.github/agents/vue_developer.agent.md`
2. Again, use Copilot Chat to generate it:

> *"Create a custom Copilot agent file (.agent.md) for a Vue.js developer agent. The agent should:*
> - *Implement Vue.js applications following detailed plans*
> - *Use Vue 3 Composition API with `<script setup>` and TypeScript*
> - *Use Pinia for state management*
> - *Write clean, well-structured single-file components*
> - *Use a cost-effective model like GPT-4.1*
> - *Have access to tools: vscode, execute, read, edit, search*
> - *Follow security best practices (no hardcoded API keys, sanitize inputs)*
> - *Handle errors gracefully"*

3. Review and save

### 3.2 Make the developer agent body detailed

Just like the planning agent, the **body of the developer agent file must be comprehensive**. A developer agent with thin instructions will generate inconsistent code — wrong patterns, missing error handling, inconsistent naming.

Your developer agent body should cover:

- **Code style rules**: `<script setup lang="ts">` always, no Options API, single-file components only
- **Import conventions**: How to import Pinia stores, how to import composables, named exports vs default exports
- **Component structure order**: Template → Script → Style (or whichever order your team prefers)
- **Reactivity patterns**: When to use `ref()` vs `reactive()`, when to use `computed()` vs `watch()`
- **Error handling**: Try-catch in async operations, user-facing error messages, loading states
- **Security rules**: Environment variables for secrets, sanitize user input, no `v-html` with user data
- **Styling approach**: Tailwind utility classes only (no custom CSS), responsive-first design with breakpoints
- **API client patterns**: Centralized fetch wrapper, typed responses, AbortController for timeouts

Use this prompt to improve a thin developer agent body:

> *"Expand the instructions in this agent file. Add detailed sections on: Vue 3 Composition API patterns, TypeScript usage, Pinia store patterns, error handling, security best practices, Tailwind CSS conventions, component naming, and file organization. Make it detailed enough that a developer following these rules will produce consistent, production-quality code."*

> **Rule**: If your agent file body is less than 50 lines, it's probably not detailed enough. The more specific your instructions, the less you'll need to correct the agent's output later.

### 3.3 Key differences from the planning agent

| Aspect | Planning Agent | Developer Agent |
|--------|---------------|-----------------|
| **Purpose** | Creates plans | Writes code |
| **Tools** | `read`, `search` (no `edit`!) | `read`, `edit`, `execute`, `search` |
| **Model** | GPT-4.1 (reasoning) | GPT-5.2 or Sonnet (code generation) |
| **Output** | Markdown plans | Vue components, TypeScript files |
| **Body detail focus** | Architecture rules, plan format, definition-of-done | Code style, patterns, security, naming conventions |

> **Design principle**: Separation of concerns applies to agents too. One agent plans, another builds. This prevents a single agent from making architectural decisions while coding.

---

## Part 4 — Connecting External Tools with MCP Servers (20 min)

Agents become even more powerful when they can access **external tool servers**. This is where **MCP (Model Context Protocol)** comes in. MCP lets you connect Copilot agents to specialized tool servers that provide domain-specific knowledge — like a component library's documentation, a design system's API, or a database schema.

> **Documentation**: Read the official MCP docs before proceeding:
> - [MCP servers in VS Code](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) — how to configure, start, and use MCP servers
> - [Model Context Protocol specification](https://modelcontextprotocol.io/) — the open standard behind MCP
> - [PrimeVue MCP server](https://www.npmjs.com/package/@primevue/mcp) — the specific MCP server used in this workshop

### 4.1 What is MCP?

MCP (Model Context Protocol) is an [open standard](https://modelcontextprotocol.io/) that allows AI tools to communicate with external servers. In the context of GitHub Copilot:

- An **MCP server** is a lightweight process that exposes **tools** (functions the AI can call)
- VS Code discovers MCP servers through a configuration file: `.vscode/mcp.json`
- Agents can be granted access to MCP tools via their `tools` array in the frontmatter
- MCP tools give agents **live, accurate, up-to-date information** instead of relying on training data

### 4.2 The PrimeVue MCP server

This workshop uses **PrimeVue** — a popular Vue 3 component library. Instead of hoping the AI model knows PrimeVue's API correctly (it might use outdated versions), we connect an MCP server that provides **accurate, real-time component documentation**.

The configuration lives in `.vscode/mcp.json`:

```json
{
    "servers": {
        "primevue": {
            "command": "npx",
            "args": ["-y", "@primevue/mcp"]
        }
    }
}
```

This tells VS Code:
- **Server name**: `primevue` — used to reference it in agent tools
- **Command**: `npx -y @primevue/mcp` — runs the PrimeVue MCP server (downloads it automatically if needed)
- The server starts on demand when an agent needs PrimeVue tools

### 4.3 What tools does the PrimeVue MCP server provide?

Once the MCP server is running, it exposes tools like:

| Tool | What it does |
|------|-------------|
| `get_component` | Get full documentation for a specific PrimeVue component |
| `get_component_props` | List all props, their types, and defaults for a component |
| `get_component_events` | List events a component emits |
| `get_component_slots` | List available slots for customization |
| `search_components` | Search for components by keyword or use case |
| `suggest_component` | Get a component recommendation for a given UI need |
| `get_usage_example` | Get a code example for a specific component |
| `get_theming_guide` | Get theming/styling documentation |

This means your developer agent can **look up the correct PrimeVue API at generation time** — no guessing, no outdated prop names, no hallucinated components.

### 4.4 Exercise — Set up the MCP server

1. Create the folder `.vscode/` in your repository root (if it doesn't exist)
2. Create `.vscode/mcp.json` with the following content:

```json
{
    "servers": {
        "primevue": {
            "command": "npx",
            "args": ["-y", "@primevue/mcp"]
        }
    }
}
```

3. Open the VS Code Command Palette (`Ctrl+Shift+P`) and search for **"MCP: List Servers"** to verify the server is registered
4. The server will start automatically when an agent requests PrimeVue tools

### 4.5 Exercise — Grant MCP tools to your developer agent

Now update your developer agent to have access to PrimeVue MCP tools. Open `.github/agents/vue_developer.agent.md` and update the `tools` array in the frontmatter:

```yaml
---
model: GPT-4.1
tools: ['vscode', 'execute', 'read', 'edit', 'search', 'primevue/*']
description: Implements Vue.js applications with PrimeVue components
name: Vue_Developer_Agent
---
```

The key addition is `'primevue/*'` — this grants the agent access to **all tools** exposed by the PrimeVue MCP server. The `*` is a wildcard. You could also grant specific tools like `'primevue/get_component'` if you want fine-grained control.

### 4.6 Exercise — See MCP in action

Test that the MCP integration works by asking your developer agent:

> `@Vue_Developer_Agent` *What PrimeVue component should I use for a search input with autocomplete suggestions? Show me the props and events.*

The agent should use the PrimeVue MCP tools to look up the actual component documentation instead of guessing from training data. You'll notice it returns **accurate, current API details** — correct prop names, correct types, correct event signatures.

### 4.7 Why MCP matters for real projects

| Without MCP | With MCP |
|-------------|----------|
| Agent guesses component APIs from training data | Agent looks up **live documentation** |
| May use deprecated props or wrong types | Always returns **current, accurate** API |
| You spend time correcting hallucinated code | Generated code works on first try more often |
| Limited to what the model was trained on | Can access **any tool server** you configure |

> **Cost insight**: MCP doesn't change the model cost — it adds accurate context to the prompt. This actually **saves** money because you spend fewer follow-up prompts correcting mistakes from inaccurate training data.

### 4.8 Other MCP servers you could add

MCP is not limited to PrimeVue. You can add servers for:

- **Database schemas** — let agents query your actual database structure
- **API documentation** — connect your team's internal API docs
- **Design tokens** — pull colors, spacing, and typography from your design system
- **Infrastructure** — let agents inspect cloud resources (Azure, AWS)

Each server is configured in the same `mcp.json` file:

```json
{
    "servers": {
        "primevue": {
            "command": "npx",
            "args": ["-y", "@primevue/mcp"]
        },
        "another-server": {
            "command": "npx",
            "args": ["-y", "@some-org/some-mcp-server"]
        }
    }
}
```

---

## Part 5 — Building the Application (60 min)

This is the core of the workshop. You will use your agents to build the entire Stock Markets app **without writing code yourself**.

### 5.1 Phase 1 — Generate the plan

If you haven't already (from Part 2), invoke your planning agent:

> `@vue_planning_agent` *Create a detailed plan to build the front-end application described in #file:Readme.md. Use Tailwind for styling, ECharts for charts, Pinia for state management. No testing. Put the plan in detailed_plan.md*

Review the plan. Make sure it covers:
- [ ] Project scaffolding (Vite + Vue 3 + TypeScript)
- [ ] Tailwind CSS setup
- [ ] Library installation (Pinia, ECharts)
- [ ] API key configuration (environment variable, NOT hardcoded)
- [ ] Folder structure (feature-based)
- [ ] Alpha Vantage API client with error handling
- [ ] Pinia store (search state, selected symbols, time series data)
- [ ] Search bar with debouncing
- [ ] Search results dropdown
- [ ] Chart components (ECharts with zoom, tooltips, export)
- [ ] Chart cards (loading, error, retry, remove)
- [ ] Responsive grid layout
- [ ] Styling polish

If something is missing, ask the planning agent to add it:

> `@vue_planning_agent` *The plan is missing error handling for API rate limits. Add a section about handling Alpha Vantage rate limit responses with a retry mechanism per chart card.*

### 5.2 Phase 2 — Implement the plan step by step

Now invoke the developer agent to implement the plan. You have two strategies:

**Strategy A — All at once** (faster, less control):

> `@Vue_Developer_Agent` *Implement the full plan from top to bottom as described in #file:detailed_plan.md. Create a working application.*

**Strategy B — Step by step** (recommended for learning):

> `@Vue_Developer_Agent` *Implement step 1 from #file:detailed_plan.md — scaffold the project with Vite + Vue 3 + TypeScript*

Then after each step, **review what was created** before moving to the next step.

> **Learning recommendation**: Use Strategy B for at least the first 3-4 steps. This lets you understand what each step does. After you're comfortable, you can batch remaining steps.

### 5.3 Phase 3 — Review and understand

After each implementation step, **stop and review**. Ask Copilot Chat (using a cheap model like **GPT-4.1-mini**) to explain what was generated:

> *"Explain what #file:alphaVantageClient.ts does. What error handling patterns does it use? Why is there a cache?"*

> *"Explain the Pinia store in #file:useStocksStore.ts. What state does it track? How does it prevent duplicate symbols?"*

> *"Why does the SearchBar component use debouncing? What would happen without it?"*

> **This is critical**: The goal is not just to generate code — it's to **understand** what was generated. In a real team, you are responsible for code you ship, even if AI wrote it.

### 5.4 Common issues and how to fix them

| Problem | Prompt to fix it |
|---------|-----------------|
| Build errors after generation | *"There are build errors. Check the terminal output and fix them."* |
| API key not working | *"The API key should come from .env.local, not be hardcoded. Fix the alphaVantageClient."* |
| Charts not rendering | *"The ECharts component isn't rendering. Check the import and registration in main.ts."* |
| Tailwind not applying | *"Tailwind classes aren't working. Check tailwind.config and the CSS import in main.ts."* |
| Rate limit errors | *"I'm getting rate limit errors from Alpha Vantage. Make sure the error handling shows a user-friendly message with a retry button."* |

### 5.5 Run the application

Once the developer agent has implemented the plan:

1. Open a terminal in VS Code
2. Navigate to the app folder: `cd stock-markets-app`
3. Copy the API key: create `.env.local` with `VITE_ALPHA_VANTAGE_API_KEY=<key from api-key.txt>`
4. Install dependencies: `npm install`
5. Start the dev server: `npm run dev`
6. Open the URL shown in the terminal (usually `http://localhost:5173`)

> **Checkpoint**: You should see a search bar. Search for "Microsoft", select MSFT, and see a chart appear. Add a second symbol. Remove a chart. If something doesn't work — ask Copilot to fix it!

---

## Part 6 — Understanding What Was Built (20 min)

Switch to a **cheap model** (GPT-4.1-mini) for this section — you're just asking questions.

### 6.1 Architecture walkthrough

Ask Copilot to explain the overall architecture:

> *"Give me a high-level overview of the application architecture. What are the main layers and how do they interact?"*

### 6.2 Deep-dive questions

Ask about specific patterns used in the generated code:

1. **State management**: *"How does the Pinia store manage the lifecycle of a stock symbol — from search to chart display to removal?"*
2. **API design**: *"How does the Alpha Vantage client handle errors and caching? Walk me through a request."*
3. **Reactivity**: *"How do the Vue components react when the store state changes? Trace the data flow from API response to chart render."*
4. **Security**: *"Where is the API key stored and accessed? Is it exposed to the client?"*

### 6.3 Reflection exercise

Write down (in your own words, not AI-generated):
1. Three things you learned about Vue 3 / Composition API
2. One pattern you'd reuse in your own projects
3. One thing the AI got wrong or you'd do differently

---

## Part 7 — Bonus Assignment: Adding Unit Tests (30 min)

Now that the app works, let's add tests. This demonstrates how you can extend an existing app using agents.

### 7.1 Option A — Ask Copilot directly

Select the Pinia store file and ask:

> *"Write unit tests for #file:useStocksStore.ts using Vitest. Mock the API client. Test: adding a symbol, preventing duplicates, removing a symbol, handling API errors."*

### 7.2 Option B — Create a testing agent

For a more structured approach, create a third agent:

1. Create `.github/agents/vue_tester.agent.md`
2. Use Copilot to generate it:

> *"Create a custom Copilot agent for writing Vue.js unit tests. It should:*
> - *Use Vitest and Vue Test Utils*
> - *Follow Arrange-Act-Assert pattern*
> - *Mock external dependencies (API calls, stores)*
> - *Use a cheap model like GPT-4.1-mini (tests are straightforward)*
> - *Have access to: vscode, read, edit, execute, search"*

3. Then invoke it:

> `@vue_tester` *Write unit tests for the Pinia store and the API client. Install Vitest if needed. Make sure all tests pass.*

> **Cost note**: Tests are relatively formulaic — a mini model handles them well. This is another example of matching model capability to task complexity.

### 7.3 Run the tests

```
cd stock-markets-app
npx vitest run
```

---

## Part 8 — Creating Instruction Files for Even Better Results (15 min)

Beyond agents, you can create **instruction files** (`.instructions.md`) that apply rules to all Copilot interactions in your project.

> **Documentation**: Read the official docs on instruction files:
> - [Instruction files — VS Code Docs](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) — file format, `applyTo` patterns, and placement rules
> - [copilot-instructions.md](https://code.visualstudio.com/docs/copilot/copilot-customization#_project-wide-custom-instructions) — how the project-wide instruction file works

### 8.1 What are instruction files?

Instruction files are Markdown files with YAML frontmatter that tell Copilot how to behave when working with matching files. They live in `.github/instructions/` or `.github/`. See the [full specification](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) for all supported frontmatter fields and `applyTo` glob patterns.

### 8.2 Exercise — Create a project-wide instruction

Create `.github/copilot-instructions.md`:

> *"Create a copilot-instructions.md file that tells Copilot:*
> - *This project uses Vue 3 with Composition API and `<script setup>`*
> - *TypeScript is required for all files*
> - *State management uses Pinia*
> - *Styling uses Tailwind CSS utility classes (no custom CSS)*
> - *API keys must never be hardcoded — always use environment variables*
> - *File naming: PascalCase for components, camelCase for services/utilities"*

This file will influence **all** Copilot interactions in this workspace, even when you're not using a specific agent.

---

## Summary — What You Learned

| Skill | Where you practiced it |
|-------|----------------------|
| **Creating custom agents** | Parts 2 & 3 — planning agent and developer agent |
| **Writing detailed agent instructions** | Parts 2 & 3 — comprehensive markdown body with standards, patterns, anti-patterns |
| **Configuring MCP servers** | Part 4 — PrimeVue MCP server in `.vscode/mcp.json` |
| **Choosing cost-effective models** | Part 1 — model selection strategy; Part 7 — cheap model for tests |
| **Planning an application with AI** | Part 5.1 — generating a detailed plan |
| **Building an app without writing code** | Part 5.2 — developer agent implements the plan |
| **Understanding generated code** | Part 6 — architecture review and deep-dive questions |
| **Writing tests with AI** | Part 7 — unit tests with Vitest |
| **Instruction files for consistency** | Part 8 — project-wide copilot-instructions |
| **Iterative prompting** | Throughout — refining prompts when results aren't right |

---

## Quick Reference — Key Prompts Used

| Step | Prompt |
|------|--------|
| Plan the app | `@vue_planning_agent Create a detailed plan based on #file:Readme.md` |
| Build the app | `@Vue_Developer_Agent Implement #file:detailed_plan.md step by step` |
| Check PrimeVue API | `@Vue_Developer_Agent What PrimeVue component should I use for a data table?` |
| Explain code | *"Explain what this file does"* (GPT-4.1-mini) |
| Fix errors | *"There are build errors, fix them"* |
| Add tests | `@vue_tester Write unit tests for the store and API client` |
| Run the app | `cd stock-markets-app && npm install && npm run dev` |

---

## Tips for After the Workshop

1. **Always review AI-generated code** — you own what you ship
2. **Use the cheapest model that works** — mini for explanations, mid-tier for code, top-tier for complex debugging
3. **Create agents for repeated workflows** — testing, code review, documentation
4. **Version your agent files** — they're part of your repo and evolve with your project
5. **Combine agents** — a planning agent creates the roadmap, a developer agent implements it, a testing agent validates it
6. **Keep instructions focused** — one agent per responsibility, don't create a "do everything" agent

---

## Further Reading & Documentation

| Resource | Link |
|----------|------|
| Copilot customization overview | [code.visualstudio.com/docs/copilot/copilot-customization](https://code.visualstudio.com/docs/copilot/copilot-customization) |
| Custom chat agents (`.agent.md`) | [Agent files reference](https://code.visualstudio.com/docs/copilot/copilot-customization#_chat-agents) |
| Instruction files (`.instructions.md`) | [Instruction files reference](https://code.visualstudio.com/docs/copilot/copilot-customization#_instruction-files) |
| Reusable prompts (`.prompt.md`) | [Prompt files reference](https://code.visualstudio.com/docs/copilot/copilot-customization#_reusable-prompts-prompt-files) |
| MCP servers in VS Code | [code.visualstudio.com/docs/copilot/chat/mcp-servers](https://code.visualstudio.com/docs/copilot/chat/mcp-servers) |
| Model Context Protocol spec | [modelcontextprotocol.io](https://modelcontextprotocol.io/) |
| AI model selection for Copilot | [Changing the AI model](https://docs.github.com/en/copilot/using-github-copilot/ai-models/changing-the-ai-model-for-copilot-chat) |
| Copilot Chat in VS Code | [code.visualstudio.com/docs/copilot/copilot-chat](https://code.visualstudio.com/docs/copilot/copilot-chat) |
| PrimeVue MCP server (npm) | [npmjs.com/package/@primevue/mcp](https://www.npmjs.com/package/@primevue/mcp) |
| PrimeVue component library | [primevue.org](https://primevue.org/) |
| Alpha Vantage API docs | [alphavantage.co/documentation](https://www.alphavantage.co/documentation/) |

import type { SlideDefinition } from '@/types'
import {
  BulletSlide,
  CodeSlide,
  HeroSlide,
  SectionBreak,
} from '@/layouts/SlideLayouts'
import {
  ExpertsSlide,
  WhatWeDoSlide,
} from '@/layouts/BusinessSlides'
import {
  Boxes,
  Code2,
  Monitor,
  Server,
  Users,
  Wrench,
  Zap,
} from 'lucide-react'
import { McpToolFlow } from './slides/McpToolFlow'
import { StartTaskFlow } from './slides/StartTaskFlow'
import { PromptFlowSlide } from './slides/PromptFlowSlide'
import { PlaybookFeaturesSlide } from './slides/PlaybookFeaturesSlide'
import { ResourcesSlide } from './slides/ResourcesSlide'
import { TitleAbout } from './slides/TitleAbout'
import { CodeCompare } from './slides/CodeCompare'
import { StaticRulesSlide } from './slides/StaticRulesSlide'
import { devABrands, devBBrands, devCBrands, claudeCodeBrand, cursorBrand, windsurfBrand } from './slides/BrandIcons'

export const slides: SlideDefinition[] = [
  // 1 · Title + problem story (Acts 1-5)
  {
    id: 'title',
    content: (
      <TitleAbout
        meta="Chennaipy Jun 26"
        title="Consistent AI Coding Across Multiple Tools"
        subtitle="Build an MCP server & tools in Python"
      />
    ),
  },
  {
    id: 'act1-magic',
    content: (
      <HeroSlide
        statement="You prompt. It codes."
        detail="We all use it now. Daily. There's no going back."
      />
    ),
  },
  {
    id: 'act2-blind-spot',
    content: (
      <BulletSlide
        title="The blind spot"
        items={[
          "You're reviewing the screen, not the code",
          '"It works" ≠ "It\'s right"',
          "Solo project? Fine. That's an acceptable risk.",
        ]}
      />
    ),
  },
  {
    id: 'act2-code-compare',
    notes: 'Same logic, different style. The demo looked fine. The diff tells a different story.',
    content: <CodeCompare />,
  },
  {
    id: 'act3-team',
    content: (
      <ExpertsSlide
        avatarStyle="icon"
        heading={{ first: 'Now Add', second: 'a Team' }}
        intro="Three developers. Three editors. Three models. One repo."
        footer={{
          icon: Users,
          title: 'Less consistency',
          text: "Same project, three sets of practices, no one's rules match.",
        }}
        people={[
          { icon: Monitor, name: 'Dev A', text: 'Cursor + GPT-4o', brandIcons: devABrands },
          { icon: Code2, name: 'Dev B', text: 'Claude Code + Sonnet', brandIcons: devBBrands },
          {
            icon: Boxes,
            name: 'Dev C',
            text: "Windsurf + whatever's free",
            brandIcons: devCBrands,
          },
        ]}
      />
    ),
  },
  {
    id: 'act4-trapped',
    notes: 'Pause. Ask: "who here maintains a 500-line AGENTS.md?"',
    content: <StaticRulesSlide />,
  },
  {
    id: 'reframe',
    content: (
      <HeroSlide
        statement={
          <>
            What if the rules lived <strong>outside</strong> every tool?
          </>
        }
        detail="Serve the right context on demand, over MCP. Every AI editor connects to the same server and pulls only what the current task needs. That's what we'll build."
      />
    ),
  },
  {
    id: 'mcp-flow',
    content: <McpToolFlow />,
  },
  {
    id: 'editors',
    notes: 'Vendor-agnostic. Any MCP-capable editor connects to the same server.',
    content: (
      <ExpertsSlide
        avatarStyle="icon"
        heading={{ first: 'Works with', second: 'Any Editor' }}
        intro="One server, one protocol. Every MCP-capable editor connects and pulls the same task-relevant rules."
        footer={{
          icon: Server,
          title: 'One source of truth',
          text: 'Update a rule once; every editor sees it on the next call.',
        }}
        people={[
          { icon: Monitor, name: 'Cursor', text: 'Connects over MCP. No plugin to maintain.', brandIcons: cursorBrand },
          {
            icon: Code2,
            name: 'Claude Code',
            text: 'Calls start_task first, then follows Next Calls.',
            brandIcons: claudeCodeBrand,
          },
          { icon: Boxes, name: 'Windsurf', text: 'Same rules, same results, different vendor.', brandIcons: windsurfBrand },
        ]}
      />
    ),
  },
  {
    id: 'tool-anatomy',
    notes: 'A tool is three parts: name, schema, handler. Everything else is SDK plumbing.',
    content: (
      <WhatWeDoSlide
        heading={{ first: 'What', second: 'MCP Does' }}
        intro="Any AI editor can ask your server for tools and run them. Like REST for agents."
        items={[
          {
            icon: Wrench,
            title: 'List tools',
            text: 'The editor asks: what can you do?',
          },
          {
            icon: Zap,
            title: 'Call a tool',
            text: 'The model picks one, sends inputs, gets text back.',
          },
        ]}
        pill="Three parts of a tool"
        cards={[
          {
            title: 'Name',
            text: 'What the tool is called. e.g. start_task',
          },
          {
            title: 'Schema',
            text: 'What inputs it takes. JSON Schema the model reads.',
          },
          {
            title: 'Handler',
            text: 'Your Python function. Runs the work and returns text.',
          },
        ]}
      />
    ),
  },

  // 3 · Designing a good tool
  {
    id: 'next-calls',
    notes:
      'Set up the payoff first: one call returns orientation and the Next Calls chain. ' +
      'Then walk through the code on the next slides.',
    content: <StartTaskFlow />,
  },
  {
    id: 'prompt-flow',
    notes: 'Walk the room through the four beats: ask, start_task, follow Next Calls, then code with loaded context.',
    content: <PromptFlowSlide />,
  },
  {
    id: 'spec',
    notes: 'The description and schema ARE prompt engineering. The model reads them.',
    content: (
      <CodeSlide
        title="One call: the tool spec"
        language="python"
        code={`# mcp/tools/start_task.py
DEFINITIONS = [Tool(
    name="start_task",
    description=(
        "Call FIRST for any task. Returns guardrails, "
        "workflow, and Next Calls for what to fetch next."
    ),
    inputSchema={
        "type": "object",
        "properties": {
            "project": {"type": "string", "description": "Project name."},
            "task":    {"type": "string", "description": "Free-form task."},
        },
        "required": ["project", "task"],
    },
)]`}
      />
    ),
  },
  {
    id: 'handler',
    content: (
      <CodeSlide
        title="The handler: match, then bundle"
        language="python"
        code={`def _match_workflow(store, engine, project, task):
    for wf in store.of_type(project, "workflow"):
        for trig in wf.metadata.get("triggers", []):
            if trig.lower() in task.lower() or task.lower() in trig.lower():
                return wf
    results = engine.search(task, project=project, doc_type="workflow", top_k=1)
    return store.get(project, results[0].relative_path) if results else None

# bundle = guardrails + workflow + "## Next Calls"`}
      />
    ),
  },
  {
    id: 'module-pattern',
    notes: 'No decorator soup. Add a tool by adding a module to one list.',
    content: (
      <CodeSlide
        title="The pattern that keeps it clean"
        language="python"
        code={`# server.py
_TOOL_MODULES = [projects, start_task, docs, search]

@server.list_tools()
async def list_tools():
    return [d for mod in _TOOL_MODULES for d in mod.DEFINITIONS]

async def _dispatch_typed(name, arguments, ctx):
    for mod in _TOOL_MODULES:
        result = await mod.dispatch(name, arguments, ctx, store, engine)
        if result is not None:
            return result`}
      />
    ),
  },

  // 5 · Live demo
  {
    id: 'section-demo',
    content: <SectionBreak title="Live demo" subtitle={'nexre · "add a screen for viewing links"'} />,
  },
  {
    id: 'playbook-features',
    notes: 'Quick tour of what ships besides start_task: auth, validation, search, dashboard.',
    content: <PlaybookFeaturesSlide />,
  },

  // 6 · Resources / Q&A
  {
    id: 'resources',
    notes: 'Offer the repo as a template. Thank the audience, open for questions.',
    content: <ResourcesSlide />,
  },
]

export default slides

# 🤖 AI Influencer Agent System

> Automatically create, manage, and grow an AI influencer brand on Instagram, YouTube Shorts, and TikTok.

A complete multi-agent system that generates daily content, manages engagement, tracks trends, and builds monetization strategies — all powered by AI.

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    CLI / REST API Layer                      │
│              (Express.js + Commander.js)                     │
├─────────────────────────────────────────────────────────────┤
│                   Orchestrator Agent                         │
│          (Coordinates all agents, daily pipeline)            │
├──────┬──────┬──────┬──────┬──────┬──────┬───────────────────┤
│Person│Content│Visual│Trend │Growth│Monet-│   Automation      │
│ality │ Agent │Agent │Agent │Agent │ization│   Flow           │
│Engine│      │      │      │      │Agent │                   │
├──────┴──────┴──────┴──────┴──────┴──────┴───────────────────┤
│              Shared Services Layer                           │
│    (OpenAI Client, SQLite DB, Winston Logger, Config)       │
└─────────────────────────────────────────────────────────────┘
```

## Features

### 🎭 Personality Engine
- Generate complete influencer profiles (name, niche, tone, traits)
- Define brand voice with vocabulary, phrases, and content pillars
- Create bio and positioning statements
- Specify visual identity (aesthetic, colors, photography style)

### 📝 Content Generation Agent
- Generate daily content ideas for all platforms
- Write Instagram captions with scroll-stopping hooks
- Create 30-60 second reel/short scripts with scene breakdowns
- Build carousel post structures (7+ slides)
- Generate trending hashtag sets (mix of popular + niche)
- Suggest viral hooks

### 🎨 Visual Creation Agent
- Generate detailed AI image prompts (Midjourney/DALL-E/Stable Diffusion ready)
- Create reel background/environment prompts
- Suggest outfits, poses, and expressions
- Maintain character consistency across all visuals

### 📈 Trend Research Agent
- Discover trending topics in your niche
- Analyze viral content formats
- Competitive analysis with actionable insights
- Content remix strategies

### 📊 Growth & Engagement Agent
- Auto-reply templates for all comment types
- DM lead generation scripts
- CTA strategy optimization
- Weekly growth plans with daily actions
- 4-week viral strategy roadmaps

### 💰 Monetization Agent
- Brand collaboration pitch templates
- Affiliate marketing strategies
- Digital product funnel design
- Pricing strategies based on follower count

### ⚙️ Automation Flow
- Daily content generation pipeline
- Engagement automation (comment replies)
- Trend monitoring
- Content calendar sync (Google Sheets)
- Analytics reporting
- Lead generation workflows

---

## Quick Start

### Prerequisites
- Node.js 22+
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repo-url>
cd ai-influencer-agent

# Install dependencies
npm install

# Copy environment config
cp .env.example .env

# Edit .env and add your OpenAI API key
# OPENAI_API_KEY=sk-your-key-here

# Build the project
npm run build
```

### Usage

#### CLI Commands

```bash
# Create an influencer profile
npx ts-node src/cli/index.ts create-profile -n "Tech & AI Lifestyle" -t witty

# Generate a complete example output (creates demo profile + full pipeline)
npx ts-node src/cli/index.ts generate --example

# Run daily content pipeline for a profile
npx ts-node src/cli/index.ts generate --daily --profile <profile-id>

# Generate specific content
npx ts-node src/cli/index.ts generate --ideas --profile <profile-id>
npx ts-node src/cli/index.ts generate --trends --profile <profile-id>
npx ts-node src/cli/index.ts generate --growth --profile <profile-id>
npx ts-node src/cli/index.ts generate --monetization --profile <profile-id>

# View automation workflows
npx ts-node src/cli/index.ts workflows
npx ts-node src/cli/index.ts workflows --diagram

# List all profiles
npx ts-node src/cli/index.ts list-profiles

# Start the API server
npx ts-node src/cli/index.ts serve --port 3000
```

#### REST API

```bash
# Start the server
npm start

# Health check
curl http://localhost:3000/api/v1/health

# Create a profile
curl -X POST http://localhost:3000/api/v1/profiles \
  -H "Content-Type: application/json" \
  -d '{"niche": "Tech & AI Lifestyle", "tone": "witty"}'

# Generate content ideas
curl -X POST http://localhost:3000/api/v1/content/ideas \
  -H "Content-Type: application/json" \
  -d '{"profileId": "your-profile-id", "count": 3}'

# Run full daily pipeline
curl -X POST http://localhost:3000/api/v1/pipeline/daily \
  -H "Content-Type: application/json" \
  -d '{"profileId": "your-profile-id"}'

# Generate example output (no profile needed)
curl -X POST http://localhost:3000/api/v1/pipeline/example
```

---

## Project Structure

```
ai-influencer-agent/
├── src/
│   ├── core/                          # Shared infrastructure
│   │   ├── config.ts                  # Environment configuration
│   │   ├── database.ts                # SQLite database + schema
│   │   ├── logger.ts                  # Winston structured logging
│   │   ├── openai-client.ts           # OpenAI API wrapper + mock mode
│   │   └── types.ts                   # TypeScript type definitions
│   │
│   ├── agents/                        # AI Agent modules
│   │   ├── personality/               # Profile & brand identity
│   │   │   ├── personality-engine.ts
│   │   │   └── index.ts
│   │   ├── content/                   # Content generation
│   │   │   ├── content-agent.ts
│   │   │   └── index.ts
│   │   ├── visual/                    # Image prompt generation
│   │   │   ├── visual-agent.ts
│   │   │   └── index.ts
│   │   ├── trend/                     # Trend research
│   │   │   ├── trend-agent.ts
│   │   │   └── index.ts
│   │   ├── growth/                    # Growth & engagement
│   │   │   ├── growth-agent.ts
│   │   │   └── index.ts
│   │   └── monetization/              # Revenue strategies
│   │       ├── monetization-agent.ts
│   │       └── index.ts
│   │
│   ├── automation/                    # Workflow automation
│   │   ├── automation-flow.ts         # Workflow definitions
│   │   ├── scheduler.ts              # Cron job scheduler
│   │   └── index.ts
│   │
│   ├── api/                           # REST API
│   │   ├── routes.ts                  # All API endpoints
│   │   ├── server.ts                  # Express server setup
│   │   └── index.ts
│   │
│   ├── cli/                           # CLI interface
│   │   └── index.ts                   # Commander.js CLI
│   │
│   ├── orchestrator.ts                # Agent coordinator
│   └── index.ts                       # Main entry point
│
├── docs/                              # Documentation
│   ├── ARCHITECTURE.md                # System architecture
│   ├── API.md                         # API reference
│   └── EXAMPLE_DAILY_OUTPUT.md        # Example output
│
├── data/                              # SQLite database (auto-created)
├── logs/                              # Log files (auto-created)
├── .env.example                       # Environment template
├── .eslintrc.json                     # ESLint config
├── jest.config.js                     # Jest test config
├── tsconfig.json                      # TypeScript config
└── package.json                       # Dependencies & scripts
```

---

## Tech Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Runtime** | Node.js 22+ | Server-side JavaScript |
| **Language** | TypeScript 5.x | Type safety |
| **AI Engine** | OpenAI GPT-4 | Content generation |
| **API** | Express.js 4.x | REST API |
| **Database** | SQLite (better-sqlite3) | Zero-config local storage |
| **CLI** | Commander.js | Command-line interface |
| **Scheduler** | node-cron | Automated jobs |
| **Logger** | Winston | Structured logging |

---

## Mock Mode

The system works **without an OpenAI API key** using built-in mock responses. This is perfect for:
- Testing the system architecture
- Understanding the data flow
- Developing integrations
- Demo purposes

To enable real AI generation, add your OpenAI API key to `.env`:
```
OPENAI_API_KEY=sk-your-key-here
```

---

## API Endpoints Summary

| Method | Endpoint | Agent | Description |
|--------|----------|-------|-------------|
| GET | `/health` | — | Health check |
| POST | `/profiles` | Personality | Create profile |
| GET | `/profiles` | Personality | List profiles |
| GET | `/profiles/:id` | Personality | Get profile |
| POST | `/content/ideas` | Content | Generate ideas |
| POST | `/content/caption` | Content | Generate caption |
| POST | `/content/reel-script` | Content | Generate reel script |
| POST | `/content/carousel` | Content | Generate carousel |
| POST | `/content/hashtags` | Content | Generate hashtags |
| POST | `/content/viral-hooks` | Content | Generate viral hooks |
| POST | `/visual/image-prompt` | Visual | Generate image prompt |
| POST | `/visual/reel-background` | Visual | Generate background |
| POST | `/visual/look-suggestions` | Visual | Generate looks |
| GET | `/visual/consistency-sheet/:id` | Visual | Get consistency sheet |
| POST | `/trends/report` | Trend | Generate trend report |
| POST | `/trends/topics` | Trend | Find trending topics |
| POST | `/trends/competitor` | Trend | Analyze competitor |
| POST | `/trends/remix` | Trend | Suggest remixes |
| POST | `/growth/weekly-plan` | Growth | Generate growth plan |
| POST | `/growth/comment-replies` | Growth | Generate replies |
| POST | `/growth/dm-scripts` | Growth | Generate DM scripts |
| POST | `/growth/cta-strategy` | Growth | Generate CTA strategy |
| POST | `/growth/viral-roadmap` | Growth | Generate roadmap |
| POST | `/monetization/full-strategy` | Monetization | Full strategy |
| POST | `/monetization/brand-pitch` | Monetization | Brand pitch |
| GET | `/automation/workflows` | Automation | List workflows |
| GET | `/automation/diagram` | Automation | Workflow diagram |
| POST | `/pipeline/daily` | Orchestrator | Run daily pipeline |
| POST | `/pipeline/example` | Orchestrator | Example output |

---

## Automation Workflow Diagram

```
┌─────────────┐    ┌──────────────┐    ┌─────────────────┐
│  SCHEDULER  │───▶│ TREND AGENT  │───▶│ CONTENT AGENT   │
│ (node-cron) │    │ (7:00 AM)    │    │ (8:00 AM)       │
└──────┬──────┘    └──────────────┘    └────────┬────────┘
       │                                         │
       │           ┌──────────────┐              │
       │           │ VISUAL AGENT │◀─────────────┘
       │           │ (prompts)    │
       │           └──────┬───────┘
       │                  │
       │           ┌──────▼───────┐    ┌─────────────────┐
       │           │   DATABASE   │───▶│  GOOGLE SHEETS  │
       │           │  (SQLite)    │    │  (Calendar)     │
       │           └──────┬───────┘    └─────────────────┘
       │                  │
       │           ┌──────▼───────┐    ┌─────────────────┐
       ├──────────▶│   POSTING    │───▶│  INSTAGRAM API  │
       │           │  SCHEDULER   │    │  TIKTOK API     │
       │           └──────────────┘    │  YOUTUBE API    │
       │                               └─────────────────┘
       │  Every 30 min:
       │           ┌──────────────┐    ┌─────────────────┐
       └──────────▶│   GROWTH     │───▶│  ENGAGEMENT     │
                   │   AGENT      │    │  (Auto-reply)   │
                   └──────────────┘    └─────────────────┘
```

---

## License

MIT

# AI Influencer Agent System — API Reference

Base URL: `http://localhost:3000/api/v1`

## Health Check

```
GET /health
```

Response:
```json
{ "status": "ok", "timestamp": "2026-02-16T08:00:00.000Z", "version": "1.0.0" }
```

---

## Personality Engine

### Create Profile
```
POST /profiles
Content-Type: application/json

{
  "niche": "Tech & AI Lifestyle",
  "tone": "witty",
  "platforms": ["instagram", "youtube_shorts", "tiktok"],
  "additionalContext": "Focus on making AI accessible for young professionals"
}
```

### List Profiles
```
GET /profiles
```

### Get Profile
```
GET /profiles/:id
```

### Delete Profile
```
DELETE /profiles/:id
```

---

## Content Agent

### Generate Content Ideas
```
POST /content/ideas
Content-Type: application/json

{
  "profileId": "uuid-here",
  "count": 3,
  "platform": "instagram"
}
```

### Generate Caption
```
POST /content/caption
Content-Type: application/json

{
  "profileId": "uuid-here",
  "contentIdea": {
    "id": "idea-uuid",
    "title": "5 AI Tools That Changed My Life",
    "format": "single_image",
    "platform": "instagram",
    "hook": "I replaced 12 apps with just 3 AI tools",
    "outline": "Showcase top AI tools with before/after results"
  }
}
```

### Generate Reel Script
```
POST /content/reel-script
Content-Type: application/json

{
  "profileId": "uuid-here",
  "contentIdea": { ... },
  "duration": 30
}
```

### Generate Carousel
```
POST /content/carousel
Content-Type: application/json

{
  "profileId": "uuid-here",
  "contentIdea": { ... },
  "slideCount": 7
}
```

### Generate Hashtags
```
POST /content/hashtags
Content-Type: application/json

{
  "profileId": "uuid-here",
  "topic": "AI productivity tools",
  "count": 20
}
```

### Generate Viral Hooks
```
POST /content/viral-hooks
Content-Type: application/json

{
  "profileId": "uuid-here",
  "topic": "AI replacing traditional workflows",
  "count": 5
}
```

---

## Visual Agent

### Generate Image Prompt
```
POST /visual/image-prompt
Content-Type: application/json

{
  "profileId": "uuid-here",
  "contentIdea": { ... },
  "context": "For a tech review post"
}
```

### Generate Reel Background
```
POST /visual/reel-background
Content-Type: application/json

{
  "profileId": "uuid-here",
  "scene": "Futuristic home office with holographic displays"
}
```

### Generate Look Suggestions
```
POST /visual/look-suggestions
Content-Type: application/json

{
  "profileId": "uuid-here",
  "occasion": "Tech conference keynote",
  "count": 3
}
```

### Get Consistency Sheet
```
GET /visual/consistency-sheet/:profileId
```

---

## Trend Agent

### Generate Trend Report
```
POST /trends/report
Content-Type: application/json

{ "profileId": "uuid-here" }
```

### Find Trending Topics
```
POST /trends/topics
Content-Type: application/json

{
  "profileId": "uuid-here",
  "platform": "tiktok",
  "count": 5
}
```

### Analyze Competitor
```
POST /trends/competitor
Content-Type: application/json

{
  "profileId": "uuid-here",
  "competitorName": "@tech_guru",
  "platform": "instagram"
}
```

### Suggest Remix Strategies
```
POST /trends/remix
Content-Type: application/json

{
  "profileId": "uuid-here",
  "trendingFormat": "Get Ready With Me",
  "count": 3
}
```

---

## Growth Agent

### Generate Weekly Plan
```
POST /growth/weekly-plan
Content-Type: application/json

{
  "profileId": "uuid-here",
  "weekNumber": 1,
  "currentFollowers": 5000
}
```

### Generate Comment Replies
```
POST /growth/comment-replies
Content-Type: application/json

{ "profileId": "uuid-here" }
```

### Generate DM Scripts
```
POST /growth/dm-scripts
Content-Type: application/json

{ "profileId": "uuid-here" }
```

### Generate CTA Strategy
```
POST /growth/cta-strategy
Content-Type: application/json

{ "profileId": "uuid-here" }
```

### Generate Viral Roadmap
```
POST /growth/viral-roadmap
Content-Type: application/json

{
  "profileId": "uuid-here",
  "weeks": 4
}
```

---

## Monetization Agent

### Generate Full Strategy
```
POST /monetization/full-strategy
Content-Type: application/json

{
  "profileId": "uuid-here",
  "followerCount": 50000
}
```

### Generate Brand Pitch
```
POST /monetization/brand-pitch
Content-Type: application/json

{
  "profileId": "uuid-here",
  "followerCount": 50000
}
```

---

## Automation

### List Workflows
```
GET /automation/workflows
```

### Get Workflow Diagram
```
GET /automation/diagram
```

---

## Pipeline (Orchestrator)

### Run Daily Pipeline
```
POST /pipeline/daily
Content-Type: application/json

{ "profileId": "uuid-here" }
```

### Generate Example Output
```
POST /pipeline/example
```

### Get Recent Plans
```
GET /pipeline/plans/:profileId
```

---

## Response Format

All responses follow this structure:

```json
{
  "success": true,
  "data": { ... },
  "timestamp": "2026-02-16T08:00:00.000Z",
  "agentName": "ContentAgent"
}
```

Error responses:

```json
{
  "success": false,
  "error": "Error message",
  "timestamp": "2026-02-16T08:00:00.000Z",
  "agentName": "ContentAgent"
}
```

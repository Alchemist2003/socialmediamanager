# Social Media Manager v2

End-to-end social content pipeline built with Next.js + MongoDB + n8n.

This app supports:

- AI-assisted post generation via n8n workflows
- Human review and approval/rejection
- Immediate posting or delayed scheduled posting
- Multi-platform account management (LinkedIn, Instagram, Facebook)
- Batch post tracking and retry
- Duplicate-content protection at webhook ingest
- Context-aware generation to reduce repeated same-news outputs

## Table of Contents

1. Architecture Overview
2. Tech Stack
3. Directory Map
4. Environment Variables
5. Local Setup (macOS)
6. Running Services
7. Authentication Flow
8. Content Generation Flow
9. Webhook Ingestion Flow
10. Review + Post Now Flow
11. Scheduling Flow
12. Scheduler Runner Logic
13. Duplicate Prevention Strategy
14. n8n Integration Details
15. API Reference
16. Data Models
17. Operational Commands
18. Troubleshooting
19. Security Hardening Recommendations
20. Production Notes

## 1) Architecture Overview

High-level flow:

1. User authenticates in app.
2. User requests post generation from dashboard.
3. Backend route triggers n8n webhook.
4. n8n generates post content and calls app webhook endpoint.
5. App stores generated content as pending post.
6. User reviews and approves/rejects.
7. Approved posts can be posted now or scheduled.
8. Scheduler process picks active schedules and posts to platform workflows.

Core components:

- Next.js App Router frontend + backend APIs
- MongoDB for app state
- n8n for content and posting workflows
- Separate scheduler process for deferred posting

## 2) Tech Stack

- Next.js 15
- React 19
- Mongoose 8
- NextAuth 4
- JWT (custom utility for API auth on some routes)
- Axios + Fetch
- node-cron dependency present (current scheduler runner uses setInterval)

## 3) Directory Map

Important paths:

- src/app/api/auth/\*: auth endpoints
- src/app/api/dashboard/generatepost/route.js: generation trigger
- src/app/api/dashboard/post-webhook/route.js: n8n inbound generated content
- src/app/api/dashboard/reviewpost/route.js: review and post-now backend
- src/app/api/dashboard/schedulepost/route.js: schedule creation
- src/app/api/dashboard/schedulepost/get/route.js: schedule listing
- src/app/api/dashboard/schedulepost/approved/route.js: approved posts list
- src/app/api/dashboard/generation-context/route.js: recent context for anti-duplication
- src/config/n8n.js: n8n endpoint configuration
- src/models/\*: mongoose schemas
- schedulerRunner.js: standalone scheduler worker

## 4) Environment Variables

Create/update .env.local with these keys:

- MONGODB_URI
- JWT_SECRET
- NEXTAUTH_SECRET
- NEXTAUTH_URL
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET

n8n endpoint keys used by app:

- N8N_WEBHOOK_LINKEDIN
- N8N_WEBHOOK_INSTAGRAM
- N8N_WEBHOOK_FACEBOOK
- N8N_WEBHOOK_LINKEDIN_WITH_LOGO
- N8N_WEBHOOK_LINKEDIN_WITHOUT_LOGO
- N8N_WEBHOOK_LINKEDIN_MULTIPOST
- N8N_WEBHOOK_LINKEDIN_MULTIPOST_WITH_LOGO
- N8N_WEBHOOK_INSTAGRAM_GENERATION
- N8N_WEBHOOK_FACEBOOK_GENERATION
- N8N_WEBHOOK_FACEBOOK_WITH_URL
- N8N_WEBHOOK_CONTACT_FORM
- N8N_WEBHOOK_VALIDATE_LOGO
- N8N_WEBHOOK_INSTAGRAM_ALT
- N8N_WEBHOOK_LINKEDIN_TEST

Frontend-readable mirrors (where needed):

- NEXT_PUBLIC_N8N_WEBHOOK_LINKEDIN_WITH_LOGO
- NEXT_PUBLIC_N8N_WEBHOOK_LINKEDIN_WITHOUT_LOGO
- NEXT_PUBLIC_N8N_WEBHOOK_LINKEDIN_MULTIPOST
- NEXT_PUBLIC_N8N_WEBHOOK_LINKEDIN_MULTIPOST_WITH_LOGO
- NEXT_PUBLIC_N8N_WEBHOOK_INSTAGRAM_GENERATION
- NEXT_PUBLIC_N8N_WEBHOOK_FACEBOOK_GENERATION
- NEXT_PUBLIC_N8N_WEBHOOK_FACEBOOK_WITH_URL
- NEXT_PUBLIC_N8N_WEBHOOK_CONTACT_FORM
- NEXT_PUBLIC_N8N_WEBHOOK_VALIDATE_LOGO

## 5) Local Setup (macOS)

1. Install Node.js 20+.
2. Install MongoDB Community.
3. Clone repo and install dependencies:

   npm install

4. Ensure MongoDB is running:

   brew services start mongodb-community

5. Update .env.local.

6. Build once to validate:

   npm run build

## 6) Running Services

Run app on port 5003:

- Dev mode:

  npm run dev -- -p 5003

- Production mode:

  npm run build
  npm start -- -p 5003

Run scheduler worker in a second terminal:

- npm run scheduler

Why separate worker:

- Next server handles requests.
- Scheduler worker handles time-based posting loops.

## 7) Authentication Flow

Auth includes:

- Credentials login/signup
- Google OAuth via NextAuth

Main auth route:

- src/app/api/auth/[...nextauth]/route.js

Some dashboard APIs use Bearer token parsing through src/lib/jwt.ts.

## 8) Content Generation Flow

Entry API:

- POST src/app/api/dashboard/generatepost/route.js

Input:

- platform
- topic
- logoUrl (optional)
- postCount
- imageUrl (optional)

What route does:

1. Validates user token.
2. Loads recent user posts for platform (last 24h, up to 10).
3. Builds generationContext object with recent text previews.
4. Sends generationContext + request payload to n8n webhook.
5. For multi-post requests, creates PostBatch tracking document.

Goal of generationContext:

- Give n8n/AI enough prior context to avoid repeating same-news framing.

## 9) Webhook Ingestion Flow

Inbound API for n8n:

- POST src/app/api/dashboard/post-webhook/route.js

Expected payload fields:

- userId
- platform
- topic
- approvalId
- postText
- imageFileName
- image_url
- htmlMessage
- n8nApiKey
- batchId

What happens:

1. Validates required fields.
2. Normalizes post text and computes SHA256 hash.
3. Checks for duplicate content for same user+platform in last 24h.
4. If duplicate found, returns 409.
5. If unique, stores Post with status pending.
6. Updates PostBatch counters if batchId exists.
7. Triggers batch retry webhook if expected posts are missing.

## 10) Review + Post Now Flow

Review APIs:

- GET review pending posts
- PATCH approve/reject
- POST post-now for immediate publish

Post-now behavior:

- Chooses user connected social account
- Calls platform posting webhook
- Marks post status posted on success

## 11) Scheduling Flow

Schedule creation API:

- POST src/app/api/dashboard/schedulepost/route.js

Validation done:

1. User token valid.
2. postIds exist.
3. Every post belongs to user.
4. Every post is approved.
5. Every post matches selected platform.
6. socialAccountId belongs to same user and platform.

Stored schedule fields:

- userId
- socialAccountId
- platform
- postIds
- postsPerSchedule
- frequency
- startDate
- nextRun
- currentIndex
- totalPosts
- status

## 12) Scheduler Runner Logic

Worker file:

- schedulerRunner.js

Run interval:

- every 60 seconds

Safety and behavior:

1. isRunning lock prevents overlapping execution.
2. Fetches active schedules with nextRun <= now.
3. Sends up to postsPerSchedule posts per run.
4. Advances currentIndex only after successful send.
5. On failure, breaks and retries same post next cycle.
6. Marks schedule completed only when all posts processed.
7. Updates nextRun based on frequency.

This avoids silent skips and preserves ordering.

## 13) Duplicate Prevention Strategy

Implemented protections:

1. Reactive guard at webhook ingest:
   - content hash + 24h window + 409 conflict on duplicate.

2. Proactive guard at generation trigger:
   - Sends recentPosts context to n8n so generation can avoid similarity.

Recommended n8n prompt rule:

- Never generate output semantically similar to recentPosts.
- If close match is detected, regenerate with a different source angle and hook.

## 14) n8n Integration Details

If n8n runs in Docker on same Mac:

- For n8n to reach this app, use:
  http://host.docker.internal:5003/api/dashboard/post-webhook

If host.docker.internal is unavailable in your container runtime:

- Use docker bridge gateway from inspect:
  http://172.17.0.1:5003/api/dashboard/post-webhook

When to use ngrok:

- Only when caller is external to your laptop.

## 15) API Reference

Auth:

- /api/auth/[...nextauth]
- /api/auth/signup
- /api/auth/credentials-signin

Dashboard APIs:

- POST /api/dashboard/generatepost
- GET/POST/PATCH /api/dashboard/reviewpost
- POST /api/dashboard/post-webhook
- POST /api/dashboard/schedulepost
- GET /api/dashboard/schedulepost/get
- GET /api/dashboard/schedulepost/approved
- GET /api/dashboard/generation-context?platform=linkedin&limit=10&windowHours=24
- GET/POST /api/dashboard/accounts
- GET /api/dashboard/posthistory
- GET /api/dashboard/postedposts
- GET /api/dashboard/rejectedposts

## 16) Data Models

Post:

- user, platform, topic, approvalId, postText
- imageFileName, imageUrl, htmlMessage
- status: pending | approved | rejected | posted
- n8nApiKey, batchId, postedAt, contentHash
- timestamps

PostBatch:

- userId, platform, topic
- postCountRequested, postCountReceived
- batchId, status, retryScheduled, createdAt

PostSchedule:

- userId, socialAccountId, platform
- postIds, postsPerSchedule, frequency
- startDate, nextRun, currentIndex, totalPosts, status

SocialAccount:

- userId, platform, accountName
- apiKey, nodeId, logoUrl, createdAt

User:

- name, email, password
- role, credits, connectedAccounts

## 17) Operational Commands

Install:

- npm install

Build:

- npm run build

Run app:

- npm start -- -p 5003

Run scheduler:

- npm run scheduler

Lint:

- npm run lint

## 18) Troubleshooting

Issue: n8n webhook not reaching app

- Verify URL host from n8n container perspective.
- Check app is on port 5003.
- Confirm route responds with 200/400/401 instead of DNS failure.

Issue: repeated same post content

- Ensure webhook duplicate guard is active.
- Ensure generationContext is included in n8n prompt logic.
- Add n8n retry branch when API returns 409 duplicate.

Issue: scheduled posts not posting

- Confirm scheduler process is running.
- Check schedules are active and nextRun <= now.
- Verify social account credentials exist for user + platform.

Issue: scheduler says no active schedules

- Check startDate/nextRun timezone from UI input.

## 19) Security Hardening Recommendations

Recommended next improvements:

1. Add shared secret header validation for /api/dashboard/post-webhook.
2. Rotate all secrets and never commit them.
3. Add request schema validation (zod/joi) for all API payloads.
4. Add rate limits for webhook endpoints.
5. Add audit logging for schedule execution outcomes.

## 20) Production Notes

1. Run Next app and scheduler as separate managed services.
2. Use process manager (PM2/systemd/Kubernetes) for scheduler uptime.
3. Move from in-memory setInterval-only assumptions to durable queue/worker for scale.
4. Move retry scheduling from setTimeout to persistent job queue for crash safety.

---

If you change n8n workflows, keep this rule stable:

- Outbound generation calls should include generationContext.
- Inbound generated content should always hit post-webhook.
- Scheduler should only post approved content and never skip failed sends.

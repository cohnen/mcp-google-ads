# Zoho MCP Integration Project

## Objective
Figure out how to connect OpenClaw subagents to Zoho Bigin/CRM via MCP for Paco and Rai.

## Context
- Zoho MCP exists: https://www.zoho.com/mcp/
- Official analytics MCP server: `zohoanalytics/mcp-server`
- 500+ integrations mentioned including Bigin, Zoho CRM, Books
- Currently only Analytics MCP server is public (Beta)

## Research Tasks
1. Find if Bigin/CRM MCP servers exist (public repos, Zoho roadmap, announcements)
2. Analyze the Analytics MCP as reference implementation
3. Design auth strategy (OAuth2 flow, refresh tokens, org IDs)
4. Map Bigin API endpoints to potential MCP tools
5. Prototype direct API integration if MCP not available
6. Document integration pattern for OpenClaw subagents

## Deliverables
1. Research report on Zoho Bigin/CRM MCP availability
2. Auth setup guide (OAuth app, refresh tokens, org config)
3. Tool mapping for Bigin operations (leads, contacts, deals)
4. Sample OpenCode/OpenClaw integration code
5. Recommendation: wait for official MCP vs build direct API wrapper

## Models Available in OpenCode
- gemini-3.1-pro-preview (confirmed by user)
- opencode/big-pickle (GPT-5 class, free)
- moonshotai/kimi-k2.5
- glm-5-free

## Zoho Bigin Context
Paco uses Bigin for lead management. Need operations:
- Get leads, Create leads, Update lead status, Get contacts, Create deals/opportunities
- Sync with Telegram notifications

## API Credentials Needed
- Go to https://api-console.zoho.com/
- Create Self-Client app
- Enable Bigin API scope
- Generate refresh token
- Test with US region: https://accounts.zoho.com
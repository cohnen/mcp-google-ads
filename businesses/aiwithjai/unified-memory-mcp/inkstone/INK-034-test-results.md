# INK-034: End-to-End Gemini Live Test Results
**Date:** 2026-05-17T10:36:51.129Z
**Status:** PARTIAL — needs endpoint fixes + billing check

## Test Results

| # | Test | Result | Notes |
|---|------|--------|-------|
| 1 | List corpora (GET /corpora) | **PASS** | 1 corpus found: `clawdwikimemoryv1-2hbabdtheg1s` |
| 2 | Get corpus detail | **PASS** | Created 2026-05-10, display: `clawd-wiki-memory-v1` |
| 3 | API connectivity (GET /models) | **PASS** | 50 models available |
| 4 | List documents (GET /corpora/{id}/documents) | **FAIL (404)** | Endpoint returns 404 |
| 5 | Create document (POST /corpora/{id}/documents) | **FAIL (404)** | All document sub-resource ops return 404 |
| 6 | Query corpus (POST /corpora/{id}:query) | **FAIL (404)** | "Method not found" |
| 7 | Generate content (rate limit check) | **FAIL (429)** | Quota exceeded — billing issue |

## Root Causes

### 1. Wrong API Endpoint Paths (client.ts)
The code uses `/file_search_stores` but Gemini API uses `/corpora`:
- Code: `/file_search_stores/{store}/files` → Should be: `/corpora/{corpus}/documents`
- Code: `/file_search_stores/{store}:query` → Should be: `/corpora/{corpus}:query`
- The corpus exists but document CRUD and query operations return 404
- **Likely cause:** The Gemini Semantic Retrieval API requires a **paid plan** or specific API enablement

### 2. API Key Quota Exceeded (429)
- Generate content endpoint returns 429 "You exceeded your current quota"
- May need billing enabled or plan upgrade on the Google AI project
- Rate limit check: https://ai.dev/rate-limit

## Recommended Fixes

1. **Fix client.ts endpoints:**
   ```
   listStores: () => "/corpora"
   createStore: (name) => POST /corpora with { displayName: name }
   listFiles: (store) => GET /corpora/{store}/documents
   importFile: (store) => POST /corpora/{store}/documents
   search: (store) => POST /corpora/{store}:query
   ```

2. **Check billing:** Verify the Google AI project has billing enabled for Semantic Retrieval API

3. **Verify API enablement:** The corpus was created but document operations fail — may need Gemini API Advanced tier

## What Works
- API key is valid (reads corpora, lists models)
- Corpus exists and is accessible
- Inkstone DB is healthy (241KB at ~/.inkstone/inkstone.db)

## What's Blocked
- Document upload/search requires fixing endpoint paths AND resolving 429 quota
- **Needs Jai:** Check billing on Google AI project, may need plan upgrade

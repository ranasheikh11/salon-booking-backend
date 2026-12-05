# backend/AGENTS.md — Backend API, Validation & Error Standards

Follow all root `../AGENTS.md` rules plus these backend-specific guarantees:

1. **Every File <= 120 Lines:**
   - Every `.js` file under `src/` MUST be 120 lines or fewer. Split large services into `<feature>.helper.js` or `<feature>.mapper.js`.

2. **Mandatory Validation on Every Endpoint:**
   - Bind `validate(schema)` middleware on every route accepting `body`, `params`, or `query`.
   - Validate MongoDB ObjectIds (`^[0-9a-fA-F]{24}$`), Bangladeshi phone numbers (`^01[3-9]\d{8}$`), positive prices/durations, and enum values strictly via Zod.

3. **Clear, Actionable Error Responses:**
   - All errors pass through `error.middleware.js` and return a consistent JSON shape:
     ```json
     {
       "success": false,
       "statusCode": 400,
       "message": "Clear human-readable reason explaining what went wrong",
       "errors": [{ "field": "customerPhone", "message": "Exact field error" }]
     }
     ```
   - Never leak raw stack traces in production; always return exact field-level Zod errors, duplicate-field conflict reasons (`409`), invalid ID notices (`400`), auth failures (`401`), and missing resource notices (`404`).

4. **Clean Separation of Concerns:**
   - `routes` -> middlewares (`auth`, `validate`, `rateLimit`) -> `controller` (thin, `catchAsync` + `apiResponse`) -> `service` (business logic + Socket.IO + FCM) -> `model` (Mongoose schema only).

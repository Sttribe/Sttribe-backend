# Bugs and Issues Documentation

This document lists all known bugs, issues, and areas for improvement in the STTribe backend codebase.

## 🔴 Critical Issues (High Priority)

### 1. **Hardcoded API Credentials**
**Location**: `functions/routes.ts` (lines 219-220), `functions/razorpay.ts` (lines 6-7)

**Issue**: API credentials are hardcoded in the source code instead of using environment variables.

```typescript
// BAD - Hardcoded credentials
memberid: 'AP450845',
pin: 'FC1E05A0F0',

// BAD - Hardcoded Razorpay keys as fallback
key_id: process.env.RAZORPAY_LIVE_KEY_ID || "rzp_live_RPrSOy1pADkWRe",
key_secret: process.env.RAZORPAY_LIVE_KEY_SECRET || "oinYwVJhGoIbriy4ToOjc6iw"
```

**Fix**: Remove hardcoded values and ensure environment variables are required:
```typescript
// GOOD
if (!process.env.CYRUS_MEMBER_ID || !process.env.CYRUS_PIN) {
  throw new Error('Cyrus API credentials not configured');
}
memberid: process.env.CYRUS_MEMBER_ID,
pin: process.env.CYRUS_PIN,
```

**Impact**: Security risk - credentials exposed in version control.

---

### 2. **Hardcoded Circle Value in Recharge**
**Location**: `functions/routes.ts` (line 223)

**Issue**: Circle is hardcoded to '1' instead of using the provided value.

```typescript
// BAD
circle: '1',  // Hardcoded

// Should be:
circle: circle || req.body.circle || '1',
```

**Impact**: All recharges use the same circle, causing incorrect recharges.

---

### 3. **Typo in Health Check Endpoint**
**Location**: `functions/src/index.ts` (line 21)

**Issue**: Typo in health check response message.

```typescript
// BAD
res.send("Heal`th check OK!");

// GOOD
res.send("Health check OK!");
```

**Impact**: Minor - cosmetic issue only.

---

### 4. **Missing Authentication on Sensitive Endpoints**
**Location**: Multiple endpoints

**Issue**: Some endpoints that should require authentication don't have it:
- `POST /api/recharge-plans` - Should require admin auth
- `POST /api/ott-services` - Should require admin auth
- `POST /api/razorpay/verify` - Should verify payment signature more strictly

**Impact**: Security risk - unauthorized access possible.

---

## 🟡 Medium Priority Issues

### 5. **Excessive Use of `any` Type**
**Location**: Throughout `functions/routes.ts`

**Issue**: TypeScript `any` type is used extensively, reducing type safety.

**Examples**:
- Line 50: `catch (error: any)`
- Line 237: `[key: string]: any`
- Line 685: `reduce((acc: any[], tribe: any) =>`

**Fix**: Use proper types:
```typescript
// BAD
catch (error: any)

// GOOD
catch (error: unknown) {
  if (error instanceof Error) {
    // handle error
  }
}
```

**Impact**: Reduced type safety, potential runtime errors.

---

### 6. **Duplicate Route Definitions**
**Location**: `functions/routes.ts`

**Issue**: Some routes are defined multiple times:
- `GET /api/auth/profile` - Defined at lines 391 and 558
- `GET /api/payment-methods` - Defined at lines 2948 and 3025
- `GET /api/tribes/:id/chat` - Defined at lines 2372 and 3038
- `POST /api/tribes/:id/chat` - Defined at lines 2398 and 3049
- `PUT /api/subscriptions/:id/split` - Defined at lines 1651 and 1936

**Impact**: Confusion about which handler is used, potential bugs.

**Fix**: Remove duplicate definitions, consolidate logic.

---

### 7. **Large Monolithic Routes File**
**Location**: `functions/routes.ts` (5299 lines)

**Issue**: All routes are in a single 5000+ line file, making it hard to maintain.

**Fix**: Split into modular route files:
```
functions/
├── routes/
│   ├── index.ts          # Main router
│   ├── auth.ts           # Authentication routes
│   ├── tribes.ts         # Tribe routes
│   ├── subscriptions.ts  # Subscription routes
│   ├── payments.ts       # Payment routes
│   ├── recharge.ts       # Recharge routes
│   └── ...
```

**Impact**: Poor maintainability, difficult to navigate.

---

### 8. **Inconsistent Error Response Format**
**Location**: Throughout `functions/routes.ts`

**Issue**: Error responses use different formats:
- Some return `{ message: "..." }`
- Some return `{ success: false, message: "..." }`
- Some return `{ error: "..." }`

**Fix**: Standardize error response format:
```typescript
{
  success: false,
  message: "Error message",
  error?: "Detailed error",
  code?: "ERROR_CODE"
}
```

**Impact**: Frontend must handle multiple error formats.

---

### 9. **Missing Input Validation**
**Location**: Multiple endpoints

**Issue**: Many endpoints don't validate input properly:
- No email format validation
- No phone number format validation
- No amount validation (negative numbers, etc.)
- No UUID validation for IDs

**Fix**: Use Zod schemas for validation:
```typescript
import { z } from 'zod';

const createTribeSchema = z.object({
  name: z.string().min(1).max(255),
  description: z.string().max(1000).optional(),
});
```

**Impact**: Invalid data can be stored, causing bugs.

---

### 10. **Console.log Statements in Production Code**
**Location**: Throughout `functions/routes.ts`

**Issue**: Many `console.log` statements left in production code (49+ instances).

**Examples**:
- Line 141-144: Debug logs for mobile recharge
- Line 243-246: Debug logs for OTT recharge
- Line 320-331: Auth sync logs
- Line 642-656: Tribe fetching logs

**Fix**: Use proper logging library (e.g., Winston) with log levels:
```typescript
import logger from './logger';

logger.debug('Mobile Recharge API Response:', apiData);
logger.info('User authenticated:', userId);
logger.error('Payment failed:', error);
```

**Impact**: Performance impact, log noise, potential information leakage.

---

### 11. **Duplicate Tribe Migration Logic**
**Location**: `functions/routes.ts` (lines 316-388, 637-700)

**Issue**: Tribe membership migration logic is duplicated in multiple places.

**Fix**: Extract to a shared function:
```typescript
async function migratePlaceholderUser(uid: string, email: string) {
  // Migration logic here
}
```

**Impact**: Code duplication, harder to maintain.

---

### 12. **Missing Error Handling in Async Operations**
**Location**: Multiple locations

**Issue**: Some async operations don't have proper error handling:
- Line 234: Dynamic import of node-fetch without error handling
- Line 3157: Firestore operations without try-catch
- Line 3265: JSON.parse without error handling

**Fix**: Add proper error handling:
```typescript
try {
  const platforms = JSON.parse(platformIds);
} catch (error) {
  return res.status(400).json({ message: 'Invalid JSON in platformIds' });
}
```

**Impact**: Unhandled errors can crash the function.

---

### 13. **Commented Out Code Blocks**
**Location**: `functions/routes.ts` (lines 442-496, and others)

**Issue**: Large blocks of commented code should be removed or implemented.

**Impact**: Code clutter, confusion about intended functionality.

---

### 14. **Hardcoded Private Key in firebase.ts**
**Location**: `functions/firebase.ts` (visible in grep results)

**Issue**: Firebase private key appears to be hardcoded (truncated in grep).

**Fix**: Use environment variables or Firebase service account file.

**Impact**: Security risk.

---

## 🟢 Low Priority Issues

### 15. **Inconsistent Naming Conventions**
**Location**: Throughout codebase

**Issue**: Mix of camelCase and snake_case:
- `userId` vs `user_id`
- `tribeId` vs `tribe_id`
- `ApiTransID` vs `apiTransId`

**Fix**: Standardize on camelCase for JavaScript/TypeScript.

---

### 16. **Missing JSDoc Comments**
**Location**: Throughout codebase

**Issue**: Functions and endpoints lack documentation comments.

**Fix**: Add JSDoc comments:
```typescript
/**
 * Creates a new tribe for the authenticated user
 * @param req - Express request with tribe data in body
 * @param res - Express response
 * @returns Created tribe object
 */
```

---

### 17. **Unused Imports**
**Location**: Multiple files

**Issue**: Some imports are not used (e.g., commented out database code).

**Fix**: Remove unused imports or implement the code.

---

### 18. **Missing Rate Limiting**
**Location**: All endpoints

**Issue**: No rate limiting on API endpoints.

**Fix**: Add rate limiting middleware:
```typescript
import rateLimit from 'express-rate-limit';

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
```

**Impact**: Vulnerable to abuse/DoS attacks.

---

### 19. **No Request Timeout**
**Location**: All endpoints

**Issue**: Long-running requests can hang indefinitely.

**Fix**: Add request timeout middleware.

---

### 20. **Missing CORS Configuration**
**Location**: `functions/src/index.ts` (line 12)

**Issue**: CORS is enabled for all origins without restrictions.

**Fix**: Configure CORS properly:
```typescript
app.use(cors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true
}));
```

**Impact**: Security risk - allows requests from any origin.

---

### 21. **Database Connection Code Commented Out**
**Location**: `functions/db.ts`

**Issue**: Database connection code is completely commented out, suggesting incomplete migration.

**Fix**: Either implement Firestore fully or restore database connection.

---

### 22. **Missing Input Sanitization**
**Location**: All endpoints accepting user input

**Issue**: No sanitization of user input to prevent XSS or injection attacks.

**Fix**: Add input sanitization library (e.g., DOMPurify, validator.js).

---

### 23. **Inconsistent Date Handling**
**Location**: Multiple locations

**Issue**: Mix of `new Date()`, ISO strings, and timestamps.

**Fix**: Standardize on ISO 8601 strings or Date objects consistently.

---

### 24. **Missing Transaction Support**
**Location**: Payment and subscription creation

**Issue**: Multiple database operations not wrapped in transactions.

**Fix**: Use Firestore transactions for atomic operations.

---

### 25. **No Request ID/Correlation ID**
**Location**: All endpoints

**Issue**: No request tracking for debugging distributed systems.

**Fix**: Add request ID middleware:
```typescript
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader('X-Request-ID', req.id);
  next();
});
```

---

## 📋 Summary

### Priority Breakdown:
- **Critical**: 4 issues
- **Medium**: 10 issues
- **Low**: 11 issues
- **Total**: 25 issues

### Recommended Fix Order:
1. Fix hardcoded credentials (Critical)
2. Fix authentication issues (Critical)
3. Split routes file (Medium)
4. Add input validation (Medium)
5. Standardize error responses (Medium)
6. Remove console.logs (Medium)
7. Add rate limiting (Low)
8. Fix CORS configuration (Low)
9. Add documentation (Low)

---

## 🔧 Quick Wins (Easy Fixes)

1. Fix typo in health check (1 line change)
2. Remove commented code blocks (cleanup)
3. Remove unused imports (cleanup)
4. Standardize error response format (refactoring)
5. Add JSDoc comments (documentation)

---

## 📝 Notes

- Some issues may be intentional for development/testing
- Some commented code may be for future features
- Review with team before making breaking changes
- Test thoroughly after fixing critical issues
- Consider creating unit tests for fixed bugs

---

**Last Updated**: Generated from codebase analysis
**Next Review**: After fixing critical issues


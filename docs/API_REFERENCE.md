# API Reference Documentation

Complete API documentation for the STTribe backend.

## Base URL

- **Development**: `http://localhost:5001/your-project/us-central1/api`
- **Production**: `https://us-central1-your-project.cloudfunctions.net/api`

## Authentication

Most endpoints require Firebase Authentication. Include the Firebase ID token in the Authorization header:

```
Authorization: Bearer <firebase_id_token>
```

Some endpoints support optional authentication or demo mode:
- Demo mode: `Authorization: Bearer demo_token`
- Optional auth: Uses `optionalFirebaseAuth` middleware

---

## Health & Info

### GET `/`
Welcome message endpoint.

**Response:**
```json
"Welcome to the Firebase Functions API!"
```

### GET `/health`
Health check endpoint.

**Response:**
```json
"Heal`th check OK!"
```

---

## Authentication & User Management

### POST `/api/user`
Create or update a user.

**Request Body:**
```json
{
  "phoneNumber": "string (required)",
  "email": "string (optional)",
  "firstName": "string (optional)",
  "lastName": "string (optional)",
  "profileImageUrl": "string (optional)"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User created/updated successfully",
  "userId": "string"
}
```

### POST `/api/auth/sync`
Sync Firebase user data with backend.

**Request Body:**
```json
{
  "uid": "string",
  "email": "string",
  "displayName": "string",
  "photoURL": "string"
}
```

**Response:**
```json
{
  "success": true
}
```

### GET `/api/auth/profile`
Get user profile (optional authentication).

**Headers:**
- `Authorization: Bearer <token>` (optional)

**Response:**
```json
{
  "id": "string",
  "email": "string",
  "firstName": "string",
  "lastName": "string",
  "phoneNumber": "string",
  "profileImageUrl": "string",
  ...
}
```

### GET `/api/auth/user`
Get authenticated user (requires auth).

**Response:**
```json
{
  "id": "string",
  "email": "string",
  "firstName": "string",
  ...
}
```

### PUT `/api/auth/profile`
Update user profile (requires auth).

**Request Body:**
```json
{
  "firstName": "string",
  "lastName": "string",
  "phoneNumber": "string",
  "upiId": "string",
  "address": "string",
  "pincode": "string"
}
```

### PUT `/api/auth/phone`
Update phone number (requires auth).

**Request Body:**
```json
{
  "phoneNumber": "string"
}
```

### POST `/api/profile/add-email`
Add email to profile (requires auth).

**Request Body:**
```json
{
  "email": "string"
}
```

### PATCH `/api/profile`
Partial profile update (requires auth).

---

## Tribes (Group Management)

### GET `/api/tribes`
Get all tribes for authenticated user (requires auth).

**Response:**
```json
[
  {
    "id": "string",
    "name": "string",
    "description": "string",
    "createdBy": "string",
    "members": [...],
    "subscriptions": [...]
  }
]
```

### POST `/api/tribes`
Create a new tribe (requires auth).

**Request Body:**
```json
{
  "name": "string (required)",
  "description": "string (optional)"
}
```

**Response:**
```json
{
  "id": "string",
  "name": "string",
  ...
}
```

### GET `/api/tribes/:id`
Get tribe details (requires auth).

**Response:**
```json
{
  "id": "string",
  "name": "string",
  "members": [...],
  "subscriptions": [...]
}
```

### GET `/api/tribes/smart-match`
Smart tribe matching (requires auth).

### POST `/api/tribes/:id/members`
Add member to tribe.

**Request Body:**
```json
{
  "userId": "string",
  "email": "string",
  "role": "member|admin"
}
```

### PUT `/api/tribes/:tribeId/transfer-admin`
Transfer admin role (requires auth).

**Request Body:**
```json
{
  "newAdminUserId": "string"
}
```

### DELETE `/api/tribes/:tribeId/members`
Remove member from tribe (requires auth).

**Request Body:**
```json
{
  "userId": "string"
}
```

### POST `/api/tribes/:tribeId/remove-member`
Remove member (requires auth).

---

## Tribe Invitations

### GET `/api/invitations/pending`
Get pending invitations (requires auth).

**Response:**
```json
[
  {
    "id": "string",
    "tribeId": "string",
    "email": "string",
    "status": "pending|accepted|declined",
    ...
  }
]
```

### GET `/api/invitations/:token`
Get invitation by token.

**Response:**
```json
{
  "id": "string",
  "tribeId": "string",
  "email": "string",
  ...
}
```

### POST `/api/invitations/:invitationId/accept`
Accept invitation (requires auth).

### POST `/api/invitations/:token/accept`
Accept invitation by token (requires auth).

### POST `/api/invitations/:token/decline`
Decline invitation.

---

## OTT Subscriptions

### GET `/api/ott-services`
Get all available OTT services.

**Response:**
```json
[
  {
    "id": "string",
    "name": "string",
    "color": "string",
    "iconClass": "string",
    "monthlyPrice": "string",
    "plans": [
      {
        "planName": "string",
        "duration": "string",
        "price": "string",
        "features": [...],
        ...
      }
    ]
  }
]
```

### POST `/api/ott-services`
Create OTT service.

**Request Body:**
```json
{
  "name": "string (required)",
  "iconClass": "string",
  "color": "string",
  "monthlyPrice": "number (required)",
  "planName": "string",
  "duration": "string"
}
```

### GET `/api/subscriptions`
Get user subscriptions (requires auth).

**Response:**
```json
[
  {
    "id": "string",
    "tribeId": "string",
    "ottServiceId": "string",
    "email": "string",
    "isActive": boolean,
    "renewalDate": "ISO date",
    ...
  }
]
```

### GET `/api/subscriptions/:id`
Get subscription details (requires auth).

### POST `/api/subscriptions`
Create subscription (requires auth).

**Request Body:**
```json
{
  "tribeId": "string",
  "ottServiceId": "string",
  "email": "string",
  "password": "string",
  "renewalDate": "ISO date",
  ...
}
```

### PUT `/api/subscriptions/:id/split`
Update split configuration (requires auth).

**Request Body:**
```json
{
  "splitMethod": "equal|custom|percentage",
  "splitConfiguration": {
    "amounts": {},
    "percentages": {}
  }
}
```

### GET `/api/subscriptions/:id/credentials`
Get subscription credentials (requires auth).

### DELETE `/api/subscriptions/:id/admin-delete`
Delete subscription (requires auth).

### POST `/api/subscriptions/complete-purchase`
Complete subscription purchase (requires auth).

**Request Body:**
```json
{
  "razorpay_order_id": "string",
  "razorpay_payment_id": "string",
  "razorpay_signature": "string",
  "metadata": {
    "tribeId": "string",
    "platformIds": "string (JSON)",
    "splitConfiguration": "string (JSON)"
  }
}
```

---

## Payments

### POST `/api/purchase`
Purchase subscription (requires auth).

**Request Body:**
```json
{
  "tribeId": "string",
  "ottServiceId": "string",
  "amount": "number",
  ...
}
```

### POST `/api/purchase-with-credentials`
Purchase with credentials (requires auth).

### GET `/api/payment-methods`
Get payment methods (requires auth).

### POST `/api/payment-methods/verify`
Verify payment method (requires auth).

### GET `/api/payments/upcoming`
Get upcoming payments (requires auth).

**Response:**
```json
[
  {
    "id": "string",
    "subscriptionId": "string",
    "amount": "string",
    "dueDate": "ISO date",
    "status": "pending|paid|failed",
    "subscription": {...}
  }
]
```

---

## Razorpay Integration

### POST `/api/create-razorpay-order`
Create Razorpay order (requires auth).

**Request Body:**
```json
{
  "amount": "number (in paise)",
  "currency": "INR",
  "receipt": "string"
}
```

**Response:**
```json
{
  "id": "string",
  "amount": "number",
  "currency": "string",
  "receipt": "string"
}
```

### POST `/api/razorpay/create-order`
Create Razorpay order (alternative endpoint, requires auth).

### POST `/api/razorpay/verify`
Verify Razorpay payment.

**Request Body:**
```json
{
  "razorpay_order_id": "string",
  "razorpay_payment_id": "string",
  "razorpay_signature": "string",
  "tribeId": "string",
  "memberId": "string",
  "subscriptionId": "string"
}
```

### POST `/api/razorpay/verify-payment`
Verify payment (alternative endpoint, requires auth).

### POST `/api/recharge/razorpay/verify-payment`
Verify recharge payment (requires auth).

---

## Mobile Recharge & Bill Payments

### GET `/api/recharge/operators/mobile`
Get mobile operators.

**Response:**
```json
{
  "success": true,
  "operators": [
    {
      "name": "string",
      "code": "string",
      ...
    }
  ]
}
```

### GET `/api/recharge/circles/mobile`
Get mobile circles.

**Response:**
```json
{
  "success": true,
  "circles": [...]
}
```

### GET `/api/recharge-plans`
Get all recharge plans.

**Response:**
```json
{
  "success": true,
  "plans": [...]
}
```

### POST `/api/recharge-plans`
Create recharge plan.

**Request Body:**
```json
{
  "othervalue": "string",
  "amount": "number",
  "operator_code": "string",
  "logo": "string",
  "service_plan": "string",
  "duration": "string"
}
```

### POST `/api/mobile-recharge`
Mobile recharge.

**Request Body:**
```json
{
  "userId": "string",
  "number": "string",
  "circle": "string",
  "operator": "string",
  "amount": "number",
  "paymentId": "string (optional)"
}
```

### POST `/api/recharge`
General recharge endpoint.

---

## Recharge Routes (`/api/recharge`)

### GET `/api/recharge/services`
Get all available services.

**Response:**
```json
{
  "buckets": {...},
  "ottServices": [...],
  "categories": {
    "mobile": [...],
    "dth": [...],
    "electricity": [...],
    ...
  }
}
```

### GET `/api/recharge/operators/:serviceType`
Get operators by service type.

**Response:**
```json
{
  "count": "number",
  "operators": [...]
}
```

### GET `/api/recharge/circles`
Get circles.

### POST `/api/recharge/validate`
Validate service before payment (requires auth).

**Request Body:**
```json
{
  "operator": "string",
  "number": "string",
  "amount": "number",
  "serviceType": "string"
}
```

### POST `/api/recharge/mobile`
Mobile recharge (requires auth).

**Request Body:**
```json
{
  "operator": "string",
  "number": "string",
  "amount": "number",
  "circle": "string",
  "tribeId": "string (optional)"
}
```

### POST `/api/recharge/dth`
DTH recharge (requires auth).

### POST `/api/recharge/bill/:serviceType`
Bill payment (requires auth).

**Service Types**: `electricity`, `gas`, `water`, `broadband`, `landline`, `insurance`

**Request Body:**
```json
{
  "operator": "string",
  "accountNumber": "string",
  "amount": "number",
  "tribeId": "string (optional)",
  "additionalParams": {}
}
```

### POST `/api/recharge/ott-subscription`
OTT subscription payment (requires auth).

### GET `/api/recharge/plans/:operator/:serviceType`
Get service plans.

**Response:**
```json
{
  "status": "success",
  "operator": "string",
  "serviceType": "string",
  "plans": [...],
  "count": "number"
}
```

### POST `/api/recharge/calculate-cost`
Calculate cost breakdown.

**Request Body:**
```json
{
  "amount": "number",
  "serviceType": "string"
}
```

---

## Refunds

### POST `/api/refund`
Process refund.

**Request Body:**
```json
{
  "paymentId": "string",
  "amount": "number",
  "reason": "string"
}
```

---

## Auto-Pay

### GET `/api/auto-pay/status`
Get auto-pay status (requires auth).

### POST `/api/auto-pay/toggle`
Toggle auto-pay (requires auth).

**Request Body:**
```json
{
  "enabled": boolean
}
```

### GET `/api/auto-pay/subscriptions`
Get auto-pay subscriptions (requires auth).

### POST `/api/auto-pay/setup`
Setup auto-pay (requires auth).

---

## Activities & Content

### GET `/api/activities`
Get user activities (requires auth).

### GET `/api/free-streams`
Get free streaming content.

### POST `/api/free-streams`
Create free stream (requires auth).

### POST `/api/free-streams/:id/watch`
Mark as watched.

### GET `/api/upcoming-content`
Get upcoming content.

### GET `/api/recommendations`
Get recommendations (requires auth).

### POST `/api/recommendations`
Create recommendation (requires auth).

### GET `/api/content/search`
Search content (requires auth).

**Query Parameters:**
- `q`: Search query

### GET `/api/content/platform/:platform`
Get content by platform (requires auth).

### GET `/api/content/category/:category`
Get content by category (requires auth).

### GET `/api/ott/plans/:platform`
Get OTT plans (requires auth).

### GET `/api/ott/availability`
Check OTT availability (requires auth).

---

## WhatsApp Notifications

### POST `/api/tribes/:id/whatsapp-notification`
Send tribe notification (requires auth).

### POST `/api/whatsapp/tribe-invitation`
Send tribe invitation (requires auth).

### POST `/api/whatsapp/payment-reminder`
Send payment reminder (requires auth).

### POST `/api/whatsapp/subscription-update`
Send subscription update (requires auth).

### POST `/api/whatsapp/welcome`
Send welcome message (requires auth).

### POST `/api/whatsapp/payment-confirmation`
Send payment confirmation (requires auth).

### POST `/api/whatsapp/bulk-message`
Send bulk message (requires auth).

---

## Tribe Chat

### GET `/api/tribes/:id/chat`
Get tribe chat messages (requires auth).

### POST `/api/tribes/:id/chat`
Send chat message (requires auth).

**Request Body:**
```json
{
  "message": "string",
  "userId": "string"
}
```

---

## Email

### POST `/api/email/send`
Send email.

**Request Body:**
```json
{
  "to": "string",
  "subject": "string",
  "html": "string",
  "text": "string (optional)"
}
```

---

## Dashboard & Stats

### GET `/api/dashboard/stats`
Get dashboard statistics (requires auth).

**Response:**
```json
{
  "totalTribes": "number",
  "totalSubscriptions": "number",
  "totalPayments": "number",
  "upcomingPayments": "number",
  ...
}
```

### GET `/api/debug/membership`
Debug membership info (requires auth).

---

## Error Responses

All endpoints return errors in the following format:

```json
{
  "message": "Error message",
  "error": "Detailed error (optional)"
}
```

**Status Codes:**
- `200` - Success
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `500` - Internal Server Error

---

## Notes

- All monetary amounts are in INR (Indian Rupees)
- Payment amounts in Razorpay endpoints are in paise (multiply by 100)
- Dates are in ISO 8601 format
- All endpoints that require authentication will return `401` if token is missing or invalid
- Some endpoints support demo mode for testing


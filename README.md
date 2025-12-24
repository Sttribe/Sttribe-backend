# STTribe - Subscription Sharing Platform

A full-stack platform that enables users to share OTT (Over-The-Top) subscriptions, mobile recharges, and bill payments with friends and family through "Tribes" - cost-sharing groups.

## 🚀 Features

- **Tribe Management**: Create and manage groups to share subscriptions
- **OTT Subscriptions**: Share Netflix, Amazon Prime, Disney+ Hotstar, and 50+ Indian OTT platforms
- **Mobile Recharge**: Recharge mobile, DTH, and other services
- **Bill Payments**: Pay electricity, gas, water, broadband, and other utility bills
- **Cost Splitting**: Automatically split costs among tribe members
- **Payment Integration**: Secure payments via Razorpay
- **Real-time Notifications**: WhatsApp and email notifications for payments and updates
- **Content Discovery**: Browse and discover content across platforms
- **Auto-Pay**: Set up automatic payments for recurring subscriptions

## 🏗️ Architecture

### Frontend
- **React 18** with TypeScript
- **Tailwind CSS** for styling
- **TanStack Query** for data fetching
- **Zustand** for state management
- **Firebase SDK** for authentication

### Backend
- **Express.js** with TypeScript
- **Firebase Functions** for serverless deployment
- **Firestore** for database
- **Firebase Admin SDK** for server-side operations
- **Razorpay** for payment processing
- **Cyrus API** for recharge and bill payment services
- **SendGrid** for email notifications
- **Twilio/WhatsApp** for messaging

## 📁 Project Structure

```
sttribe/
├── src/                    # React frontend source
│   ├── components/         # React components
│   ├── pages/              # Page components
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities and configurations
│   └── store/              # State management
├── functions/              # Backend (Firebase Functions)
│   ├── src/
│   │   └── index.ts        # Main entry point
│   ├── routes.ts           # API routes (main file)
│   ├── routes/             # Modular route files
│   ├── storage.ts          # Storage interface
│   ├── simpleFirestoreStorage.ts  # Firestore implementation
│   ├── firebaseAuth.ts     # Authentication middleware
│   ├── razorpay.ts         # Payment integration
│   ├── ottServices.ts      # OTT service management
│   ├── cyrusApiService.ts  # Recharge API integration
│   ├── emailService.ts     # Email notifications
│   ├── whatsappService.ts # WhatsApp notifications
│   └── shared/
│       └── schema.ts       # TypeScript types and schemas
├── firebase.json           # Firebase configuration
└── package.json            # Frontend dependencies
```

## 🛠️ Setup Instructions

### Prerequisites
- Node.js 22+
- Firebase CLI
- Firebase project with Firestore enabled

### 1. Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd functions
npm install
cd ..
```

### 2. Configure Firebase

```bash
# Login to Firebase
firebase login

# Initialize Firebase project (if not already done)
firebase init
```

### 3. Set Environment Variables

Create a `.env` file in the `functions/` directory:

```env
# Razorpay Configuration
RAZORPAY_LIVE_KEY_ID=your_razorpay_key_id
RAZORPAY_LIVE_KEY_SECRET=your_razorpay_key_secret

# Cyrus API (for recharge services)
CYRUS_API_KEY=your_cyrus_api_key

# SendGrid (for emails)
SENDGRID_API_KEY=your_sendgrid_api_key

# Twilio (for WhatsApp)
TWILIO_ACCOUNT_SID=your_twilio_account_sid
TWILIO_AUTH_TOKEN=your_twilio_auth_token
TWILIO_PHONE_NUMBER=your_twilio_phone_number

# TMDB API (for content discovery)
TMDB_API_KEY=your_tmdb_api_key
```

### 4. Development

```bash
# Start frontend development server
npm run dev

# Start backend emulator (in separate terminal)
cd functions
npm run serve
```

### 5. Build and Deploy

```bash
# Build frontend
npm run build

# Deploy to Firebase
firebase deploy

# Or deploy individually
firebase deploy --only hosting
firebase deploy --only functions
```

## 🔌 API Documentation

See [API_REFERENCE.md](./API_REFERENCE.md) for complete API documentation.

## 🐛 Known Issues

See [BUGS_AND_ISSUES.md](./BUGS_AND_ISSUES.md) for a list of known bugs and issues.

## 🔐 Security

- Firebase Authentication for user management
- Token-based API authentication
- Environment variables for sensitive credentials
- Input validation on all endpoints
- CORS configuration for cross-origin requests

## 📦 Key Technologies

- **Frontend**: React, TypeScript, Tailwind CSS, Vite
- **Backend**: Express.js, TypeScript, Firebase Functions
- **Database**: Firestore
- **Payments**: Razorpay
- **Notifications**: SendGrid, Twilio
- **External APIs**: Cyrus API, TMDB API

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is proprietary and confidential.

## 🆘 Support

For issues and questions, please refer to the bugs and issues document or contact the development team.

---

**Note**: This is an active development project. Some features may be in progress or have known issues. Please refer to the bugs document before reporting issues.

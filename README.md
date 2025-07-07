# FullStack Firebase Project

A beautiful fullstack application with React frontend and Express TypeScript backend, ready for Firebase deployment.

## 🚀 Features

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Express.js + TypeScript + Firebase Functions
- **Real-time API**: RESTful API with user management
- **Beautiful UI**: Modern design with responsive layout
- **Firebase Ready**: Configured for Hosting and Functions

## 📁 Project Structure

```
├── src/                 # React frontend source
├── functions/           # Express backend (Firebase Functions)
│   ├── src/
│   │   └── index.ts    # Express API routes
│   ├── package.json    # Backend dependencies
│   └── tsconfig.json   # Backend TypeScript config
├── firebase.json        # Firebase configuration
├── .firebaserc         # Firebase project settings
└── package.json        # Frontend dependencies
```

## 🛠️ Setup Instructions

### 1. Install Firebase CLI
```bash
npm install -g firebase-tools
```

### 2. Install Dependencies
```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd functions
npm install
cd ..
```

### 3. Configure Firebase
```bash
# Login to Firebase
firebase login

# Initialize Firebase project
firebase init

# Select:
# - Functions (for the backend)
# - Hosting (for the frontend)
# - Use TypeScript for Functions
# - Use existing functions folder
# - Set public directory to 'dist'
# - Configure as SPA (single-page app)
```

### 4. Update Firebase Project ID
Edit `.firebaserc` and replace `your-project-id` with your actual Firebase project ID.

## 🚀 Development

### Start Frontend Development Server
```bash
npm run dev
```

### Start Backend Development Server
```bash
cd functions
npm run serve
```

### Build and Deploy
```bash
# Build frontend and deploy everything
npm run firebase:deploy

# Or deploy individually
firebase deploy --only hosting
firebase deploy --only functions
```

## 🔧 API Endpoints

- `GET /api/health` - API health check
- `GET /api/users` - Get all users
- `POST /api/users` - Create new user
- `GET /api/stats` - Get dashboard statistics

## 🎨 Design Features

- **Responsive Design**: Mobile-first approach
- **Modern UI**: Clean, professional interface
- **Interactive Elements**: Hover states and smooth transitions
- **Real-time Updates**: Live API status indicator
- **Form Handling**: Add new users with validation

## 📦 Technologies Used

- React 18 with TypeScript
- Tailwind CSS for styling
- Lucide React for icons
- Express.js with TypeScript
- Firebase Functions
- Firebase Hosting
- Vite for build tooling

## 🔐 Security

- CORS enabled for cross-origin requests
- Input validation on API endpoints
- TypeScript for type safety
- Firebase security rules (configure as needed)

## 🚀 Deployment

The project is configured for Firebase deployment:

1. **Frontend**: Built with Vite and deployed to Firebase Hosting
2. **Backend**: TypeScript Express API deployed as Firebase Functions
3. **Routing**: Configured to proxy `/api/*` requests to the backend function

Enjoy building your fullstack application! 🎉
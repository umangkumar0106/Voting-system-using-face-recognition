# SecureVote - Face Recognition Voting System

A modern, full-stack web application that leverages facial recognition technology to enable secure, transparent, and accessible elections. Voters can register with biometric authentication, cast votes securely, and administrators can manage the entire election process in real-time.

## ✨ Features

### For Voters
- 🔐 **Secure Registration** - Create an account with face biometric enrollment
- 👤 **Face Authentication** - Verify identity using facial recognition during voting
- 🗳️ **Vote Casting** - Cast votes with real-time confirmation
- 📊 **Live Results** - View election results as they update in real-time
- 🎨 **Responsive Design** - Beautiful UI that works seamlessly on desktop and mobile

### For Administrators
- 👥 **User Management** - Monitor and manage voter accounts
- 🗂️ **Candidate Management** - Add, edit, and remove candidates
- 📈 **Live Analytics** - Real-time vote counting and result visualization
- 🔄 **Election Reset** - Reset election data for new voting cycles
- 📱 **Admin Dashboard** - Comprehensive control panel with interactive charts

## 🏗️ Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **UI Components**: shadcn/ui (Radix UI + Tailwind CSS)
- **State Management**: TanStack React Query
- **Form Handling**: React Hook Form + Zod validation
- **Styling**: Tailwind CSS with custom theme
- **Charts**: Recharts for data visualization
- **Routing**: Wouter (lightweight router)
- **Face Detection**: face-api.js (TensorFlow.js-based)
- **Animations**: Framer Motion

### Backend
- **Runtime**: Node.js
- **Server**: Express.js
- **Database**: MongoDB with native Node.js driver
- **Authentication**: JWT (JSON Web Tokens)
- **Password Security**: scrypt hashing with salt
- **Validation**: Zod schema validation

### Development Tools
- **Build Tool**: Vite with custom HMR setup
- **CSS Processing**: PostCSS + Autoprefixer
- **Code Quality**: ESLint configuration ready
- **Environment**: Cross-env for cross-platform compatibility

## 📋 Prerequisites

- **Node.js** v20+ ([Download](https://nodejs.org/))
- **npm** v10+ (included with Node.js)
- **MongoDB** - Either:
  - Local installation ([Download](https://www.mongodb.com/try/download/community))
  - Cloud: [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/) (free tier available)
- **Git** ([Download](https://git-scm.com/))

## 🚀 Getting Started

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/Face-Voting-System.git
cd Face-Voting-System
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory:

```env
# MongoDB Configuration
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB_NAME=face-voting-system

# JWT Secret (use a strong, random string in production)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Server Port
PORT=5000

# Environment
NODE_ENV=development
```

**MongoDB Connection String Examples:**
- Local: `mongodb://localhost:27017`
- Atlas Cloud: `mongodb+srv://username:password@cluster.mongodb.net`

### 4. Start Development Server
```bash
npm run dev
```

The application will be available at **http://localhost:5000**

### 5. Default Admin Credentials
After the first run, seed data is automatically created:
- **Voter ID**: `admin`
- **Password**: `admin123`

⚠️ **Security Note**: Change these credentials immediately in production!

## 📦 Available Scripts

```bash
# Development - Starts Express + Vite with HMR
npm run dev

# Production Build - Bundles client and server
npm run build

# Production Server - Runs compiled build
npm start
```

## 🏗️ Project Structure

```
Face-Voting-System/
├── client/                          # React frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/                 # shadcn/ui components
│   │   │   ├── CandidateCard.jsx   # Candidate display component
│   │   │   └── FaceCapture.jsx     # Face detection & capture
│   │   ├── hooks/
│   │   │   ├── use-auth.jsx        # Authentication hooks
│   │   │   ├── use-voting.jsx      # Voting & election hooks
│   │   │   ├── use-toast.jsx       # Toast notifications
│   │   │   └── use-mobile.jsx      # Mobile detection hook
│   │   ├── lib/
│   │   │   ├── queryClient.jsx     # React Query config
│   │   │   └── utils.jsx           # Utility functions
│   │   ├── pages/
│   │   │   ├── Home.jsx            # Login page
│   │   │   ├── Register.jsx        # Registration with face capture
│   │   │   ├── Dashboard.jsx       # Voting interface
│   │   │   ├── Admin.jsx           # Admin panel
│   │   │   ├── Results.jsx         # Live results
│   │   │   └── not-found.jsx       # 404 page
│   │   ├── App.jsx                 # Router & provider setup
│   │   ├── main.jsx                # Entry point
│   │   └── index.css               # Global styles
│   └── index.html
│
├── server/
│   ├── index.js                    # Express server setup
│   ├── routes.js                   # API route handlers
│   ├── storage.js                  # Database abstraction layer
│   ├── db.js                       # MongoDB connection
│   ├── vite.js                     # Vite HMR middleware
│   └── static.js                   # Static file serving
│
├── shared/
│   ├── routes.js                   # API route definitions with Zod schemas
│   └── schema.js                   # Shared data validation schemas
│
├── script/
│   └── build.js                    # Production build script
│
├── public/                         # Static assets
├── package.json
├── vite.config.js                  # Vite configuration
├── tailwind.config.js              # Tailwind CSS configuration
├── postcss.config.js               # PostCSS configuration
├── jsconfig.json                   # JavaScript/JSX config
└── README.md
```

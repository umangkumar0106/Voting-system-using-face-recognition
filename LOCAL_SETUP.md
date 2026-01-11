# Running FaceVotingSystem Locally

To run this project on your local machine, follow these steps:

## Prerequisites
- **Node.js**: Version 20 or higher
- **PostgreSQL**: A running PostgreSQL instance
- **npm**: Installed with Node.js

## Step 1: Clone or Download
1. Download the project files as a ZIP from Replit or clone the repository.
2. Open your terminal in the project's root directory.

## Step 2: Install Dependencies
Run the following command to install all necessary packages:
```bash
npm install
```

## Step 3: Environment Variables
Create a `.env` file in the root directory and add the following variables:
```env
DATABASE_URL=postgresql://your_user:your_password@localhost:5432/your_db_name
SESSION_SECRET=a_random_secure_string
NODE_ENV=development
```
*Replace the `DATABASE_URL` with your actual local PostgreSQL connection string.*

## Step 4: Database Setup
Push the schema to your local database:
```bash
npm run db:push
```

## Step 5: Start the Application
Run the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`.

## Notes
- **Face Recognition**: The first load might be slow as it downloads face-api.js models from a CDN.
- **Vite Setup**: The project uses a custom Vite + Express setup. The `npm run dev` command starts both the backend and frontend simultaneously.
- **Admin Credentials**: After seeding (automatic on first run), the default admin is:
  - **Voter ID**: admin
  - **Password**: admin123

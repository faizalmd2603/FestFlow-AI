# FestFlow AI Pro

An AI-powered event operations dashboard for college students to plan, manage, promote, and execute college events. Built for hackathons, this MVP demonstrates a premium SaaS-like experience with powerful AI integrations.

## Problem Statement
College event organizers (students, club leads, department heads) often struggle with fragmented tools. They use Excel for budgets, WhatsApp for coordination, Canva for posters, and manual lists for check-ins. FestFlow AI Pro unifies these workflows into a single, intelligent dashboard.

## Features
- **Event Dashboard**: High-level metrics, upcoming events, and recent expenses.
- **Expense Tracker**: Budget vs. Actual tracking with visual category breakdowns (Recharts).
- **AI Event Mentor**: A Gemini-powered chat interface to get advice on sponsorships, crowd management, and planning.
- **AI Content Studio**: Instantly generate poster text, captions, and hashtags based on event themes.
- **Smart Invites**: Generate formal emails, WhatsApp broadcasts, and social teasers.
- **Promo Strategy**: Generate a day-by-day marketing plan to maximize event turnout.
- **QR Check-in Simulation**: Simulate attendee check-ins directly from the event hub.

## Architecture Summary
- **Frontend**: React 18, Vite, React Router v6, Tailwind CSS.
- **State Management**: React Context API + `localStorage` (No external database required for this MVP).
- **AI Integration**: `@google/genai` SDK running client-side.
- **Deployment**: Dockerized Node/Express server serving static files, ready for Google Cloud Run.

## Local Development

1. **Install dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Set up environment variables:**
   Create a \`.env\` file in the root directory and add your Gemini API key:
   \`\`\`env
   VITE_GEMINI_API_KEY=your_gemini_api_key_here
   \`\`\`

3. **Start the development server:**
   \`\`\`bash
   npm run dev
   \`\`\`

## Testing
This project uses TypeScript for static type checking.
\`\`\`bash
npm run build # Validates types and builds the project
\`\`\`

## GitHub Export
To push this project to GitHub:
1. Initialize a git repository: \`git init\`
2. Add files: \`git add .\`
3. Commit: \`git commit -m "Initial commit"\`
4. Add remote: \`git remote add origin <your-repo-url>\`
5. Push: \`git push -u origin main\`

## Google Cloud Run Deployment

This project includes a \`Dockerfile\` and a \`server.js\` file configured specifically for Cloud Run.

1. **Build the Docker image:**
   \`\`\`bash
   docker build -t festflow-ai .
   \`\`\`

2. **Deploy to Cloud Run (using gcloud CLI):**
   \`\`\`bash
   gcloud run deploy festflow-ai \\
     --source . \\
     --platform managed \\
     --region us-central1 \\
     --allow-unauthenticated \\
     --set-env-vars="GEMINI_API_KEY=your_api_key_here"
   \`\`\`

*Note: This is an MVP demo using local browser storage instead of a backend database like Firebase. This ensures the app is extremely fast, easy to preview, and perfect for hackathon demonstrations without complex backend setup.*

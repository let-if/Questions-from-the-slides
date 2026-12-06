# Questions from the Slides (ጥያቄ ከስላይድ)

A mobile study assistant: upload lecture slides (PDF or PowerPoint) and get a summary, a multiple-choice quiz and flashcards, then track your progress and plan your study schedule with real reminders.

## Features
- Upload PDF/PPTX with automatic text extraction per slide
- AI-generated summary, quiz questions and flashcards (English, Amharic, Afaan Oromoo)
- Quiz with scoring, answer review and explanations
- Flashcards with "known / still learning" tracking
- Progress dashboard: streak, accuracy, score trend, weak topics
- Study schedule with local notifications that open the plan when tapped
- Light/dark theme, English and Amharic interface

## Tech stack
- **Mobile:** React Native (Expo), TypeScript, React Navigation, React Query, Zustand, i18next
- **Backend:** Node.js, Express, Prisma ORM, PostgreSQL (Neon)
- **AI:** provider-agnostic layer (Gemini / Claude)
- **Hosting:** Render (API), Neon (database)

## Project structure
```
backend/   Express API + Prisma schema and migrations
mobile/    Expo app
```

## Run locally
**Backend**
```bash
cd backend
cp .env.example .env      # fill in the values
npm install
npx prisma generate
npm run dev
```
**Mobile**
```bash
cd mobile
cp .env.example .env      # set EXPO_PUBLIC_API_URL
npm install
npx expo start -c
```

## Environment variables
See `backend/.env.example` and `mobile/.env.example`. Secrets are never committed.

## Screenshots
_Add screenshots here._
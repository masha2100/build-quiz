# Quiz Builder

A full-stack quiz creation platform. Users can build quizzes with multiple question types, view all quizzes on a dashboard, and view any single quiz in detail.

**Stack**
- Backend: Node.js, Express, TypeScript, Prisma (SQLite by default, easy to switch to PostgreSQL)
- Frontend: Next.js, React, TypeScript, Tailwind CSS

## Project structure

```
quiz-builder/
├── backend/         # Express API
│   ├── src/
│   └── prisma/
├── frontend/        # Next.js app
│   ├── pages/
│   ├── components/
│   └── services/
└── README.md
```

## Prerequisites

- Node.js 18+
- npm

## 1. Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

`.env` (SQLite works out of the box, no extra setup needed):

```
DATABASE_URL="file:./dev.db"
PORT=4000
CLIENT_ORIGIN="http://localhost:3000"
```

Generate the Prisma client and create the database:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

(Optional) seed a sample quiz:

```bash
npm run seed
```

Start the backend in dev mode:

```bash
npm run dev
```

The API will run at `http://localhost:4000`.

### Using PostgreSQL instead of SQLite

1. In `prisma/schema.prisma`, change the datasource provider to `postgresql`.
2. Set `DATABASE_URL` in `.env` to your Postgres connection string, e.g.:
   `postgresql://user:password@localhost:5432/quizbuilder`
3. Run `npx prisma migrate dev --name init` again.

### API endpoints

| Method | Endpoint        | Description                                  |
|--------|-----------------|-----------------------------------------------|
| POST   | `/quizzes`      | Create a new quiz                             |
| GET    | `/quizzes`      | List all quizzes (title + question count)     |
| GET    | `/quizzes/:id`  | Get full quiz details, including questions    |
| DELETE | `/quizzes/:id`  | Delete a quiz                                  |

## 2. Frontend setup

```bash
cd frontend
npm install
cp .env.local.example .env.local
```

`.env.local`:

```
NEXT_PUBLIC_API_URL=http://localhost:4000
```

Start the frontend:

```bash
npm run dev
```

The app will run at `http://localhost:3000` and redirects to `/quizzes`.

## 3. Creating a sample quiz

Either:
- Run `npm run seed` in `backend/` (creates a 3-question sample quiz), or
- Go to `http://localhost:3000/create` and build one manually:
  1. Enter a quiz title.
  2. Add a question, choose its type (True/False, Short answer, or Multiple choice).
  3. For multiple choice, add at least two options and check the correct one(s).
  4. Click "+ Add question" to add more, or the "Remove" button to delete one.
  5. Submit — you'll be redirected to the new quiz's detail page.

## Pages

- `/create` — quiz creation form with dynamic add/remove questions
- `/quizzes` — dashboard listing all quizzes with a delete action per item
- `/quizzes/:id` — read-only detail view of a single quiz's questions and correct answers

## Code quality

Both `backend/` and `frontend/` have ESLint + Prettier configured:

```bash
npm run lint
npm run format
```

## Notes on design decisions

- **Question storage**: `options` and array-type `correctAnswer` values (for checkbox questions) are stored as JSON strings in SQLite, since SQLite has no native array type. They're parsed back into arrays in API responses.
- **Validation**: basic validation happens on both the client (before submit) and server (before persisting), so the API stays safe even if called directly.
- **Cascade delete**: deleting a quiz also deletes its questions (`onDelete: Cascade` in the Prisma schema).

# Library Management System

A NestJS + Prisma + PostgreSQL API built as a PLP Full Stack Software Engineering assignment.

---

## Table of Contents

1. [Project Structure](#project-structure)
2. [Getting Started](#getting-started)
3. [Schema Decisions](#schema-decisions)

---

## Project Structure

```
.
├── api/
│   ├── prisma/
│   │   ├── migrations/          # Auto-generated migration history
│   │   ├── schema.prisma        # Prisma schema (models, enums, relations)
│   │   └── seed.ts              # Database seed script
│   ├── src/
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts # Global NestJS module for PrismaService
│   │   │   └── prisma.service.ts# PrismaClient wrapper for NestJS DI
│   │   ├── app.module.ts        # Root NestJS module
│   │   └── main.ts              # Application entry point
│   ├── .env.example             # Environment variable template
│   ├── nest-cli.json
│   ├── package.json
│   ├── tsconfig.json
│   └── tsconfig.build.json
├── .gitignore
└── README.md
```

---

## Getting Started

### 1. Install dependencies

```bash
cd api
npm install
```

### 2. Configure DATABASE_URL

Copy the example file and fill in your real PostgreSQL credentials:

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder values:

```env
DATABASE_URL="postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/library_db?schema=public"
```

> **Never commit `.env` to Git.** It is already listed in `.gitignore`.

### 3. Run migrations

Apply the schema to your database:

```bash
npx prisma migrate dev --name init_library_schema
```

If you have already committed the migration file from this repository and simply want to apply it without regenerating it, use:

```bash
npx prisma migrate deploy
```

### 4. Generate Prisma Client

```bash
npx prisma generate
```

This step is required after every schema change before TypeScript compilation.

### 5. Run the seed script

Populate the database with sample genres and books:

```bash
npx prisma db seed
```

The seed command is configured in `package.json` under `"prisma": { "seed": "ts-node prisma/seed.ts" }`.

### 6. Start the development server

```bash
npm run start:dev
```

The API will be available at `http://localhost:3000`.

---

## Schema Decisions

### Why Genre is a separate model

Genre is defined as its own database table (`Genre`) rather than a plain text column on `Book` for two reasons:

1. **Consistency.** A free-text `genre` column on every book row means the same genre could be spelled "Sci-Fi", "sci-fi", or "Science Fiction" across different rows. A separate `Genre` table with a unique name constraint makes every genre a single, authoritative record.
2. **Queryability.** When Genre lives in its own table you can query all books in a genre with a simple join, or list all genres without scanning the books table. Embedding the name as a string on each book makes those queries slower and harder to maintain.

### Why Book references Genre using genreId

`Book` stores a `genreId` integer column that is a foreign key pointing to `Genre.id`. This is the standard relational pattern:

- The `Genre` table holds **one row per genre** — no duplication.
- Each `Book` row holds **only the integer ID**, not the full genre object.
- Prisma's `@relation` directive teaches the ORM how to join the two tables, so you can write `book.genre` in TypeScript and get the full Genre object back.

### How the one-to-many relationship works

```
Genre (1) ──────────────────── (many) Book
 id  name                              id  title  author  genreId
  1  Fiction                           1   ...    ...      1
  2  Mystery                           2   ...    ...      1
                                       3   ...    ...      2
```

One Genre can be linked to many Books. Every Book must reference exactly one Genre via its `genreId`. Prisma enforces this with a database-level `FOREIGN KEY` constraint, so it is impossible to insert a Book with a `genreId` that does not exist in the Genre table.

### Why not embed the Genre object inside every Book row?

In a relational database like PostgreSQL, **storing a copy of the genre object inside every book row would create serious problems**:

| Problem | Explanation |
|---|---|
| **Data duplication** | Every book in "Fiction" stores the word "Fiction". If you have 500 fiction books that is 500 copies of the same data. |
| **Update anomaly** | If you rename "Sci-Fi" to "Science Fiction" you must update every single book row. Miss one and your data is inconsistent. |
| **Storage waste** | Integers are 4 bytes. A repeated text string is tens of bytes per row. |
| **No referential integrity** | A plain string column cannot guarantee that "Ficiton" (typo) is not accidentally inserted. A foreign key to a Genre table rejects any value that is not a valid genre ID. |

Using a foreign key (`genreId`) and a separate `Genre` table is the correct, normalized relational design. It keeps data in one place, enforces integrity at the database level, and makes the schema easy to extend later.

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // -------------------------------------------------------------------------
  // Genres — upsert so re-running the script is safe
  // -------------------------------------------------------------------------
  const fiction = await prisma.genre.upsert({
    where: { name: 'Fiction' },
    update: {},
    create: { name: 'Fiction' },
  });

  const nonFiction = await prisma.genre.upsert({
    where: { name: 'Non-Fiction' },
    update: {},
    create: { name: 'Non-Fiction' },
  });

  const scienceFiction = await prisma.genre.upsert({
    where: { name: 'Science Fiction' },
    update: {},
    create: { name: 'Science Fiction' },
  });

  const mystery = await prisma.genre.upsert({
    where: { name: 'Mystery' },
    update: {},
    create: { name: 'Mystery' },
  });

  const biography = await prisma.genre.upsert({
    where: { name: 'Biography' },
    update: {},
    create: { name: 'Biography' },
  });

  console.log(`✅ Genres seeded: ${fiction.name}, ${nonFiction.name}, ${scienceFiction.name}, ${mystery.name}, ${biography.name}`);

  // -------------------------------------------------------------------------
  // Books — 15 records spread across all 5 genres
  // upsert on (title + author) to stay idempotent
  // -------------------------------------------------------------------------
  const books = [
    // Fiction (3)
    { title: 'To Kill a Mockingbird', author: 'Harper Lee',          genreId: fiction.id },
    { title: 'The Great Gatsby',      author: 'F. Scott Fitzgerald',  genreId: fiction.id },
    { title: 'Pride and Prejudice',   author: 'Jane Austen',          genreId: fiction.id },

    // Non-Fiction (3)
    { title: 'Sapiens',                        author: 'Yuval Noah Harari',  genreId: nonFiction.id },
    { title: 'Educated',                       author: 'Tara Westover',      genreId: nonFiction.id },
    { title: 'The Immortal Life of Henrietta Lacks', author: 'Rebecca Skloot', genreId: nonFiction.id },

    // Science Fiction (3)
    { title: 'Dune',                   author: 'Frank Herbert',      genreId: scienceFiction.id },
    { title: 'The Hitchhiker\'s Guide to the Galaxy', author: 'Douglas Adams', genreId: scienceFiction.id },
    { title: 'Ender\'s Game',          author: 'Orson Scott Card',   genreId: scienceFiction.id },

    // Mystery (3)
    { title: 'Gone Girl',              author: 'Gillian Flynn',       genreId: mystery.id },
    { title: 'The Girl with the Dragon Tattoo', author: 'Stieg Larsson', genreId: mystery.id },
    { title: 'And Then There Were None', author: 'Agatha Christie',  genreId: mystery.id },

    // Biography (3)
    { title: 'Steve Jobs',             author: 'Walter Isaacson',    genreId: biography.id },
    { title: 'The Diary of a Young Girl', author: 'Anne Frank',      genreId: biography.id },
    { title: 'Long Walk to Freedom',   author: 'Nelson Mandela',     genreId: biography.id },
  ];

  for (const book of books) {
    await prisma.book.upsert({
      where: {
        // Prisma requires a unique field for the `where` clause.
        // We use a compound unique index defined on the model.
        title_author: { title: book.title, author: book.author },
      },
      update: { genreId: book.genreId },
      create: book,
    });
  }

  console.log(`✅ ${books.length} books seeded successfully.`);
  console.log('🎉 Seeding complete.');
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

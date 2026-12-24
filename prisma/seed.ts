import { PrismaClient } from '@prisma/client';
import { importPuzzles } from './import-puzzles';
import { famousGames } from './content/famous-games';
import { modules } from './content/lessons';

const prisma = new PrismaClient();

/**
 * Seed the database with initial data
 * Run with: npm run db:seed
 */
/**
 * Earlier seeds inserted two hand-written puzzles whose moves were
 * comma-joined (and partly illegal), so they could never be solved. Remove
 * them, with their attempt/review rows, from databases that still have them.
 */
async function removeBrokenSamplePuzzles() {
  const broken = { moves: { in: ['c4f7,e8f7,d1h5,g7g6,h5e5', 'c4f7,e8f7,f3g5,f7g8,d1b3'] } };
  await prisma.$transaction([
    prisma.puzzleReview.deleteMany({ where: { puzzle: broken } }),
    prisma.puzzleAttempt.deleteMany({ where: { puzzle: broken } }),
    prisma.puzzle.deleteMany({ where: broken }),
  ]);
}

async function main() {
  console.log('Seeding database...');

  // Create modules and lessons in database
  for (const moduleData of modules) {
    const { lessons, ...moduleInfo } = moduleData;

    const module = await prisma.module.upsert({
      where: { slug: moduleInfo.slug },
      update: moduleInfo,
      create: moduleInfo,
    });

    console.log(`Created module: ${module.title}`);

    for (const lessonData of lessons) {
      const lesson = await prisma.lesson.upsert({
        where: { slug: lessonData.slug },
        update: { ...lessonData, moduleId: module.id },
        create: { ...lessonData, moduleId: module.id },
      });
      console.log(`  - Created lesson: ${lesson.title}`);
    }
  }

  await removeBrokenSamplePuzzles();

  // Reference data with no foreign keys — replace wholesale so re-seeding is
  // clean (and removes any rows from earlier runs that used generated ids).
  await prisma.famousGame.deleteMany({});
  for (const game of famousGames) {
    await prisma.famousGame.create({ data: game });
  }

  console.log('Created famous games');

  // Import the bundled sample of real Lichess puzzles (CC0). For the full set,
  // run `npm run db:import-puzzles` against the downloaded dump.
  const puzzleResult = await importPuzzles({ log: false });
  console.log(`Imported ${puzzleResult.inserted} puzzles (skipped ${puzzleResult.skipped})`);

  console.log('Seeding complete!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

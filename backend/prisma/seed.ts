import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.quiz.create({
    data: {
      title: 'General Knowledge Sample Quiz',
      questions: {
        create: [
          {
            text: 'The Earth is flat.',
            type: 'BOOLEAN',
            order: 0,
            correctAnswer: 'false',
          },
          {
            text: 'What is the capital of France?',
            type: 'INPUT',
            order: 1,
            correctAnswer: 'Paris',
          },
          {
            text: 'Which of the following are programming languages?',
            type: 'CHECKBOX',
            order: 2,
            options: JSON.stringify(['JavaScript', 'Python', 'HTML', 'Photoshop']),
            correctAnswer: JSON.stringify(['JavaScript', 'Python']),
          },
        ],
      },
    },
  });

  console.log('Seed data created.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

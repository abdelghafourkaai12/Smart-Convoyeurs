import 'dotenv/config';
import { Role, PrismaClient } from '@prisma/client';
import { hash } from 'bcryptjs';

const prisma = new PrismaClient();

/**
 * Crée (ou laisse intact) le compte Admin initial.
 * Idempotent : upsert sans update => le mot de passe n'est jamais écrasé.
 */
async function main(): Promise<void> {
  const email = process.env.SEED_ADMIN_EMAIL ?? 'admin@convoyeur.local';
  const password = process.env.SEED_ADMIN_PASSWORD;
  if (!password) {
    throw new Error(
      'SEED_ADMIN_PASSWORD manquant : définissez-le dans backend/.env',
    );
  }

  await prisma.user.upsert({
    where: { email },
    update: {},
    create: {
      email,
      name: 'Admin',
      role: Role.ADMIN,
      passwordHash: await hash(password, 12),
    },
  });
  console.log(`Admin prêt : ${email}`);
}

main()
  .catch((error) => {
    console.error('Seed échoué :', error);
    process.exitCode = 1;
  })
  .finally(() => void prisma.$disconnect());

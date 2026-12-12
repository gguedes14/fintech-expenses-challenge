import { PrismaClient, TransactionType } from '../../generated/prisma/client';
import { hash } from 'bcrypt';

const prisma = new PrismaClient();

const SEED_USER = {
  name: 'Usuário Demo',
  email: 'demo@fintech.com',
  password: 'Senha@123',
};

const daysAgo = (days: number): Date => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - days);
  return date;
};

async function main(): Promise<void> {
  const user = await prisma.user.upsert({
    where: { email: SEED_USER.email },
    update: {},
    create: {
      name: SEED_USER.name,
      email: SEED_USER.email,
      password: await hash(SEED_USER.password, 10),
    },
  });

  const hasData = await prisma.category.count({ where: { userId: user.id } });

  if (hasData > 0) {
    console.log('Seed já aplicado, nada a fazer.');
    return;
  }

  const names = ['Alimentação', 'Transporte', 'Fornecedor', 'Receita de Cliente'];

  await prisma.category.createMany({
    data: names.map((name) => ({ name, userId: user.id })),
  });

  const categories = await prisma.category.findMany({
    where: { userId: user.id },
  });
  const idOf = (name: string): string =>
    categories.find((category) => category.name === name)!.id;

  const { EXPENSE, INCOME } = TransactionType;

  const rows = [
    { description: 'Almoço', amount: 45.9, type: EXPENSE, category: 'Alimentação', days: 1 },
    { description: 'Supermercado', amount: 320.5, type: EXPENSE, category: 'Alimentação', days: 5 },
    { description: 'Jantar equipe', amount: 180, type: EXPENSE, category: 'Alimentação', days: 12 },
    { description: 'Combustível', amount: 250, type: EXPENSE, category: 'Transporte', days: 3 },
    { description: 'Aplicativo de transporte', amount: 38.7, type: EXPENSE, category: 'Transporte', days: 9 },
    { description: 'Material de escritório', amount: 540, type: EXPENSE, category: 'Fornecedor', days: 7 },
    { description: 'Licença de software', amount: 890, type: EXPENSE, category: 'Fornecedor', days: 20 },
    { description: 'Projeto cliente A', amount: 4500, type: INCOME, category: 'Receita de Cliente', days: 2 },
    { description: 'Projeto cliente B', amount: 2800, type: INCOME, category: 'Receita de Cliente', days: 15 },
    { description: 'Consultoria', amount: 1200, type: INCOME, category: 'Receita de Cliente', days: 35 },
    { description: 'Almoço cliente', amount: 95, type: EXPENSE, category: 'Alimentação', days: 40 },
    { description: 'Estacionamento', amount: 60, type: EXPENSE, category: 'Transporte', days: 45 },
  ];

  await prisma.transaction.createMany({
    data: rows.map((row) => ({
      description: row.description,
      amount: row.amount,
      type: row.type,
      date: daysAgo(row.days),
      userId: user.id,
      categoryId: idOf(row.category),
    })),
  });

  console.log(`Seed aplicado: ${SEED_USER.email} / ${SEED_USER.password}`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());

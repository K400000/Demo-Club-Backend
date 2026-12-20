import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  // 1. สร้างชมรมก่อน (เพื่อให้ได้ id ไปผูกกับ members.club_id)
  const cyberGeek = await prisma.clubs.upsert({
    where: { name: 'Cyber Geek Club' },
    update: {},
    create: {
      name: 'Cyber Geek Club',
      description: 'ชมรมด้านเทคโนโลยีและพัฒนาซอฟต์แวร์ ม.เกษตรฯ ศรีราชา',
    },
  });

  await prisma.clubs.upsert({
    where: { name: 'Photography Club' },
    update: {},
    create: {
      name: 'Photography Club',
      description: 'ชมรมถ่ายภาพและตัดต่อวิดีโอ',
    },
  });

  // 2. สร้าง Admin ตั้งต้น โดยผูก club_id กับชมรมแรก
  const hashedPassword = await bcrypt.hash('Admin1234!', 10);
  await prisma.members.upsert({
    where: { email: 'admin@club.com' },
    update: { role: 'ADMIN' },
    create: {
      name: 'Super Admin',
      email: 'admin@club.com',
      password_hash: hashedPassword,
      role: 'ADMIN',
      club_id: cyberGeek.id,
    },
  });

  console.log('Seed data completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

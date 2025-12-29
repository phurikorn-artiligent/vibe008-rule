import { PrismaClient, UserRole } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  const users = [
    {
      name: 'Admin User',
      email: 'admin@example.com',
      password: hashedPassword,
      role: UserRole.ADMIN,
    },
    {
      name: 'Employee User',
      email: 'employee@example.com',
      password: hashedPassword,
      role: UserRole.EMPLOYEE,
    },
  ]

  console.log('Seeding users...')

  for (const u of users) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: { password: u.password, role: u.role },
      create: u,
    })
    console.log(`Created user with id: ${user.id} and role: ${user.role}`)
  }

  console.log('Seeding finished.')
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })

/**
 * Seed Script — Finance Dashboard System
 *
 * Creates demo users (1 admin, 1 analyst, 1 viewer) and 30 sample financial records.
 * Run: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const { User, ROLES } = require('./src/models/User');
const { Record, RECORD_TYPES } = require('./src/models/Record');
const connectDB = require('./src/config/db');

// ── Demo Users ──────────────────────────────────────────────────────────────
const demoUsers = [
  {
    name: 'Alice Admin',
    email: 'admin@finance.com',
    password: 'Admin@123',
    role: ROLES.ADMIN,
  },
  {
    name: 'Bob Analyst',
    email: 'analyst@finance.com',
    password: 'Analyst@123',
    role: ROLES.ANALYST,
  },
  {
    name: 'Victor Viewer',
    email: 'viewer@finance.com',
    password: 'Viewer@123',
    role: ROLES.VIEWER,
  },
];

// ── Sample Records Factory ──────────────────────────────────────────────────
const incomeCategories = ['salary', 'freelance', 'investment', 'rental', 'business'];
const expenseCategories = ['food', 'transport', 'utilities', 'healthcare', 'entertainment', 'education', 'shopping', 'insurance'];

const getRandomItem = (arr) => arr[Math.floor(Math.random() * arr.length)];
const getRandomAmount = (min, max) => parseFloat((Math.random() * (max - min) + min).toFixed(2));

const generateRecords = (adminId) => {
  const records = [];
  const now = new Date();

  for (let i = 0; i < 30; i++) {
    const type = i % 3 === 0 ? RECORD_TYPES.EXPENSE : RECORD_TYPES.INCOME; // 1/3 expenses
    const isIncome = type === RECORD_TYPES.INCOME;

    // Spread records across the last 12 months
    const daysAgo = Math.floor(Math.random() * 365);
    const date = new Date(now);
    date.setDate(now.getDate() - daysAgo);

    records.push({
      amount: isIncome ? getRandomAmount(500, 8000) : getRandomAmount(50, 2000),
      type,
      category: isIncome ? getRandomItem(incomeCategories) : getRandomItem(expenseCategories),
      date,
      notes: isIncome
        ? `Income from ${getRandomItem(['client project', 'consulting', 'monthly salary', 'investment return', 'property rent'])}`
        : `Payment for ${getRandomItem(['groceries', 'electricity bill', 'gas', 'monthly subscription', 'medical checkup', 'transport pass'])}`,
      createdBy: adminId,
    });
  }

  return records;
};

// ── Main Seed Function ───────────────────────────────────────────────────────
const seed = async () => {
  await connectDB();

  console.log('\n🌱 Starting database seed...\n');

  // Clear existing data
  await User.deleteMany({});
  await Record.deleteMany({}); // Now safe since pre-find hook no longer covers deleteMany
  console.log('🗑️  Cleared existing users and records');

  // Create users individually so the pre-save bcrypt hook fires for each
  const createdUsers = [];
  for (const userData of demoUsers) {
    const user = await User.create(userData);
    createdUsers.push(user);
  }
  const admin = createdUsers.find((u) => u.role === ROLES.ADMIN);
  console.log(`👤 Created ${createdUsers.length} users:`);
  createdUsers.forEach((u) => console.log(`   ${u.role.padEnd(8)} → ${u.email}`));

  // Create records
  const records = generateRecords(admin._id);
  await Record.insertMany(records);
  console.log(`📄 Created ${records.length} financial records`);

  // Summary
  const incomeCount = records.filter((r) => r.type === 'income').length;
  const expenseCount = records.filter((r) => r.type === 'expense').length;
  console.log(`   ${incomeCount} income records, ${expenseCount} expense records`);

  console.log('\n✅ Seed complete!\n');
  console.log('🔑 Demo credentials:');
  console.log('   Admin   → admin@finance.com    / Admin@123');
  console.log('   Analyst → analyst@finance.com  / Analyst@123');
  console.log('   Viewer  → viewer@finance.com   / Viewer@123\n');

  await mongoose.disconnect();
  process.exit(0);
};

seed().catch((err) => {
  console.error('❌ Seed failed:', err.message);
  process.exit(1);
});

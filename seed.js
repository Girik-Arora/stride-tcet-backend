/**
 * STRIDE TCET - Seed Script
 * Creates test accounts for all 3 roles
 * Run: node seed.js
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI;

const profileSchema = new mongoose.Schema({
  name: String,
  email: { type: String, unique: true, lowercase: true },
  password: { type: String, select: false },
  role: { type: String, enum: ['student', 'cp', 'hod'], default: 'student' },
  rollNumber: { type: String, default: '' },
  department: String,
  club: { type: String, default: '' },
  year: { type: String, default: 'FE' },
  totalHours: { type: Number, default: 0 },
  totalPoints: { type: Number, default: 0 },
  avatarUrl: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

const Profile = mongoose.model('Profile', profileSchema);

const accounts = [
  {
    name: 'CP - Girik Arora',
    email: 'cp@tcet.ac.in',
    password: 'cp123456',
    role: 'cp',
    department: 'Computer Engineering',
    club: 'CSI TCET',
    year: 'TE',
  },
  {
    name: 'HoD - Dr. Sharma',
    email: 'hod@tcet.ac.in',
    password: 'hod123456',
    role: 'hod',
    department: 'Computer Engineering',
    club: '',
    year: 'BE',
  },
  {
    name: 'Student - Test User',
    email: 'student@tcet.ac.in',
    password: 'student123',
    role: 'student',
    department: 'Computer Engineering',
    club: 'CSI TCET',
    year: 'SE',
    rollNumber: '21CE001',
  },
];

async function seed() {
  console.log('🔗 Connecting to MongoDB...');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected!\n');

  for (const acc of accounts) {
    try {
      const existing = await Profile.findOne({ email: acc.email }).select('+password');
      if (existing) {
        // Update role and password in case they changed
        const hashed = await bcrypt.hash(acc.password, 12);
        await Profile.updateOne({ email: acc.email }, { role: acc.role, password: hashed });
        console.log(`✏️  Updated  [${acc.role.toUpperCase().padEnd(7)}] ${acc.email}`);
      } else {
        const hashed = await bcrypt.hash(acc.password, 12);
        await Profile.create({ ...acc, password: hashed });
        console.log(`✅ Created  [${acc.role.toUpperCase().padEnd(7)}] ${acc.email}`);
      }
    } catch (err) {
      console.error(`❌ Failed   [${acc.role}] ${acc.email}: ${err.message}`);
    }
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🎉 Seed complete! Use these credentials:\n');
  console.log('  STUDENT  → student@tcet.ac.in  / student123');
  console.log('  CP       → cp@tcet.ac.in       / cp123456');
  console.log('  HOD      → hod@tcet.ac.in      / hod123456');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('Seed failed:', err.message);
  process.exit(1);
});

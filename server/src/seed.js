const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Department = require('./models/Department');

async function run() {
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI not set');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);

  await Promise.all([User.deleteMany({}), Department.deleteMany({})]);

  const [eng, hr] = await Department.insertMany([{ name: 'Engineering' }, { name: 'HR' }]);
  const hash = await bcrypt.hash('password123', 10);

  await User.create([
    {
      empCode: 'ADM001', name: 'Admin HR', email: 'admin@hrms.local',
      passwordHash: hash, role: 'admin', departmentId: hr._id,
      designation: 'HR Manager', isActive: true,
    },
    {
      empCode: 'EMP001', name: 'Alice Employee', email: 'alice@hrms.local',
      passwordHash: hash, role: 'employee', departmentId: eng._id,
      designation: 'Software Engineer', isActive: true,
    },
    {
      empCode: 'EMP002', name: 'Bob Employee', email: 'bob@hrms.local',
      passwordHash: hash, role: 'employee', departmentId: eng._id,
      designation: 'Software Engineer', isActive: true,
    },
  ]);

  console.log('Seed complete:');
  console.log('  admin@hrms.local / password123');
  console.log('  alice@hrms.local / password123');
  console.log('  bob@hrms.local   / password123');
  await mongoose.disconnect();
}

run().catch((e) => { console.error(e); process.exit(1); });

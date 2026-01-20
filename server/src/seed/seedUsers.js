const User = require('../models/User');

async function seedUsers() {
  const count = await User.countDocuments();
  if (count > 0) return;

  // Demo users
  await User.create([
    { username: 'receptionist', password: 'password', role: 'receptionist' },
    {
      username: 'dr-general',
      password: 'password',
      role: 'doctor',
      doctorName: 'Dr. Rajesh Sharma',
      department: 'General',
    },
    {
      username: 'dr-pediatrics',
      password: 'password',
      role: 'doctor',
      doctorName: 'Dr. Meera Nair',
      department: 'Pediatrics',
    },
    {
      username: 'dr-cardiology',
      password: 'password',
      role: 'doctor',
      doctorName: 'Dr. Arjun Verma',
      department: 'Cardiology',
    },
    {
      username: 'dr-orthopedics',
      password: 'password',
      role: 'doctor',
      doctorName: 'Dr. Kavita Rao',
      department: 'Orthopedics',
    },
    {
      username: 'dr-emergency',
      password: 'password',
      role: 'doctor',
      doctorName: 'Dr. Sanjay Kulkarni',
      department: 'Emergency',
    },
  ]);

  console.log('Seeded demo users');
}

module.exports = { seedUsers };


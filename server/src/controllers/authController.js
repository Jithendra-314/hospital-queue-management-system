const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { getConnectionStatus } = require('../config/db');

// In-memory demo users fallback when MongoDB is not connected
const demoUsers = [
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
];

exports.login = async (req, res, next) => {
  try {
    const rawUsername = req.body?.username;
    const rawPassword = req.body?.password;
    const username = typeof rawUsername === 'string' ? rawUsername.trim().toLowerCase() : rawUsername;
    const password = typeof rawPassword === 'string' ? rawPassword.trim() : rawPassword;
    
    if (!username || !password) {
      return res.status(400).json({ message: 'username and password are required' });
    }

    let user = null;
    const useDB = getConnectionStatus();

    // Always check demo users first (they always work)
    user = demoUsers.find((u) => u.username === username && u.password === password);
    
    // If MongoDB is connected and demo user not found, also check DB
    if (useDB && !user) {
      try {
        const dbUser = await User.findOne({ username }).lean();
        if (dbUser && dbUser.password === password) {
          user = dbUser;
        }
      } catch (dbErr) {
        // If DB query fails, we already have demo user fallback
        console.warn('DB query failed, using demo users:', dbErr.message);
      }
    }

    if (!user) {
      console.log(`Login failed for username: ${username} (password provided: ${password ? 'yes' : 'no'})`);
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      {
        username: user.username,
        role: user.role,
        doctorName: user.doctorName,
        department: user.department,
      },
      process.env.JWT_SECRET || 'dev-secret',
      { expiresIn: '8h' }
    );

    return res.json({
      token,
      user: {
        username: user.username,
        role: user.role,
        doctorName: user.doctorName,
        department: user.department,
      },
    });
  } catch (err) {
    return next(err);
  }
};


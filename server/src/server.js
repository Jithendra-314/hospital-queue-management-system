const app = require('./app');
const dotenv = require('dotenv');
const { connectDB } = require('./config/db');
const { seedUsers } = require('./seed/seedUsers');

// Change default port to 5001 to avoid conflicts on 5000
const PORT = process.env.PORT || 5001;

dotenv.config();

(async () => {
  try {
    const { connected } = await connectDB();
    if (connected) {
      await seedUsers();
    }

    app.listen(PORT, () => {
      console.log(`Hospital Queue API running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
})();


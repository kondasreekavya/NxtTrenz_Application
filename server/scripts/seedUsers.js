const bcrypt = require('bcryptjs');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const sequelize = require('../config/database');
const { User } = require('../models');

async function ensureUser({ username, email, password, role = 'user', isActive = true }) {
  let user = await User.findOne({ where: { username } });
  if (!user) {
    // Use model hooks to hash the password on create
    user = await User.create({ username, email, password, role, isActive });
    // eslint-disable-next-line no-console
    console.log(`Created user: ${username} (${role})`);
  } else {
    // Optionally update password/role/active if needed
    const update = {};
    if (password) update.password = password; // hook will hash on update
    if (role && user.role !== role) update.role = role;
    if (typeof isActive === 'boolean' && user.isActive !== isActive) update.isActive = isActive;
    if (Object.keys(update).length > 0) {
      await user.update(update);
      // eslint-disable-next-line no-console
      console.log(`Updated user: ${username}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`User exists: ${username}`);
    }
  }
}

async function main() {
  try {
    await sequelize.authenticate();
    // eslint-disable-next-line no-console
    console.log('DB connected. Syncing models...');
    await sequelize.sync({ alter: true });

    await ensureUser({
      username: 'admin',
      email: 'admin@nxttrenz.local',
      password: 'Admin@123',
      role: 'admin',
      isActive: true,
    });

    await ensureUser({
      username: 'demo',
      email: 'demo@nxttrenz.local',
      password: 'Demo@123',
      role: 'user',
      isActive: true,
    });

    // eslint-disable-next-line no-console
    console.log('Seeding complete. You can now login with:');
    // eslint-disable-next-line no-console
    console.log('- admin / Admin@123 (admin)');
    // eslint-disable-next-line no-console
    console.log('- demo / Demo@123 (user)');
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error('Seeding failed:', err.message);
    process.exit(1);
  } finally {
    await sequelize.close();
  }
}

main();



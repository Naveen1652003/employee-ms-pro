const { User } = require('./src/models');

const checkUsers = async () => {
    const users = await User.findAll({ attributes: ['id', 'username', 'email', 'role'] });
    console.log(users.map(u => u.toJSON()));
};

checkUsers().catch(console.error).finally(() => process.exit(0));

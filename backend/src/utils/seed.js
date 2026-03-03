const { sequelize, User, Product, Customer } = require('../models');
const bcrypt = require('bcryptjs');

const seed = async () => {
    try {
        await sequelize.sync({ force: true });
        console.log('Database synced');

        const hashedPassword = await bcrypt.hash('admin123', 10);
        await User.create({
            username: 'admin',
            email: 'admin@example.com',
            password: hashedPassword,
            role: 'Admin'
        });

        await Product.bulkCreate([
            { name: 'Laptop', description: 'High performance laptop', sku: 'LAP-001', price: 1200.00, stock: 10, category: 'Electronics' },
            { name: 'Smartphone', description: 'Latest model smartphone', sku: 'PHN-001', price: 800.00, stock: 25, category: 'Electronics' },
            { name: 'Coffee Mug', description: 'Ceramic coffee mug', sku: 'MG-001', price: 15.00, stock: 100, category: 'Kitchenware' }
        ]);

        await Customer.create({
            firstName: 'John',
            lastName: 'Doe',
            email: 'john@example.com',
            phone: '1234567890',
            address: '123 Main St, New York'
        });

        console.log('Seeding complete');
        process.exit(0);
    } catch (error) {
        console.error('Seeding failed:', error);
        process.exit(1);
    }
};

seed();

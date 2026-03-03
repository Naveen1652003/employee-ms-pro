const { Product } = require('./src/models');

const categories = ['Electronics', 'Home & Kitchen', 'Fashion', 'Sports', 'Appliances'];
const subCats = {
    'Electronics': ['Laptop', 'Smartphone', 'Headphones', 'Smartwatch', 'Monitor'],
    'Home & Kitchen': ['Coffee Maker', 'Air Fryer', 'Blender', 'Toaster', 'Mixer'],
    'Fashion': ['T-shirt', 'Jeans', 'Jacket', 'Shoes', 'Hat'],
    'Sports': ['Bicycle', 'Yoga Mat', 'Dumbbells', 'Football', 'Tennis Racket'],
    'Appliances': ['Washing Machine', 'Refrigerator', 'Microwave', 'Dishwasher', 'Vacuum']
};

async function addDummyData() {
    console.log('Adding 25 more products...');
    for (let i = 0; i < 25; i++) {
        const category = categories[Math.floor(Math.random() * categories.length)];
        const sub = subCats[category][Math.floor(Math.random() * subCats[category].length)];
        await Product.create({
            name: `${sub} Pro ${i + 10}`,
            description: `Experience the best-in-class performance with our ${sub} Pro series. Feature-rich, elegant, and durable.`,
            price: (Math.random() * 500 + 50).toFixed(2),
            category: category,
            stock: Math.floor(Math.random() * 100),
            sku: `PRD-${Date.now()}-${i}`,
            image: `https://images.unsplash.com/photo-${i + 1000}?auto=format&fit=crop&q=80&w=400`
        });
    }
    console.log('Dummy data added!');
    process.exit(0);
}

addDummyData();

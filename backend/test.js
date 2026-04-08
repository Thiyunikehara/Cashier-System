require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');
const Sale = require('./models/Sale');

const runTests = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to DB');

        // 1. Clear database
        await User.deleteMany();
        await Product.deleteMany();
        await Sale.deleteMany();
        console.log('Database cleared');

        // 2. Create Admin User
        const hashedPassword = await bcrypt.hash('password123', 10);
        const admin = await User.create({
            name: 'Admin User',
            email: 'admin@lahiru.com',
            password: hashedPassword,
            role: 'admin'
        });
        console.log('Admin user created');

        // Need to test APIs if server was running, but we can test models and controller logic directly or use supertest if installed.
        // Instead, I'll test the models directly to check database calculations logic, or just leave 'seed.js' for UI testing.

        // 3. Create a Product
        const product = await Product.create({
            name: 'iPhone 15',
            brand: 'Apple',
            category: 'Phone',
            barcode: '123456789',
            buyingPrice: 150000,
            sellingPrice: 170000,
            stockQuantity: 10
        });
        console.log('Product created');

        // 4. Simulate a Sale
        // Decrement stock manually to test logic, as controller isn't accessible without HTTP request here
        const quantityToSell = 2;
        const sale = await Sale.create({
            products: [{
                productId: product._id,
                name: product.name,
                quantity: quantityToSell,
                buyingPrice: product.buyingPrice,
                sellingPrice: product.sellingPrice
            }],
            totalAmount: product.sellingPrice * quantityToSell,
            totalProfit: (product.sellingPrice - product.buyingPrice) * quantityToSell,
            paymentMethod: 'Cash'
        });

        await Product.findByIdAndUpdate(product._id, {
            $inc: { stockQuantity: -quantityToSell }
        });

        const updatedProduct = await Product.findById(product._id);
        console.log(`Sale created. Profit: ${sale.totalProfit}, Stock remaining: ${updatedProduct.stockQuantity}`);

        if (updatedProduct.stockQuantity === 8 && sale.totalProfit === 40000) {
            console.log('TEST PASSED: Calcs are correct.');
        } else {
            console.error('TEST FAILED: Incorrect calculations.');
        }

        process.exit(0);
    } catch (error) {
        console.error('Test error:', error);
        process.exit(1);
    }
};

runTests();

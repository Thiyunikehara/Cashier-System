require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to Database');

        // Remove the manually added user if it exists to prevent duplicate key errors
        await User.deleteOne({ email: 'admin_LahiruMobiles@gmail.com' });

        // Hash the password properly
        const hashedPassword = await bcrypt.hash('Admin@Lahiru$Mobiles2020', 10);

        // Create the user the correct way
        const adminUser = await User.create({
            name: 'LahiruMobilesAdmin',
            email: 'admin_LahiruMobiles@gmail.com',
            password: hashedPassword,
            role: 'admin'
        });

        console.log('✅ Admin User Successfully Seeded!');
        console.log(`Email: ${adminUser.email}`);
        process.exit(0);
    } catch (error) {
        console.error('Error seeding admin user:', error);
        process.exit(1);
    }
};

seedAdmin();

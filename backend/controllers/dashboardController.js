const Sale = require('../models/Sale');
const Product = require('../models/Product');

const getDashboardStats = async (req, res) => {
    try {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get today's sales
        const todaySales = await Sale.find({ date: { $gte: today } });

        const todayTotalSales = todaySales.reduce((acc, sale) => acc + sale.totalAmount, 0);
        const todayTotalProfit = todaySales.reduce((acc, sale) => acc + sale.totalProfit, 0);

        // Get total products count
        const totalProducts = await Product.countDocuments();

        // Get low stock products (less than 10)
        const lowStockProducts = await Product.find({ stockQuantity: { $lt: 10 } }).limit(5);

        // Get recent transactions
        const recentTransactions = await Sale.find().sort({ date: -1 }).limit(5);

        res.json({
            todayTotalSales,
            todayTotalProfit,
            totalProducts,
            salesCount: todaySales.length,
            lowStockProducts,
            recentTransactions
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getDashboardStats };

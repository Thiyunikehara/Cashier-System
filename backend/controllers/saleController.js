const Sale = require('../models/Sale');
const Product = require('../models/Product');

// Create a sale
const createSale = async (req, res) => {
    try {
        const { products, paymentMethod } = req.body;

        if (!products || products.length === 0) {
            return res.status(400).json({ message: 'No products in sale' });
        }

        let totalAmount = 0;
        let totalProfit = 0;
        const saleProducts = [];

        // Calculate totals and check stock
        for (let item of products) {
            const dbProduct = await Product.findById(item.productId);

            if (!dbProduct) {
                return res.status(404).json({ message: `Product not found: ${item.name}` });
            }

            if (dbProduct.stockQuantity < item.quantity) {
                return res.status(400).json({ message: `Insufficient stock for ${dbProduct.name}` });
            }

            const lineTotalAmount = dbProduct.sellingPrice * item.quantity;
            const profitPerItem = dbProduct.sellingPrice - dbProduct.buyingPrice;
            const lineTotalProfit = profitPerItem * item.quantity;

            totalAmount += lineTotalAmount;
            totalProfit += lineTotalProfit;

            saleProducts.push({
                productId: dbProduct._id,
                name: dbProduct.name,
                quantity: item.quantity,
                buyingPrice: dbProduct.buyingPrice,
                sellingPrice: dbProduct.sellingPrice
            });
        }

        // Create the sale
        const sale = new Sale({
            products: saleProducts,
            totalAmount,
            totalProfit,
            paymentMethod
        });

        const createdSale = await sale.save();

        // Decrement stock
        for (let item of saleProducts) {
            await Product.findByIdAndUpdate(item.productId, {
                $inc: { stockQuantity: -item.quantity }
            });
        }

        res.status(201).json(createdSale);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get all sales
const getSales = async (req, res) => {
    try {
        const sales = await Sale.find({}).sort({ date: -1 });
        res.json(sales);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get sale by ID
const getSaleById = async (req, res) => {
    try {
        const sale = await Sale.findById(req.params.id);
        if (sale) {
            res.json(sale);
        } else {
            res.status(404).json({ message: 'Sale not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    createSale,
    getSales,
    getSaleById
};

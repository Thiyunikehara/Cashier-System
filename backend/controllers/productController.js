const Product = require('../models/Product');

// Get all products
const getProducts = async (req, res) => {
    try {
        const products = await Product.find({});
        res.json(products);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get product by id
const getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Get product by barcode
const getProductByBarcode = async (req, res) => {
    try {
        const product = await Product.findOne({ barcode: req.params.barcode });
        if (product) {
            res.json(product);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Create a product
const createProduct = async (req, res) => {
    try {
        const { name, brand, category, barcode, buyingPrice, sellingPrice, stockQuantity } = req.body;

        // Check if barcode already exists
        const productExists = await Product.findOne({ barcode });
        if (productExists) {
            return res.status(400).json({ message: 'Product with this barcode already exists' });
        }

        const product = new Product({
            name,
            brand,
            category,
            barcode,
            buyingPrice,
            sellingPrice,
            stockQuantity
        });

        const createdProduct = await product.save();
        res.status(201).json(createdProduct);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Update a product
const updateProduct = async (req, res) => {
    try {
        const { name, brand, category, barcode, buyingPrice, sellingPrice, stockQuantity } = req.body;
        const product = await Product.findById(req.params.id);

        if (product) {
            product.name = name || product.name;
            product.brand = brand || product.brand;
            product.category = category || product.category;
            product.barcode = barcode || product.barcode;
            product.buyingPrice = buyingPrice || product.buyingPrice;
            product.sellingPrice = sellingPrice || product.sellingPrice;

            // Allow 0 for stockQuantity but ignore undefined
            if (stockQuantity !== undefined) {
                product.stockQuantity = stockQuantity;
            }

            const updatedProduct = await product.save();
            res.json(updatedProduct);
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// Delete a product
const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (product) {
            await Product.deleteOne({ _id: product._id });
            res.json({ message: 'Product removed' });
        } else {
            res.status(404).json({ message: 'Product not found' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = {
    getProducts,
    getProductById,
    getProductByBarcode,
    createProduct,
    updateProduct,
    deleteProduct
};

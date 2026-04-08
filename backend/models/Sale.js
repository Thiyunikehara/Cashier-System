const mongoose = require('mongoose');

const saleSchema = new mongoose.Schema({
    products: [{
        productId: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        name: { type: String, required: true },
        quantity: { type: Number, required: true },
        buyingPrice: { type: Number, required: true },
        sellingPrice: { type: Number, required: true }
    }],
    totalAmount: { type: Number, required: true },
    totalProfit: { type: Number, required: true },
    paymentMethod: { type: String, enum: ['Cash', 'Card'], required: true },
    date: { type: Date, default: Date.now }
}, { timestamps: true });

module.exports = mongoose.model('Sale', saleSchema);

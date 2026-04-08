import { useState, useRef, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { ScanBarcode, Trash2, CreditCard, Banknote, Receipt, Printer } from 'lucide-react';

const POSBilling = () => {
    const [barcode, setBarcode] = useState('');
    const [cart, setCart] = useState([]);
    const [paymentMethod, setPaymentMethod] = useState('Cash');
    const [receivedAmount, setReceivedAmount] = useState('');
    const [checkoutSuccess, setCheckoutSuccess] = useState(false);
    const [lastSaleData, setLastSaleData] = useState(null);
    const barcodeInputRef = useRef(null);

    // Focus barcode input on mount and after actions
    useEffect(() => {
        if (barcodeInputRef.current) {
            barcodeInputRef.current.focus();
        }
    }, [cart, checkoutSuccess]);

    const handleScan = async (e) => {
        e.preventDefault();
        if (!barcode.trim()) return;

        try {
            const { data } = await api.get(`/products/barcode/${barcode}`);

            const existingItem = cart.find(item => item._id === data._id);

            if (existingItem) {
                if (existingItem.quantity >= data.stockQuantity) {
                    alert(`තවදුරටත් එක් කළ නොහැක. තොගයේ ඇත්තේ ${data.stockQuantity} ක් පමණි.`);
                    setBarcode('');
                    return;
                }
                setCart(cart.map(item =>
                    item._id === data._id ? { ...item, quantity: item.quantity + 1 } : item
                ));
            } else {
                if (data.stockQuantity < 1) {
                    alert('තොග අවසන්');
                    setBarcode('');
                    return;
                }
                setCart([...cart, { ...data, quantity: 1 }]);
            }
            setBarcode('');
        } catch (error) {
            alert(error.response?.data?.message || 'නිෂ්පාදනය හමු නොවීය');
            setBarcode('');
        }
    };

    const updateQuantity = (id, newQuantity) => {
        if (newQuantity < 1) return;
        const item = cart.find(i => i._id === id);
        if (newQuantity > item.stockQuantity) {
            alert(`තොගයේ ඇත්තේ ${item.stockQuantity} ක් පමණි`);
            return;
        }
        setCart(cart.map(item =>
            item._id === id ? { ...item, quantity: newQuantity } : item
        ));
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item._id !== id));
    };

    const totalAmount = cart.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0);
    const balance = receivedAmount ? parseFloat(receivedAmount) - totalAmount : 0;

    const handleCheckout = async () => {
        if (cart.length === 0) {
            alert('කරුණාකර කරත්තයට භාණ්ඩ එක් කරන්න (Please add items to cart)');
            return;
        }
        if (parseFloat(receivedAmount || 0) < totalAmount) {
            alert('ලැබුණු මුදල මුළු මුදලට වඩා අඩුය (Received amount is less than total)');
            return;
        }

        const saleData = {
            products: cart.map(item => ({
                productId: item._id,
                name: item.name,
                quantity: item.quantity,
                buyingPrice: item.buyingPrice,
                sellingPrice: item.sellingPrice
            })),
            paymentMethod
        };

        try {
            const { data } = await api.post('/sales', saleData);
            const completedSale = data; // Assuming backend returns the saved sale
            setLastSaleData({ ...saleData, totalAmount, receivedAmount, balance, _id: completedSale._id || 'NEW-SALE' });
            setCheckoutSuccess(true);
            setCart([]);
            setReceivedAmount('');
            // Removing the 3 second timeout for checkout success so the user can easily click "Print"
        } catch (error) {
            alert('විකුණුම අසාර්ථකයි: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-8rem)]">
            {/* Left Area: Scanner and Cart */}
            <div className="flex-1 flex flex-col space-y-4">
                {checkoutSuccess && (
                    <div className="bg-secondary/10 text-secondary p-4 rounded-lg flex items-center justify-between">
                        <div className="flex items-center">
                            <Receipt className="w-5 h-5 mr-2" />
                            <span className="font-semibold">විකුණුම සාර්ථකව සම්පූර්ණ කරන ලදී!</span>
                        </div>
                        <div className="flex space-x-2">
                            <Button onClick={() => window.print()} className="bg-secondary hover:bg-blue-800 text-white">
                                <Printer className="w-4 h-4 mr-2" /> බිල්පත මුද්‍රණය කරන්න (Print)
                            </Button>
                            <Button variant="outline" onClick={() => { setCheckoutSuccess(false); setLastSaleData(null); }} className="bg-white">
                                නව බිල්පතක්
                            </Button>
                        </div>
                    </div>
                )}

                <Card className="flex-shrink-0">
                    <CardContent className="p-4">
                        <form onSubmit={handleScan} className="flex gap-2">
                            <div className="relative flex-1">
                                <ScanBarcode className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
                                <Input
                                    ref={barcodeInputRef}
                                    placeholder="තීරු කේතය (barcode) ස්කෑන් කරන්න හෝ යතුරුලියනය කරන්න..."
                                    className="pl-10 h-12 text-lg"
                                    value={barcode}
                                    onChange={(e) => setBarcode(e.target.value)}
                                    autoFocus
                                />
                            </div>
                            <Button type="submit" className="h-12 px-8">එක් කරන්න</Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="flex-1 overflow-hidden flex flex-col">
                    <CardHeader className="bg-gray-50 border-b py-3 flex-shrink-0">
                        <CardTitle className="text-lg">සාප්පු කරත්තය (අයිතම {cart.length})</CardTitle>
                    </CardHeader>
                    <div className="flex-1 overflow-auto">
                        <Table>
                            <TableHeader className="sticky top-0 bg-white shadow-sm z-10">
                                <TableRow>
                                    <TableHead>නිෂ්පාදනය</TableHead>
                                    <TableHead>මිල (රු.)</TableHead>
                                    <TableHead className="w-32">ප්‍රමාණය</TableHead>
                                    <TableHead>අනු එකතුව (රු.)</TableHead>
                                    <TableHead className="w-16"></TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {cart.map((item) => (
                                    <TableRow key={item._id}>
                                        <TableCell>
                                            <div className="font-medium">{item.name}</div>
                                            <div className="text-xs text-gray-500">{item.barcode}</div>
                                        </TableCell>
                                        <TableCell>Rs. {item.sellingPrice}</TableCell>
                                        <TableCell>
                                            <div className="flex items-center space-x-2">
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-6 w-6 rounded"
                                                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                                                >-</Button>
                                                <span className="w-8 text-center">{item.quantity}</span>
                                                <Button
                                                    variant="outline"
                                                    size="icon"
                                                    className="h-6 w-6 rounded"
                                                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                                                >+</Button>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-semibold">Rs. {item.sellingPrice * item.quantity}</TableCell>
                                        <TableCell>
                                            <Button variant="ghost" size="icon" onClick={() => removeFromCart(item._id)}>
                                                <Trash2 className="w-4 h-4 text-red-500" />
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))}
                                {cart.length === 0 && (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-12 text-gray-500">
                                            කරත්තය හිස්ය. එක් කිරීමට නිෂ්පාදන ස්කෑන් කරන්න.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </Card>
            </div>

            {/* Right Area: Payment Summary */}
            <Card className="w-full lg:w-96 flex flex-col flex-shrink-0 bg-gray-50">
                <CardHeader className="bg-gray-900 text-white rounded-t-xl">
                    <CardTitle className="text-white">ගෙවීම් සාරාංශය</CardTitle>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col p-6 space-y-6">
                    <div className="space-y-4 flex-1">
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-600">මුළු අයිතම ගණන</span>
                            <span className="font-semibold">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>
                        </div>

                        <div className="pt-4 border-t border-gray-200">
                            <div className="flex justify-between items-end">
                                <span className="text-xl text-gray-600">මුළු මුදල</span>
                                <span className="text-4xl font-bold text-primary">Rs. {totalAmount.toLocaleString()}</span>
                            </div>
                        </div>

                        <div className="pt-6 space-y-3">
                            <label className="text-sm font-medium text-gray-700">ගෙවුම් ක්‍රමය</label>
                            <div className="grid grid-cols-2 gap-3">
                                <Button
                                    type="button"
                                    onClick={() => setPaymentMethod('Cash')}
                                    className={`w-full justify-center h-12 text-base transition-colors font-semibold border ${paymentMethod === 'Cash'
                                        ? 'bg-green-600 text-white hover:bg-green-700 border-green-600'
                                        : 'bg-green-500/80 text-white hover:bg-green-500 hover:text-white border-green-500/80 hover:border-green-500'
                                        }`}
                                >
                                    <Banknote className="w-5 h-5 mr-2" /> මුදල්
                                </Button>
                                <Button
                                    type="button"
                                    onClick={() => {
                                        setPaymentMethod('Card');
                                        setReceivedAmount(totalAmount.toString());
                                    }}
                                    className={`w-full justify-center h-12 text-base transition-colors font-semibold border ${paymentMethod === 'Card'
                                        ? 'bg-blue-600 text-white hover:bg-blue-700 border-blue-600'
                                        : 'bg-blue-500/80 text-white hover:bg-blue-500 hover:text-white border-blue-500/80 hover:border-blue-500'
                                        }`}
                                >
                                    <CreditCard className="w-5 h-5 mr-2" /> කාඩ්පත
                                </Button>
                            </div>
                        </div>

                        <div className="pt-4 space-y-4">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-700">ලැබුණු මුදල (රු.)</label>
                                <Input
                                    type="number"
                                    className="h-14 text-2xl font-bold"
                                    value={receivedAmount}
                                    onChange={(e) => setReceivedAmount(e.target.value)}
                                    placeholder="0.00"
                                />
                            </div>
                            <div className="flex justify-between text-lg p-3 bg-white rounded-lg border border-gray-200 shadow-sm">
                                <span className="text-gray-600">ඉතිරි මුදල</span>
                                <span className={`font-bold ${balance < 0 ? 'text-red-500' : 'text-secondary'}`}>
                                    Rs. {balance.toLocaleString()}
                                </span>
                            </div>
                        </div>
                    </div>

                    <Button
                        className="w-full h-16 text-xl font-bold shadow-lg bg-green-600 hover:bg-green-700 text-white"
                        onClick={handleCheckout}
                    >
                        විකුණුම සම්පූර්ණ කරන්න
                    </Button>
                </CardContent>
            </Card>

            {/* Print Receipt Section - Hidden on Screen, Visible on Print */}
            {lastSaleData && (
                <div className="hidden print:block absolute top-0 left-0 w-full bg-white text-black p-8 font-mono text-sm">
                    <div className="text-center mb-6">
                        <img src="/Logo1.png" alt="Lahiru Mobiles" className="h-16 mx-auto mb-2" />
                        <h2 className="text-xl font-bold">Lahiru Mobiles</h2>
                        <p>No 123, Main Street, City</p>
                        <p>Tel: 011-2345678</p>
                        <p className="mt-2 text-xs border-b border-dashed pb-2">
                            Date: {new Date().toLocaleString()} <br />
                            Receipt No: {lastSaleData._id}
                        </p>
                    </div>

                    <table className="w-full mb-4">
                        <thead>
                            <tr className="border-b border-dashed">
                                <th className="text-left py-1">Item</th>
                                <th className="text-right py-1">Qty</th>
                                <th className="text-right py-1">Price</th>
                                <th className="text-right py-1">Amount</th>
                            </tr>
                        </thead>
                        <tbody>
                            {lastSaleData.products.map((item, index) => (
                                <tr key={index}>
                                    <td className="py-1">{item.name}</td>
                                    <td className="text-right py-1">{item.quantity}</td>
                                    <td className="text-right py-1">{item.sellingPrice.toFixed(2)}</td>
                                    <td className="text-right py-1">{(item.sellingPrice * item.quantity).toFixed(2)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="border-t border-dashed pt-2 space-y-1">
                        <div className="flex justify-between font-bold text-base">
                            <span>Total Amount:</span>
                            <span>Rs. {lastSaleData.totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Payment Method:</span>
                            <span>{lastSaleData.paymentMethod}</span>
                        </div>
                        {lastSaleData.paymentMethod === 'Cash' && (
                            <>
                                <div className="flex justify-between">
                                    <span>Cash Received:</span>
                                    <span>Rs. {parseFloat(lastSaleData.receivedAmount || 0).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Balance:</span>
                                    <span>Rs. {lastSaleData.balance.toFixed(2)}</span>
                                </div>
                            </>
                        )}
                    </div>

                    <div className="text-center mt-8 border-t border-dashed pt-4">
                        <p>Thank you for shopping with us!</p>
                        <p className="text-xs mt-1">Software by Antigravity</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default POSBilling;

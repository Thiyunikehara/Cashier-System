import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Search, Eye, Printer } from 'lucide-react';

const SalesHistory = () => {
    const [sales, setSales] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSale, setSelectedSale] = useState(null);

    useEffect(() => {
        const fetchSales = async () => {
            try {
                const { data } = await api.get('/sales');
                setSales(data);
            } catch (error) {
                console.error('Error fetching sales:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSales();
    }, []);

    const filteredSales = sales.filter(sale =>
        sale._id.includes(searchTerm) ||
        new Date(sale.date).toLocaleDateString().includes(searchTerm)
    );

    if (loading) return <div className="p-6">විකුණුම් ඉතිහාසය පූරණය වෙමින් පවතී...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">විකුණුම් ඉතිහාසය</h1>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="ID හෝ දිනය අනුව සොයන්න..."
                            className="pl-9"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>බිල්පත් අංකය (ID)</TableHead>
                                <TableHead>දිනය සහ වේලාව</TableHead>
                                <TableHead>අයිතම</TableHead>
                                <TableHead>මුළු මුදල</TableHead>
                                <TableHead>ගෙවීම</TableHead>
                                <TableHead className="text-right">ක්‍රියා</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredSales.map((sale) => (
                                <TableRow key={sale._id}>
                                    <TableCell className="font-mono text-xs">{sale._id}</TableCell>
                                    <TableCell>
                                        {new Date(sale.date).toLocaleDateString()} {new Date(sale.date).toLocaleTimeString()}
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex flex-col gap-0.5">
                                            {sale.products.map((p, idx) => (
                                                <div key={idx} className="text-sm truncate w-48" title={p.name}>
                                                    {p.name} <span className="text-gray-500 text-xs">x{p.quantity}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-semibold text-primary">Rs. {sale.totalAmount.toLocaleString()}</TableCell>
                                    <TableCell>
                                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${sale.paymentMethod === 'Cash' ? 'bg-secondary/10 text-secondary' : 'bg-blue-100 text-blue-800'}`}>
                                            {sale.paymentMethod}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="sm" onClick={() => setSelectedSale(sale)}>
                                            <Eye className="w-4 h-4 mr-1" /> බලන්න
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredSales.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-6 text-gray-500">
                                        විකුණුම් වාර්තා කිසිවක් හමු නොවීය.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Sale Details Modal */}
            {selectedSale && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 pt-10">
                    <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
                        <CardHeader className="border-b flex flex-row items-center justify-between shrink-0">
                            <CardTitle>බිල්පත් විස්තර</CardTitle>
                            <div className="flex space-x-2">
                                <Button variant="outline" size="sm" onClick={() => window.print()} className="print:hidden">
                                    <Printer className="w-4 h-4 mr-2" /> මුද්‍රණය කරන්න (Print)
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => setSelectedSale(null)} className="print:hidden">✕</Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-6 overflow-y-auto flex-1">
                            <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
                                <div>
                                    <p className="text-gray-500">බිල්පත් අංකය</p>
                                    <p className="font-mono">{selectedSale._id}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-500">දිනය</p>
                                    <p>{new Date(selectedSale.date).toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">ගෙවුම් ක්‍රමය</p>
                                    <p className="font-semibold">{selectedSale.paymentMethod}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-gray-500">මුළු ලාභය (පරිපාලක සඳහා)</p>
                                    <p className="text-secondary font-semibold">Rs. {selectedSale.totalProfit.toLocaleString()}</p>
                                </div>
                            </div>

                            <div className="border rounded-lg overflow-hidden">
                                <Table>
                                    <TableHeader className="bg-gray-50">
                                        <TableRow>
                                            <TableHead>අයිතමය</TableHead>
                                            <TableHead className="text-right">ඒකක මිල</TableHead>
                                            <TableHead className="text-right">ප්‍රමාණය</TableHead>
                                            <TableHead className="text-right">එකතුව</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {selectedSale.products.map((item, idx) => (
                                            <TableRow key={idx}>
                                                <TableCell className="font-medium">{item.name}</TableCell>
                                                <TableCell className="text-right">Rs. {item.sellingPrice.toLocaleString()}</TableCell>
                                                <TableCell className="text-right">{item.quantity}</TableCell>
                                                <TableCell className="text-right font-semibold">Rs. {(item.sellingPrice * item.quantity).toLocaleString()}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="mt-6 flex justify-end">
                                <div className="w-64 space-y-2">
                                    <div className="flex justify-between text-lg font-bold">
                                        <span>මහ එකතුව:</span>
                                        <span className="text-primary">Rs. {selectedSale.totalAmount.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
            {/* Print Receipt Section - Hidden on Screen, Visible on Print */}
            {selectedSale && (
                <div className="hidden print:block absolute top-0 left-0 w-full bg-white text-black p-8 font-mono text-sm z-[100]">
                    <div className="text-center mb-6">
                        <img src="/Logo1.png" alt="Lahiru Mobiles" className="h-16 mx-auto mb-2" />
                        <h2 className="text-xl font-bold">Lahiru Mobiles</h2>
                        <p>No 123, Main Street, City</p>
                        <p>Tel: 011-2345678</p>
                        <p className="mt-2 text-xs border-b border-dashed pb-2">
                            Date: {new Date(selectedSale.date).toLocaleString()} <br />
                            Receipt No: {selectedSale._id}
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
                            {selectedSale.products.map((item, index) => (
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
                            <span>Rs. {selectedSale.totalAmount.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Payment Method:</span>
                            <span>{selectedSale.paymentMethod}</span>
                        </div>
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

export default SalesHistory;

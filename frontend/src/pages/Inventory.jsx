import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { AlertCircle, PackageCheck } from 'lucide-react';
import { cn } from '../components/ui/Card'; // reuse from any component with cn exported, or redefine

const Inventory = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data);
        } catch (error) {
            console.error('Error fetching inventory:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    if (loading) return <div className="p-6">තොග පූරණය වෙමින් පවතී...</div>;

    const lowStock = products.filter(p => p.stockQuantity < 10);
    const outOfStock = products.filter(p => p.stockQuantity === 0);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">තොග නිරීක්ෂණය</h1>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                <Card className="border-l-4 border-l-red-500">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">තොග අවසන්</p>
                                <h2 className="text-3xl font-bold text-gray-900 mt-1">{outOfStock.length}</h2>
                            </div>
                            <div className="p-3 bg-red-100 rounded-full">
                                <AlertCircle className="w-6 h-6 text-red-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
                <Card className="border-l-4 border-l-yellow-500">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">අඩු තොග පවතින (10 ට අඩු)</p>
                                <h2 className="text-3xl font-bold text-gray-900 mt-1">{lowStock.length}</h2>
                            </div>
                            <div className="p-3 bg-yellow-100 rounded-full">
                                <PackageCheck className="w-6 h-6 text-yellow-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>වත්මන් තත්ත්ව දළ විශ්ලේෂණය</CardTitle>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>නිෂ්පාදනයේ නම</TableHead>
                                <TableHead>වර්ගය</TableHead>
                                <TableHead>තොග මට්ටම</TableHead>
                                <TableHead>තත්ත්වය</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {products.map((product) => (
                                <TableRow key={product._id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.category}</TableCell>
                                    <TableCell>{product.stockQuantity}</TableCell>
                                    <TableCell>
                                        {product.stockQuantity === 0 ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                තොග අවසන්
                                            </span>
                                        ) : product.stockQuantity < 10 ? (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                අඩු තොග පවතින
                                            </span>
                                        ) : (
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary/10 text-secondary">
                                                ප්‍රමාණවත්
                                            </span>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))}
                            {products.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={4} className="text-center py-6 text-gray-500">
                                        නිෂ්පාදන කිසිවක් හමු නොවීය.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
};

export default Inventory;

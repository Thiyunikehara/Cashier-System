import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '../components/ui/Table';
import { Plus, Edit2, Trash2, Search } from 'lucide-react';

const ProductManagement = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: '', brand: '', category: 'Phone', barcode: '', buyingPrice: '', sellingPrice: '', stockQuantity: ''
    });
    const [editingId, setEditingId] = useState(null);

    const fetchProducts = async () => {
        try {
            const { data } = await api.get('/products');
            setProducts(data);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleInputChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await api.put(`/products/${editingId}`, formData);
            } else {
                await api.post('/products', formData);
            }
            setIsModalOpen(false);
            setEditingId(null);
            setFormData({ name: '', brand: '', category: 'Phone', barcode: '', buyingPrice: '', sellingPrice: '', stockQuantity: '' });
            fetchProducts();
        } catch (error) {
            console.error('Error saving product:', error);
            alert(error.response?.data?.message || 'Error saving product');
        }
    };

    const handleEdit = (product) => {
        setFormData(product);
        setEditingId(product._id);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('මෙම නිෂ්පාදනය මැකීමට ඔබට අවශ්‍ය බව විශ්වාසද?')) {
            try {
                await api.delete(`/products/${id}`);
                fetchProducts();
            } catch (error) {
                console.error('Error deleting product:', error);
            }
        }
    };

    const filteredProducts = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.barcode.includes(searchTerm)
    );

    if (loading) return <div className="p-6">නිෂ්පාදන පූරණය වෙමින් පවතී...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">නිෂ්පාදන කළමනාකරණය</h1>
                <Button onClick={() => {
                    setEditingId(null);
                    setFormData({ name: '', brand: '', category: 'Phone', barcode: '', buyingPrice: '', sellingPrice: '', stockQuantity: '' });
                    setIsModalOpen(true);
                }} className="flex items-center">
                    <Plus className="w-4 h-4 mr-2" /> නව නිෂ්පාදනයක්
                </Button>
            </div>

            <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                        <Input
                            placeholder="නම හෝ තීරු කේතය (barcode) අනුව සොයන්න..."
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
                                <TableHead>නම</TableHead>
                                <TableHead>තීරු කේතය</TableHead>
                                <TableHead>වර්ගය</TableHead>
                                <TableHead>විකුණුම් මිල</TableHead>
                                <TableHead>තොග</TableHead>
                                <TableHead className="text-right">ක්‍රියා</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {filteredProducts.map((product) => (
                                <TableRow key={product._id}>
                                    <TableCell className="font-medium">{product.name}</TableCell>
                                    <TableCell>{product.barcode}</TableCell>
                                    <TableCell>{product.category}</TableCell>
                                    <TableCell>Rs. {product.sellingPrice}</TableCell>
                                    <TableCell>
                                        <span className={cn(
                                            "px-2 py-1 rounded-full text-xs font-semibold",
                                            product.stockQuantity < 10 ? "bg-red-100 text-red-800" : "bg-secondary/10 text-secondary"
                                        )}>
                                            {product.stockQuantity}
                                        </span>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Button variant="ghost" size="icon" onClick={() => handleEdit(product)}>
                                            <Edit2 className="w-4 h-4 text-gray-500 hover:text-blue-600" />
                                        </Button>
                                        <Button variant="ghost" size="icon" onClick={() => handleDelete(product._id)}>
                                            <Trash2 className="w-4 h-4 text-gray-500 hover:text-red-600" />
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {filteredProducts.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={6} className="text-center py-6 text-gray-500">
                                        නිෂ්පාදන කිසිවක් හමු නොවීය.
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            {/* Basic Modal */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
                    <Card className="w-full max-w-lg mx-4">
                        <CardHeader>
                            <CardTitle>{editingId ? 'නිෂ්පාදනය සංස්කරණය කරන්න' : 'නව නිෂ්පාදනයක් එක් කරන්න'}</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">නම</label>
                                        <Input name="name" value={formData.name} onChange={handleInputChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">වෙළඳ නාමය (Brand)</label>
                                        <Input name="brand" value={formData.brand} onChange={handleInputChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">වර්ගය (Category)</label>
                                        <select
                                            name="category"
                                            value={formData.category}
                                            onChange={handleInputChange}
                                            className="flex h-10 w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                                        >
                                            <option value="Phone">දුරකථන</option>
                                            <option value="Accessory">උපාංග</option>
                                        </select>
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">තීරු කේතය (Barcode)</label>
                                        <Input name="barcode" value={formData.barcode} onChange={handleInputChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">ගැනුම් මිල</label>
                                        <Input type="number" name="buyingPrice" value={formData.buyingPrice} onChange={handleInputChange} required />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">විකුණුම් මිල</label>
                                        <Input type="number" name="sellingPrice" value={formData.sellingPrice} onChange={handleInputChange} required />
                                    </div>
                                    <div className="space-y-2 col-span-2">
                                        <label className="text-sm font-medium">තොග ප්‍රමාණය</label>
                                        <Input type="number" name="stockQuantity" value={formData.stockQuantity} onChange={handleInputChange} required />
                                    </div>
                                </div>
                                <div className="flex justify-end space-x-2 pt-4 border-t">
                                    <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>අවලංගු කරන්න</Button>
                                    <Button type="submit">{editingId ? 'යාවත්කාලීන කරන්න' : 'සුරකින්න'}</Button>
                                </div>
                            </form>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    );
};

// Helper for classes not imported here
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export default ProductManagement;

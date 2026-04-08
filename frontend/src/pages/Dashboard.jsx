import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/Card';
import { DollarSign, Package, ShoppingCart, TrendingUp } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
    const [stats, setStats] = useState({
        todayTotalSales: 0,
        todayTotalProfit: 0,
        totalProducts: 0,
        salesCount: 0,
        lowStockProducts: [],
        recentTransactions: []
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                const { data } = await api.get('/dashboard/stats');
                setStats(data);
            } catch (error) {
                console.error('Error fetching dashboard stats:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchStats();
    }, []);

    if (loading) return <div className="p-6">පූරණය වෙමින් පවතී...</div>;

    const chartData = [
        { name: 'අද විකුණුම්', amount: stats.todayTotalSales },
        { name: 'අද ලාභය', amount: stats.todayTotalProfit },
    ];

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            <h1 className="text-2xl font-bold tracking-tight text-gray-900">ප්‍රධාන පුවරුව</h1>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
                <Card className="border-l-4 border-l-primary">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between space-x-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">අද විකුණුම්</p>
                                <div className="flex items-center mt-1">
                                    <h2 className="text-3xl font-bold text-gray-900">Rs. {stats.todayTotalSales.toLocaleString()}</h2>
                                </div>
                            </div>
                            <div className="p-3 bg-primary/10 rounded-full">
                                <DollarSign className="w-6 h-6 text-primary" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-secondary">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between space-x-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">අද ලාභය</p>
                                <div className="flex items-center mt-1">
                                    <h2 className="text-3xl font-bold text-gray-900">Rs. {stats.todayTotalProfit.toLocaleString()}</h2>
                                </div>
                            </div>
                            <div className="p-3 bg-secondary/10 rounded-full">
                                <TrendingUp className="w-6 h-6 text-secondary" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-blue-500">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between space-x-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">විකුණුම් ගණන</p>
                                <div className="flex items-center mt-1">
                                    <h2 className="text-3xl font-bold text-gray-900">{stats.salesCount}</h2>
                                </div>
                            </div>
                            <div className="p-3 bg-blue-100 rounded-full">
                                <ShoppingCart className="w-6 h-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card className="border-l-4 border-l-orange-500">
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between space-x-4">
                            <div>
                                <p className="text-sm font-medium text-gray-500">මුළු නිෂ්පාදන</p>
                                <div className="flex items-center mt-1">
                                    <h2 className="text-3xl font-bold text-gray-900">{stats.totalProducts}</h2>
                                </div>
                            </div>
                            <div className="p-3 bg-orange-100 rounded-full">
                                <Package className="w-6 h-6 text-orange-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                {/* Chart */}
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle>විකුණුම් සහ ලාභය (අද)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-80 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="name" />
                                    <YAxis />
                                    <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '8px' }} />
                                    <Bar dataKey="amount" fill="#0b3d91" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                {/* Low Stock Alerts */}
                <Card className="col-span-1">
                    <CardHeader>
                        <CardTitle className="text-red-500 flex items-center">
                            <Package className="w-5 h-5 mr-2" />
                            තොග අවසන් වීමේ අනතුරු ඇඟවීම්
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {stats.lowStockProducts.length > 0 ? (
                            <div className="space-y-4">
                                {stats.lowStockProducts.map(product => (
                                    <div key={product._id} className="flex items-center justify-between p-4 bg-red-50 rounded-lg border border-red-100">
                                        <div>
                                            <p className="font-medium text-gray-900">{product.name}</p>
                                            <p className="text-sm text-gray-500">{product.barcode}</p>
                                        </div>
                                        <div className="text-right">
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                                ඉතිරිව ඇත: {product.stockQuantity}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center p-8 text-center text-gray-500">
                                <Package className="w-12 h-12 mb-3 text-gray-300" />
                                <p>සියලුම නිෂ්පාදන සඳහා ප්‍රමාණවත් තොග ඇත.</p>
                            </div>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Dashboard;

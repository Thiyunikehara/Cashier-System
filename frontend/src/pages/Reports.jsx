import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Card, CardHeader, CardTitle, CardContent } from '../components/ui/Card';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Reports = () => {
    const [salesData, setSalesData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchSales = async () => {
            try {
                const { data } = await api.get('/sales');

                // Group sales by date for the chart
                const grouped = data.reduce((acc, sale) => {
                    const date = new Date(sale.date).toLocaleDateString();
                    if (!acc[date]) {
                        acc[date] = { date, sales: 0, profit: 0 };
                    }
                    acc[date].sales += sale.totalAmount;
                    acc[date].profit += sale.totalProfit;
                    return acc;
                }, {});

                // Convert to array and sort by date ascending
                const chartData = Object.values(grouped).sort((a, b) => new Date(a.date) - new Date(b.date));

                // Take last 7 days only for better visualization
                setSalesData(chartData.slice(-7));
            } catch (error) {
                console.error('Error fetching analytics data:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchSales();
    }, []);

    if (loading) return <div className="p-6">වාර්තා පූරණය වෙමින් පවතී...</div>;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight text-gray-900">විශ්ලේෂණ සහ වාර්තා</h1>
            </div>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                <Card className="col-span-1 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>විකුණුම් ප්‍රවණතාවය (පසුගිය දින 7)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-96 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={salesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px' }}
                                        formatter={(value) => `Rs. ${value.toLocaleString()}`}
                                    />
                                    <Line type="monotone" dataKey="sales" name="මුළු විකුණුම්" stroke="#16a34a" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>

                <Card className="col-span-1 lg:col-span-2">
                    <CardHeader>
                        <CardTitle>ලාභ ප්‍රවණතාවය (පසුගිය දින 7)</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="h-96 w-full">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={salesData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                    <XAxis dataKey="date" />
                                    <YAxis />
                                    <Tooltip
                                        contentStyle={{ borderRadius: '8px' }}
                                        cursor={{ fill: 'transparent' }}
                                        formatter={(value) => `Rs. ${value.toLocaleString()}`}
                                    />
                                    <Bar dataKey="profit" name="ශුද්ධ ලාභය" fill="#2563eb" radius={[4, 4, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
};

export default Reports;

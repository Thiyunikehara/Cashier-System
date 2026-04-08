import { NavLink } from 'react-router-dom';
import {
    LayoutDashboard,
    ShoppingCart,
    Package,
    History,
    BarChart2,
    Settings
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

const Sidebar = () => {
    const cn = (...inputs) => twMerge(clsx(inputs));

    const navItems = [
        { name: 'ප්‍රධාන පුවරුව', path: '/', icon: LayoutDashboard },
        { name: 'POS බිල්පත්', path: '/pos', icon: ShoppingCart },
        { name: 'නිෂ්පාදන', path: '/products', icon: Package },
        { name: 'තොග', path: '/inventory', icon: Package },
        { name: 'විකුණුම් ඉතිහාසය', path: '/sales', icon: History },
        { name: 'වාර්තා', path: '/reports', icon: BarChart2 },
    ];

    return (
        <div className="flex flex-col w-64 h-full bg-secondary text-white">
            <div className="flex flex-col items-center justify-center p-6 border-b border-white/10">
                <img src="/Logo1.png" alt="Lahiru Mobiles Logo" className="h-16 w-16 mb-2 object-contain rounded-full bg-white p-1" />
                <span className="text-xl font-bold tracking-wider text-primary text-center">Lahiru Mobiles</span>
            </div>
            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
                {navItems.map((item) => (
                    <NavLink
                        key={item.name}
                        to={item.path}
                        className={({ isActive }) =>
                            cn(
                                'flex items-center px-4 py-3 text-sm font-medium rounded-lg transition-colors',
                                isActive
                                    ? 'bg-primary text-white'
                                    : 'text-gray-300 hover:bg-white/10 hover:text-white'
                            )
                        }
                    >
                        <item.icon className="w-5 h-5 mr-3" />
                        {item.name}
                    </NavLink>
                ))}
            </nav>
            <div className="p-4 border-t border-white/10">
                <div className="text-xs text-center text-gray-500">
                    &copy; 2026 Lahiru Mobiles
                </div>
            </div>
        </div>
    );
};

export default Sidebar;

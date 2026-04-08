import { Navigate, useNavigate } from 'react-router-dom';
import { LogOut, User as UserIcon } from 'lucide-react';

const Header = () => {
    const navigate = useNavigate();
    const userInfoString = localStorage.getItem('userInfo');
    const userInfo = userInfoString ? JSON.parse(userInfoString) : null;

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    return (
        <header className="bg-white shadow">
            <div className="flex items-center justify-between px-6 py-4">
                <div className="flex items-center space-x-3">
                    <img src="/Logo1.png" alt="Lahiru Mobiles" className="h-8 w-8 object-contain rounded-full shadow-sm bg-white" />
                    <h2 className="text-xl font-semibold text-gray-800">Lahiru Mobiles</h2>
                </div>
                <div className="flex items-center space-x-4">
                    <div className="flex items-center text-gray-700">
                        <UserIcon className="w-5 h-5 mr-2" />
                        <span className="font-medium">{userInfo ? userInfo.name : 'පරිශීලක'}</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center text-gray-600 hover:text-red-600 transition-colors"
                    >
                        <LogOut className="w-5 h-5 mr-1" />
                        <span>පිටවීම</span>
                    </button>
                </div>
            </div>
        </header>
    );
};

export default Header;

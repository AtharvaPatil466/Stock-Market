import { Search, Bell, User, BookOpen, Settings, LogOut } from 'lucide-react';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { useLearn } from '../../context/LearnContextDefinition';
import clsx from 'clsx';

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMarket } from '../../context/MarketContextDefinition';
import { useAuth } from '../../context/AuthContextDefinition';

const Header = () => {
    const { isLearnMode, toggleLearnMode } = useLearn();
    const { searchStock } = useMarket();
    const { user, logout } = useAuth();
    const [searchQuery, setSearchQuery] = useState('');
    const [isProfileOpen, setIsProfileOpen] = useState(false);
    const navigate = useNavigate();

    const handleSearch = async (e) => {
        if (e.key === 'Enter' && searchQuery.trim()) {
            try {
                const stock = await searchStock(searchQuery);
                if (stock && stock.symbol) {
                    setSearchQuery('');
                    navigate(`/stock/${stock.symbol}`);
                }
            } catch (error) {
                // Search failed
            }
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <header className="h-16 border-b border-border bg-card/50 flex items-center justify-between px-6 sticky top-0 z-10 backdrop-blur-md">
            <div className="w-96">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <Input
                        placeholder="Search stocks (e.g. NFLX, DIS)..."
                        className="pl-10 bg-background/50 border-border/50 focus:bg-background"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        onKeyDown={handleSearch}
                    />
                </div>
            </div>

            <div className="flex items-center gap-4">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={toggleLearnMode}
                    className={clsx(
                        "gap-2 transition-all",
                        isLearnMode ? "bg-primary/10 border-primary text-primary" : "text-muted-foreground"
                    )}
                >
                    <BookOpen className="w-4 h-4" />
                    {isLearnMode ? 'Learn Mode On' : 'Learn Mode Off'}
                </Button>

                <button className="relative p-2 rounded-full hover:bg-accent text-muted-foreground transition-colors">
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-destructive rounded-full ring-2 ring-card" />
                </button>

                <div className="flex items-center gap-3 pl-4 border-l border-border relative">
                    <div className="text-right hidden sm:block">
                        <p className="text-sm font-medium">{user?.name || 'User'}</p>
                        <p className="text-xs text-muted-foreground">Pro Member</p>
                    </div>
                    <button
                        onClick={() => setIsProfileOpen(!isProfileOpen)}
                        className="w-10 h-10 rounded-full bg-gradient-to-tr from-primary to-purple-500 flex items-center justify-center text-white font-bold shadow-lg shadow-primary/20 hover:scale-105 transition-transform"
                    >
                        {user?.avatar || 'U'}
                    </button>

                    {/* Profile Dropdown */}
                    {isProfileOpen && (
                        <div className="absolute top-full right-0 mt-2 w-48 bg-card border border-border rounded-xl shadow-xl py-1 animate-fade-in z-50">
                            <div className="px-4 py-2 border-b border-border">
                                <p className="text-sm font-medium">{user?.name}</p>
                                <p className="text-xs text-muted-foreground">{user?.email}</p>
                            </div>
                            <button className="w-full text-left px-4 py-2 text-sm hover:bg-secondary flex items-center gap-2 transition-colors">
                                <User className="w-4 h-4" />
                                Profile
                            </button>
                            <button
                                onClick={() => {
                                    navigate('/settings');
                                    setIsProfileOpen(false);
                                }}
                                className="w-full text-left px-4 py-2 text-sm hover:bg-secondary flex items-center gap-2 transition-colors"
                            >
                                <Settings className="w-4 h-4" />
                                Settings
                            </button>
                            <div className="h-px bg-border my-1" />
                            <button
                                onClick={handleLogout}
                                className="w-full text-left px-4 py-2 text-sm text-destructive hover:bg-destructive/10 flex items-center gap-2 transition-colors"
                            >
                                <LogOut className="w-4 h-4" />
                                Log out
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;

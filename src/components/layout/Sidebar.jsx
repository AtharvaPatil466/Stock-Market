import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, PieChart, TrendingUp, Newspaper, Bot, Settings, ArrowRightLeft, History, Trophy, ChevronLeft, ChevronRight } from 'lucide-react';
import clsx from 'clsx';

const Sidebar = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);

    const navItems = [
        { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
        { icon: PieChart, label: 'Portfolio', path: '/portfolio' },
        { icon: ArrowRightLeft, label: 'Compare', path: '/compare' },
        { icon: TrendingUp, label: 'Market', path: '/market' },
        { icon: History, label: 'History', path: '/history' },
        { icon: Newspaper, label: 'News', path: '/news' },
        { icon: Bot, label: 'AI Insights', path: '/ai-insights' },
    ];

    return (
        <aside
            className={clsx(
                "border-r border-white/10 backdrop-blur-md bg-black/20 flex flex-col h-full hidden md:flex transition-all duration-300 ease-in-out relative",
                isCollapsed ? "w-20" : "w-64"
            )}
        >
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
                {!isCollapsed && (
                    <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-purple-400 bg-clip-text text-transparent whitespace-nowrap overflow-hidden">
                        AntiGravity
                    </h1>
                )}
                {isCollapsed && (
                    <div className="w-full flex justify-center">
                        <span className="text-2xl font-bold text-primary">AG</span>
                    </div>
                )}
            </div>

            {/* Toggle Button */}
            <button
                onClick={() => setIsCollapsed(!isCollapsed)}
                className="absolute -right-3 top-20 bg-background border border-border rounded-full p-1 shadow-md hover:bg-accent transition-colors z-50"
            >
                {isCollapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>

            <nav className="flex-1 p-4 space-y-2 overflow-y-auto overflow-x-hidden">
                {navItems.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        className={({ isActive }) =>
                            clsx(
                                "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group whitespace-nowrap",
                                isActive
                                    ? "bg-primary/10 text-primary font-medium"
                                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                                isCollapsed && "justify-center px-2"
                            )
                        }
                        title={isCollapsed ? item.label : undefined}
                    >
                        <item.icon className="w-5 h-5 min-w-[20px]" />
                        {!isCollapsed && <span>{item.label}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="p-4 border-t border-border/50">
                <NavLink
                    to="/settings"
                    className={({ isActive }) =>
                        clsx(
                            "flex items-center gap-3 px-4 py-3 w-full rounded-lg transition-colors whitespace-nowrap",
                            isActive
                                ? "bg-primary/10 text-primary font-medium"
                                : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                            isCollapsed && "justify-center px-2"
                        )
                    }
                    title={isCollapsed ? "Settings" : undefined}
                >
                    <Settings className="w-5 h-5 min-w-[20px]" />
                    {!isCollapsed && <span>Settings</span>}
                </NavLink>
            </div>
        </aside>
    );
};

export default Sidebar;

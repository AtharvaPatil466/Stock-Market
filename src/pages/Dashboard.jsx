import { useNavigate } from 'react-router-dom';
import Watchlist from '../components/market/Watchlist';
import AlertsManager from '../components/market/AlertsManager';
import PortfolioSnapshot from '../components/dashboard/PortfolioSnapshot';
import RecentActivity from '../components/dashboard/RecentActivity';
import QuickActions from '../components/dashboard/QuickActions';
import { GlowingEffectDemo } from '../components/demo/GlowingEffectDemo';

import { useAuth } from '../context/AuthContextDefinition';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="p-6 space-y-8 animate-fade-in pb-20 md:pb-6">
      {/* Greeting Section */}
      {/* Greeting Section */}
      {/* Welcome Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 animate-fade-in">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            Hello, {user?.name?.split(' ')[0] || 'Trader'}
          </h1>
          <p className="text-muted-foreground">Here's what's happening with your portfolio today.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Feed */}
        <div className="lg:col-span-2 space-y-8">
          {/* Portfolio Snapshot */}
          <PortfolioSnapshot />

          {/* Quick Actions */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
            <QuickActions />
          </div>

          {/* Recent Activity */}
          <RecentActivity />

          {/* Feature Demo (Optional, kept for now) */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Discover</h3>
            <GlowingEffectDemo />
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Watchlist />

          {/* AI Insight Teaser */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h4 className="font-semibold mb-2">AI Insight</h4>
            <p className="text-sm text-muted-foreground mb-3">
              NVDA is showing strong bullish signals based on recent volume spikes.
            </p>
            <button
              onClick={() => navigate('/ai-insights')}
              className="text-sm text-primary hover:underline"
            >
              View Analysis
            </button>
          </div>

          <AlertsManager />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

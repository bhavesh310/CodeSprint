import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Code2, LayoutDashboard, FileCode, Trophy, Users, Award, CreditCard, LogOut } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { Button } from './ui/button';

const Sidebar = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const menuItems = [
    { icon: <LayoutDashboard className="w-5 h-5" />, label: "Dashboard", path: "/dashboard" },
    { icon: <FileCode className="w-5 h-5" />, label: "Problems", path: "/problems" },
    { icon: <Trophy className="w-5 h-5" />, label: "Contests", path: "/contests" },
    { icon: <Users className="w-5 h-5" />, label: "Leaderboard", path: "/leaderboard" },
    { icon: <Award className="w-5 h-5" />, label: "Profile", path: `/profile/${user?.user_id}` },
  ];

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 bg-[#121214] border-r border-white/10 flex flex-col h-screen">
      <div className="p-6 border-b border-white/10">
        <Link to="/dashboard" className="flex items-center gap-2">
          <Code2 className="w-8 h-8 text-primary" />
          <span className="text-xl font-bold bg-gradient-to-r from-white to-purple-400 bg-clip-text text-transparent">
            CodeSprint
          </span>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item, index) => {
          const isActive = location.pathname === item.path || 
            (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
          
          return (
            <Link
              key={index}
              to={item.path}
              data-testid={`sidebar-${item.label.toLowerCase()}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                isActive
                  ? 'bg-primary/20 text-primary border border-primary/30'
                  : 'text-zinc-400 hover:text-white hover:bg-white/5'
              }`}
            >
              {item.icon}
              <span className="font-medium">{item.label}</span>
            </Link>
          );
        })}

        {user?.subscription_type === 'free' && (
          <Link
            to="/subscription"
            data-testid="sidebar-upgrade"
            className="flex items-center gap-3 px-4 py-3 rounded-lg bg-gradient-to-r from-primary/20 to-purple-600/20 text-primary hover:from-primary/30 hover:to-purple-600/30 border border-primary/30 transition-all mt-4"
          >
            <CreditCard className="w-5 h-5" />
            <span className="font-medium">Upgrade to Pro</span>
          </Link>
        )}
      </nav>

      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-4 p-3 rounded-lg bg-white/5">
          <img
            src={user?.picture || 'https://via.placeholder.com/40'}
            alt={user?.name}
            className="w-10 h-10 rounded-full"
          />
          <div className="flex-1 min-w-0">
            <div className="font-medium text-sm truncate">{user?.name}</div>
            <div className="text-xs text-zinc-500">Level {user?.level || 1}</div>
          </div>
        </div>
        <Button
          variant="ghost"
          onClick={handleLogout}
          data-testid="logout-btn"
          className="w-full justify-start text-zinc-400 hover:text-white hover:bg-white/5"
        >
          <LogOut className="w-5 h-5 mr-3" />
          Logout
        </Button>
      </div>
    </aside>
  );
};

export default Sidebar;
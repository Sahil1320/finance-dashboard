import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, AreaChart } from 'recharts';
import { LayoutDashboard, LogOut, Wallet, TrendingUp, TrendingDown } from 'lucide-react';
import { dashboardAPI } from '../api';

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [summary, setSummary] = useState(null);
  const [trends, setTrends] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const storedUser = localStorage.getItem('user');
        if (!storedUser) return navigate('/login');
        
        const parsedUser = JSON.parse(storedUser);
        setUser(parsedUser);
        
        // Fetch APIs concurrently based on role
        const promises = [dashboardAPI.getRecentActivity()];
        if (parsedUser.role !== 'viewer') {
          promises.push(dashboardAPI.getSummary(), dashboardAPI.getMonthlyTrends());
        }
        
        const results = await Promise.all(promises);
        const recentRes = results[0];
        setRecent(recentRes.data.records);

        if (parsedUser.role !== 'viewer') {
          setSummary(results[1].data.summary);
          const formattedTrends = results[2].data.trends.map(t => ({
            name: `${t.month}/${t.year}`,
            Income: t.income,
            Expense: t.expense
          }));
          setTrends(formattedTrends);
        }
        setLoading(false);
      } catch (err) {
        console.error('API Error:', err);
        // If unauthorized, token likely expired
        localStorage.removeItem('token');
        navigate('/login');
      }
    };

    fetchDashboard();
  }, [navigate]);

  if (loading) {
    return <div className="auth-container"><h2>Loading Dashboard Analytics...</h2></div>;
  }

  return (
    <div className="dashboard-layout">
      {/* Sidebar */}
      <aside className="glass-panel sidebar">
        <h2 className="sidebar-logo">Astra Finance</h2>
        <nav>
          <a href="#" className="nav-link active">
            <LayoutDashboard size={20} />
            Overview
          </a>
        </nav>
        <button className="logout-btn" onClick={() => {
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          navigate('/login');
        }}>
          <LogOut size={20} />
          Sign out
        </button>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        <div className="topbar">
          <div>
            <h1 style={{ marginBottom: '0.25rem' }}>Welcome back, {user?.name.split(' ')[0]} 👋</h1>
            <p style={{ color: 'var(--text-muted)' }}>Here's your financial analysis for today.</p>
          </div>
          <div className="user-profile">
            <span className="badge badge-role">{user?.role?.toUpperCase()}</span>
            <div className="avatar">{user?.name?.charAt(0)}</div>
          </div>
        </div>

        {/* Top Widgets */}
        {summary && (
          <div className="widgets-grid">
            <div className="glass-panel widget-card">
              <div className="widget-title"><Wallet size={16} style={{display:'inline', marginRight:'8px'}}/> Net Balance</div>
              <div className="widget-value" style={{ color: summary.netBalance >= 0 ? '#fff' : 'var(--danger)'}}>
                ${summary.netBalance.toLocaleString()}
              </div>
            </div>
            <div className="glass-panel widget-card">
              <div className="widget-title"><TrendingUp size={16} style={{display:'inline', marginRight:'8px', color: '#10b981'}}/> Total Income</div>
              <div className="widget-value" style={{ color: '#10b981' }}>
                ${summary.totalIncome.toLocaleString()}
              </div>
            </div>
            <div className="glass-panel widget-card">
              <div className="widget-title"><TrendingDown size={16} style={{display:'inline', marginRight:'8px', color: '#ef4444'}}/> Total Expense</div>
              <div className="widget-value" style={{ color: '#ef4444' }}>
                ${summary.totalExpenses.toLocaleString()}
              </div>
            </div>
          </div>
        )}

        {/* Charts & Activity */}
        <div className="charts-grid" style={{ gridTemplateColumns: user?.role === 'viewer' ? '1fr' : '2fr 1fr' }}>
          {user?.role !== 'viewer' && (
            <div className="glass-panel chart-card">
              <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Income vs Expense (6 Months)</h3>
            <ResponsiveContainer width="100%" height="85%">
              <AreaChart data={trends} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorExpense" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px' }} />
                <Area type="monotone" dataKey="Income" stroke="#10b981" fillOpacity={1} fill="url(#colorIncome)" />
                <Area type="monotone" dataKey="Expense" stroke="#ef4444" fillOpacity={1} fill="url(#colorExpense)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          )}

          <div className="glass-panel widget-card" style={{ overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--text-muted)' }}>Recent Activity</h3>
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Category</th>
                    <th>Amount</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recent.map((rec) => (
                    <tr key={rec._id}>
                      <td>
                        <span className={`badge badge-${rec.type}`}>
                          {rec.type.toUpperCase()}
                        </span>
                      </td>
                      <td style={{ textTransform: 'capitalize' }}>{rec.category}</td>
                      <td style={{ fontWeight: 600 }}>${rec.amount}</td>
                      <td style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        {new Date(rec.date).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;

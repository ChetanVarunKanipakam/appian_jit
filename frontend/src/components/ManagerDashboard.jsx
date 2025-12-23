import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Clock,
  CheckCircle,
  TrendingUp,
  RefreshCcw,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';

export default function ManagerDashboard({ onBack }) {
  const [data, setData] = useState(null);
  const [chartData, setChartData] = useState([]);
  const [chartLabels, setChartLabels] = useState([]);
  const [lastUpdated, setLastUpdated] = useState(null);

  const MOCK_DASHBOARD_DATA = {
    stats: {
      aht_saved: "4h 36m",
      compliance_rate: "97.4%",
      active_agents: 18,
      user_satisfaction: "92%"
    },
    recent_feedback: [
      { type: "positive", comment: "Policy reference surfaced instantly.", timestamp: "2025-12-20 10:42", case: "Medical / NY / 2024" },
      { type: "negative", comment: "Missed a state-specific exception.", timestamp: "2025-12-21 10:31", case: "Vehicle / CA / 2023" },
      { type: "positive", comment: "Evidence checklist reduced handling time.", timestamp: "2025-12-22 10:15", case: "Flood / FL / 2022" },
      { type: "negative", comment: "Incorrect citation.", timestamp: "2025-12-22 11:00", case: "Medical / National / 2024" }
    ]
  };

  const fetchData = async () => {
    try {
      const res = await axios.get('http://localhost:8000/dashboard_stats');
      setData(res.data);
      processChart(res.data.recent_feedback);
    } catch (e) {
      console.warn("Backend unavailable — using mock dashboard data");
      setData(MOCK_DASHBOARD_DATA);
      processChart(MOCK_DASHBOARD_DATA.recent_feedback);
    }
    setLastUpdated(new Date());
  };

  const processChart = (feedback) => {
    // Last 7 days
    const today = new Date();
    const labels = [];
    const counts = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateKey = d.toISOString().slice(0, 10); // YYYY-MM-DD
      labels.push(d.toLocaleDateString('en-US', { weekday: 'short' }));
      counts.push(feedback.filter(f => f.type === 'negative' && f.timestamp.startsWith(dateKey)).length);
    }
    setChartLabels(labels);
    setChartData(counts);
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (!data) return <div className="min-h-screen flex items-center justify-center text-slate-400">Loading Analytics…</div>;

  return (
    <div className="min-h-screen bg-slate-950 p-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center">
          <button onClick={onBack} className="mr-4 p-2 bg-slate-900 rounded hover:bg-slate-800">
            <ArrowLeft size={20} className="text-slate-300" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">Compliance & ROI Dashboard</h1>
            {lastUpdated && <p className="text-xs text-slate-500 mt-1">Last updated: {lastUpdated.toLocaleTimeString()}</p>}
          </div>
        </div>
        <button onClick={fetchData} className="flex items-center text-sm text-blue-400 hover:text-blue-300">
          <RefreshCcw size={16} className="mr-1" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <StatCard icon={<Clock className="text-blue-400" />} title="AHT Saved" value={data.stats.aht_saved} sub="Total time saved today" />
        <StatCard icon={<CheckCircle className="text-green-400" />} title="Compliance" value={data.stats.compliance_rate} sub="Adherence to 2024 policy" />
        <StatCard icon={<TrendingUp className="text-orange-400" />} title="Agent Satisfaction" value={data.stats.user_satisfaction} sub="Positive feedback rate" />
      </div>

      {/* Chart */}
      <div className="md:col-span-2 bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg mb-8">
        <h3 className="font-semibold text-slate-100 mb-4">Conflict Resolution Trend (Last 7 Days)</h3>
        <div className="h-64 flex items-end gap-4 px-2">
          {chartData.map((val, i) => (
            <div key={i} className="flex-1 flex flex-col items-center justify-end">
              <motion.div
                className="w-10 bg-red-500 rounded-t-md"
                initial={{ height: 0 }}
                animate={{ height: `${val * 20}px` }}
                transition={{ duration: 0.5 }}
              />
              <span className="text-xs text-slate-300 mt-1">{chartLabels[i]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Feedback */}
      <div className="bg-slate-900 p-6 rounded-xl border border-slate-800 shadow-lg">
        <h3 className="font-semibold text-slate-100 mb-4">Live Agent Feedback</h3>
        <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
          {data.recent_feedback.map((feed, idx) => (
            <div key={idx} className="p-3 bg-slate-800 rounded-lg border border-slate-700 text-sm">
              <div className="flex justify-between items-center mb-1">
                <span className={`flex items-center font-semibold text-xs ${feed.type === 'positive' ? 'text-green-400' : 'text-red-400'}`}>
                  {feed.type === 'positive' ? <ThumbsUp size={12} className="mr-1" /> : <ThumbsDown size={12} className="mr-1" />}
                  {feed.type.toUpperCase()}
                </span>
                <span className="text-xs text-slate-500">{feed.timestamp.split(' ')[1]}</span>
              </div>
              <p className="text-slate-300 italic">“{feed.comment}”</p>
              <div className="mt-1 text-[10px] text-slate-400 bg-slate-900 inline-block px-1 rounded border border-slate-700">{feed.case}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ icon, title, value, sub }) => (
  <div className="bg-slate-900 p-5 rounded-xl border border-slate-800 shadow-lg flex items-start">
    <div className="p-3 bg-slate-800 rounded-lg mr-4">{icon}</div>
    <div>
      <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">{title}</p>
      <h3 className="text-2xl font-bold text-slate-100 my-1">{value}</h3>
      <p className="text-xs text-slate-500">{sub}</p>
    </div>
  </div>
);

import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { ArrowLeft, TrendingUp, Clock, CheckCircle, Users, ThumbsUp, ThumbsDown, RefreshCcw } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ManagerDashboard({ onBack }) {
  const [data, setData] = useState(null);

  const fetchData = async () => {
    try {
      const res = await axios.get('http://localhost:8000/dashboard_stats');
      setData(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => { fetchData(); }, []);

  if (!data) return <div className="p-10">Loading Analytics...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      {/* Header */}
      <div className="max-w-6xl mx-auto mb-8 flex justify-between items-center">
        <div className="flex items-center">
          <button onClick={onBack} className="mr-4 p-2 bg-white border rounded hover:bg-gray-50"><ArrowLeft size={20}/></button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Compliance & ROI Dashboard</h1>
            <p className="text-gray-500">Real-time oversight of AI Agent performance</p>
          </div>
        </div>
        <button onClick={fetchData} className="flex items-center text-blue-600 hover:underline">
          <RefreshCcw size={16} className="mr-1"/> Refresh
        </button>
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-4 gap-6 mb-8">
        <StatCard icon={<Clock className="text-blue-500"/>} title="AHT Saved" value={data.stats.aht_saved} sub="Total time saved today" />
        <StatCard icon={<CheckCircle className="text-green-500"/>} title="Compliance" value={data.stats.compliance_rate} sub="Adherence to 2024 Policy" />
        <StatCard icon={<Users className="text-purple-500"/>} title="Active Agents" value={data.stats.active_agents} sub="Online now" />
        <StatCard icon={<TrendingUp className="text-orange-500"/>} title="Agent Satisfaction" value={data.stats.user_satisfaction} sub="Positive feedback rate" />
      </div>

      <div className="max-w-6xl mx-auto grid grid-cols-3 gap-6">
        {/* Main Chart Area (Simulated) */}
        <div className="col-span-2 bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">Conflict Resolution Trend (7 Days)</h3>
          <div className="h-64 flex items-end justify-between px-4 space-x-4">
             {[40, 65, 45, 80, 55, 90, 75].map((h, i) => (
               <div key={i} className="w-full bg-blue-100 rounded-t-md relative group">
                 <div style={{height: `${h}%`}} className="bg-blue-600 rounded-t-md absolute bottom-0 w-full transition-all duration-500"></div>
               </div>
             ))}
          </div>
          <div className="flex justify-between mt-2 text-xs text-gray-400">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </div>

        {/* Live Feedback Feed */}
        <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
          <h3 className="font-bold text-gray-800 mb-4">Live Agent Feedback</h3>
          <div className="space-y-4 max-h-80 overflow-y-auto pr-2">
            {data.recent_feedback.map((feed, idx) => (
              <motion.div 
                key={idx}
                initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: idx * 0.1 }}
                className="p-3 bg-gray-50 rounded border border-gray-100 text-sm"
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`flex items-center font-bold text-xs ${feed.type === 'positive' ? 'text-green-600' : 'text-red-500'}`}>
                    {feed.type === 'positive' ? <ThumbsUp size={12} className="mr-1"/> : <ThumbsDown size={12} className="mr-1"/>}
                    {feed.type.toUpperCase()}
                  </span>
                  <span className="text-xs text-gray-400">{feed.timestamp.split(' ')[1]}</span>
                </div>
                <p className="text-gray-700 italic">"{feed.comment}"</p>
                <div className="mt-1 text-[10px] text-gray-400 bg-white inline-block px-1 rounded border">
                  {feed.case}
                </div>
              </motion.div>
            ))}
            {data.recent_feedback.length === 0 && <p className="text-gray-400 text-sm text-center">No feedback yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}

const StatCard = ({ icon, title, value, sub }) => (
  <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm flex items-start">
    <div className="p-3 bg-gray-50 rounded-lg mr-4">{icon}</div>
    <div>
      <p className="text-gray-500 text-xs font-medium uppercase tracking-wide">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 my-1">{value}</h3>
      <p className="text-xs text-gray-400">{sub}</p>
    </div>
  </div>
);
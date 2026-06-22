import { Users, Plus, Mail, Shield, Clock, Activity, MessageSquare, GitBranch } from 'lucide-react';
import { useStore } from '../store';

const teamMembers = [
  { id: '1', name: 'Daniyar Kasymov', email: 'daniyar@example.com', role: 'Owner', avatar: 'DK', color: 'from-violet-500 to-indigo-600', lastActive: 'Online', activity: 'Edited User Management API' },
  { id: '2', name: 'Alina Petrova', email: 'alina@example.com', role: 'Admin', avatar: 'AP', color: 'from-emerald-500 to-teal-600', lastActive: '5 min ago', activity: 'Added new endpoint to Products API' },
  { id: '3', name: 'Yerlan Toktarov', email: 'yerlan@example.com', role: 'Member', avatar: 'YT', color: 'from-amber-500 to-orange-600', lastActive: '1 hour ago', activity: 'Updated environment variables' },
];

const recentActivity = [
  { id: '1', user: 'Daniyar Kasymov', action: 'created', target: 'User Management API', time: '2 hours ago', icon: <GitBranch className="w-3.5 h-3.5" /> },
  { id: '2', user: 'Alina Petrova', action: 'added endpoint', target: 'POST /products', time: '3 hours ago', icon: <Plus className="w-3.5 h-3.5" /> },
  { id: '3', user: 'Yerlan Toktarov', action: 'updated', target: 'Staging environment', time: '5 hours ago', icon: <Activity className="w-3.5 h-3.5" /> },
  { id: '4', user: 'Daniyar Kasymov', action: 'commented on', target: 'Auth Service', time: '1 day ago', icon: <MessageSquare className="w-3.5 h-3.5" /> },
];

export default function TeamView() {
  const { theme } = useStore();
  const isDark = theme === 'dark';

  return (
    <div className={`h-full overflow-y-auto ${isDark ? 'bg-[#0d1017]' : 'bg-white'}`}>
      <div className="max-w-4xl mx-auto p-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className={`text-2xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Team</h1>
            <p className={`text-sm mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Manage team members and collaborate on API collections</p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-medium shadow-lg shadow-violet-500/20">
            <Plus className="w-3.5 h-3.5" />
            Invite Member
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Team Members', value: '3', icon: <Users className="w-5 h-5" />, color: 'from-violet-500 to-indigo-600' },
            { label: 'Collections', value: '3', icon: <GitBranch className="w-5 h-5" />, color: 'from-emerald-500 to-teal-600' },
            { label: 'Total Requests', value: '14', icon: <Activity className="w-5 h-5" />, color: 'from-amber-500 to-orange-600' },
          ].map(stat => (
            <div key={stat.label} className={`p-4 rounded-xl border ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${stat.color} flex items-center justify-center text-white`}>
                  {stat.icon}
                </div>
                <div>
                  <div className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>{stat.value}</div>
                  <div className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{stat.label}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Team Members */}
        <div className="mb-8">
          <h2 className={`text-sm font-semibold mb-4 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Members</h2>
          <div className="space-y-2">
            {teamMembers.map(member => (
              <div key={member.id} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${isDark ? 'bg-[#13161e] border-[#2a2e3e] hover:border-[#3a3f52]' : 'bg-gray-50 border-gray-200 hover:border-gray-300'}`}>
                <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${member.color} flex items-center justify-center text-white text-sm font-bold shadow-lg`}>
                  {member.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-sm font-medium ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>{member.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                      member.role === 'Owner' ? 'bg-violet-500/10 text-violet-400 border border-violet-500/20' :
                      member.role === 'Admin' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                      'bg-gray-500/10 text-gray-400 border border-gray-500/20'
                    }`}>
                      {member.role === 'Owner' && <Shield className="w-2.5 h-2.5 inline mr-1" />}
                      {member.role}
                    </span>
                  </div>
                  <div className={`text-xs flex items-center gap-2 mt-0.5 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    <Mail className="w-3 h-3" />
                    {member.email}
                  </div>
                </div>
                <div className="text-right">
                  <div className={`flex items-center gap-1 text-xs ${member.lastActive === 'Online' ? 'text-emerald-400' : isDark ? 'text-gray-500' : 'text-gray-400'}`}>
                    <Clock className="w-3 h-3" />
                    {member.lastActive}
                  </div>
                  <div className={`text-[11px] mt-0.5 ${isDark ? 'text-gray-600' : 'text-gray-300'}`}>{member.activity}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className={`text-sm font-semibold mb-4 ${isDark ? 'text-gray-200' : 'text-gray-800'}`}>Recent Activity</h2>
          <div className={`rounded-xl border overflow-hidden ${isDark ? 'bg-[#13161e] border-[#2a2e3e]' : 'bg-gray-50 border-gray-200'}`}>
            {recentActivity.map((activity, i) => (
              <div key={activity.id} className={`flex items-center gap-3 px-4 py-3 ${i > 0 ? (isDark ? 'border-t border-[#1e2233]' : 'border-t border-gray-100') : ''}`}>
                <div className={`p-2 rounded-lg ${isDark ? 'bg-[#1e2233]' : 'bg-white'}`}>
                  {activity.icon}
                </div>
                <div className="flex-1">
                  <span className={`text-xs ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    <span className="font-medium">{activity.user}</span>{' '}
                    {activity.action}{' '}
                    <span className={`font-medium ${isDark ? 'text-violet-400' : 'text-violet-600'}`}>{activity.target}</span>
                  </span>
                </div>
                <span className={`text-[11px] ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{activity.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
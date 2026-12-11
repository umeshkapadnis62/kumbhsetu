import React, { useEffect, useState } from 'react';
import {
  Users,
  Shield,
  AlertOctagon,
  Search,
  FileText,
  Activity,
  CheckCircle,
  Clock,
  Download,
  Plus,
  Settings,
  Lock,
  UserCheck,
  TrendingUp,
  BarChart3,
  Building,
  RefreshCw,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import api from '../services/api';

const PIE_COLORS = ['#ea580c', '#3b82f6', '#10b981', '#f59e0b', '#8b5cf6', '#ec4899'];

export const SuperAdminDashboard: React.FC = () => {
  const [stats, setStats] = useState<any | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [departments, setDepartments] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'ANALYTICS' | 'USERS' | 'STAFF_CREATE' | 'AUDIT'>('ANALYTICS');
  const [isLoading, setIsLoading] = useState(true);

  // Create Staff Form
  const [staffName, setStaffName] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffRole, setStaffRole] = useState('SECURITY_OFFICER');
  const [staffDeptId, setStaffDeptId] = useState('');
  const [staffBadge, setStaffBadge] = useState('');
  const [isCreatingStaff, setIsCreatingStaff] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [dashRes, usersRes, auditRes, deptRes] = await Promise.all([
        api.get('/analytics/dashboard'),
        api.get('/admin/users'),
        api.get('/admin/audit-logs'),
        api.get('/admin/departments'),
      ]);

      if (dashRes.data?.success) setStats(dashRes.data.data);
      if (usersRes.data?.success) setUsers(usersRes.data.data);
      if (auditRes.data?.success) setAuditLogs(auditRes.data.data);
      if (deptRes.data?.success) {
        setDepartments(deptRes.data.data);
        if (deptRes.data.data.length > 0 && !staffDeptId) {
          setStaffDeptId(deptRes.data.data[0].id);
        }
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggleUserActive = async (userId: string, currentActive: boolean) => {
    try {
      await api.put(`/admin/users/${userId}`, { isActive: !currentActive });
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, isActive: !currentActive } : u))
      );
    } catch (e) {
      alert('Failed to update user status');
    }
  };

  const handleCreateStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!staffName || !staffPhone) return;

    setIsCreatingStaff(true);
    try {
      const res = await api.post('/admin/staff', {
        fullName: staffName,
        phone: staffPhone,
        email: staffEmail || undefined,
        role: staffRole,
        departmentId: staffDeptId || undefined,
        badgeNumber: staffBadge || undefined,
      });

      if (res.data?.success) {
        alert(`Staff account ${staffName} created with password KumbhSetu@2026.`);
        setStaffName('');
        setStaffPhone('');
        setStaffBadge('');
        setActiveTab('USERS');
        await fetchData();
      }
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to create staff.');
    } finally {
      setIsCreatingStaff(false);
    }
  };

  const exportCsv = (dataList: any[], filename: string) => {
    if (!dataList || dataList.length === 0) return;
    const keys = Object.keys(dataList[0]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [
        keys.join(','),
        ...dataList.map((row) =>
          keys
            .map((k) => {
              const val = typeof row[k] === 'object' ? JSON.stringify(row[k]) : row[k];
              return `"${String(val || '').replace(/"/g, '""')}"`;
            })
            .join(',')
        ),
      ].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `${filename}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (isLoading && !stats) {
    return <div className="text-center py-12 text-slate-400 text-xs">Loading Executive Dashboard...</div>;
  }

  return (
    <div className="space-y-8">
      {/* Top Bar with Export & Refresh */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] uppercase font-black text-orange-600 tracking-wider">
            Super Administrator Command
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            KumbhSetu Central Operations Intelligence
          </h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={fetchData}
            className="p-2 border border-slate-300 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button
            onClick={() => exportCsv(users, 'kumbhsetu_registered_users')}
            className="px-4 py-2 bg-slate-900 hover:bg-black text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all"
          >
            <Download className="w-3.5 h-3.5" /> Export Users CSV
          </button>
        </div>
      </div>

      {/* KPI Statistic Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Registered Families</span>
          <div className="text-2xl sm:text-3xl font-black text-slate-900 font-mono">
            {stats?.overview?.totalFamilies || 0}
          </div>
          <div className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1">
            <CheckCircle className="w-3 h-3" /> Real Database Total
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Total Pilgrims</span>
          <div className="text-2xl sm:text-3xl font-black text-orange-600 font-mono">
            {stats?.overview?.totalVisitors || 0}
          </div>
          <div className="text-[10px] text-slate-500 font-medium">Individual Visitor IDs</div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Emergency SOS Cases</span>
          <div className="text-2xl sm:text-3xl font-black text-red-600 font-mono">
            {stats?.safety?.totalSos || 0}
          </div>
          <div className="text-[10px] text-slate-500">
            {stats?.safety?.resolvedSos || 0} Resolved • {stats?.safety?.pendingSos || 0} Active
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase">Security & Volunteers</span>
          <div className="text-2xl sm:text-3xl font-black text-blue-600 font-mono">
            {(stats?.overview?.totalOfficers || 0) + (stats?.overview?.totalVolunteers || 0)}
          </div>
          <div className="text-[10px] text-slate-500">
            {stats?.overview?.totalOfficers || 0} Police • {stats?.overview?.totalVolunteers || 0} Volunteers
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('ANALYTICS')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'ANALYTICS' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <BarChart3 className="w-3.5 h-3.5" />
          Analytics & Trends
        </button>

        <button
          onClick={() => setActiveTab('USERS')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'USERS' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          User & Staff Accounts ({users.length})
        </button>

        <button
          onClick={() => setActiveTab('STAFF_CREATE')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'STAFF_CREATE' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Plus className="w-3.5 h-3.5" />
          Provision Staff Account
        </button>

        <button
          onClick={() => setActiveTab('AUDIT')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold transition-all flex items-center gap-1.5 ${
            activeTab === 'AUDIT' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          Security Audit Logs ({auditLogs.length})
        </button>
      </div>

      {/* TAB 1: RECHARTS ANALYTICS */}
      {activeTab === 'ANALYTICS' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Daily Registrations Area Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">7-Day Registration Velocity</h3>
                  <p className="text-[11px] text-slate-500">Real-time daily family and visitor onboarding</p>
                </div>
                <span className="text-xs font-bold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-lg border border-orange-200">
                  Daily DB Queries
                </span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.dailyTrends || []}>
                    <defs>
                      <linearGradient id="colorFamilies" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ea580c" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#ea580c" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="colorVisitors" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="label" stroke="#94a3b8" fontSize={10} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                    <Area
                      type="monotone"
                      dataKey="visitors"
                      stroke="#3b82f6"
                      fillOpacity={1}
                      fill="url(#colorVisitors)"
                      name="Visitors"
                    />
                    <Area
                      type="monotone"
                      dataKey="families"
                      stroke="#ea580c"
                      fillOpacity={1}
                      fill="url(#colorFamilies)"
                      name="Families"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Complaints by Category Bar Chart */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-extrabold text-sm text-slate-900">Complaints by Category</h3>
                  <p className="text-[11px] text-slate-500">AI-classified grievance distribution</p>
                </div>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats?.complaintsByCategory || []}>
                    <XAxis dataKey="category" stroke="#94a3b8" fontSize={9} />
                    <YAxis stroke="#94a3b8" fontSize={10} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '11px' }} />
                    <Bar dataKey="count" fill="#ea580c" radius={[8, 8, 0, 0]} name="Complaints" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Department Performance Overview */}
          <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="font-extrabold text-sm text-slate-900">Inter-Departmental Command Status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {stats?.departmentStats?.map((dept: any) => (
                <div key={dept.id} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                  <div className="font-extrabold text-xs text-slate-900">{dept.name}</div>
                  <div className="text-[11px] text-slate-600 flex justify-between">
                    <span>Active Personnel:</span>
                    <strong>{dept.activeStaff}</strong>
                  </div>
                  <div className="text-[11px] text-slate-600 flex justify-between">
                    <span>Open Emergencies:</span>
                    <strong className="text-red-600">{dept.totalEmergencies}</strong>
                  </div>
                  <div className="text-[11px] text-slate-600 flex justify-between">
                    <span>Complaints:</span>
                    <strong>{dept.totalComplaints}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: USER & STAFF MANAGEMENT */}
      {activeTab === 'USERS' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs overflow-x-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Registered Platform Users</h3>
            <span className="text-xs text-slate-500">{users.length} accounts loaded</span>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Name & Phone</th>
                <th className="py-2.5 px-3">Role</th>
                <th className="py-2.5 px-3">Department</th>
                <th className="py-2.5 px-3">Badge</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50/60">
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    <div>{u.fullName}</div>
                    <div className="font-mono text-[10px] text-slate-500">{u.phone}</div>
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[10px]">
                      {u.role}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 font-medium">
                    {u.department?.displayName || '—'}
                  </td>
                  <td className="py-2.5 px-3 font-mono text-slate-600">{u.badgeNumber || '—'}</td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        u.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}
                    >
                      {u.isActive ? 'Active' : 'Suspended'}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-right">
                    <button
                      onClick={() => handleToggleUserActive(u.id, u.isActive)}
                      className={`text-[11px] font-bold underline ${
                        u.isActive ? 'text-red-600 hover:text-red-700' : 'text-emerald-600 hover:text-emerald-700'
                      }`}
                    >
                      {u.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 3: PROVISION STAFF ACCOUNT */}
      {activeTab === 'STAFF_CREATE' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 max-w-xl mx-auto shadow-xs space-y-4">
          <div className="pb-2 border-b border-slate-100">
            <h3 className="font-extrabold text-base text-slate-900">Provision Staff Account</h3>
            <p className="text-xs text-slate-500">
              Create credentials for Department Admins, Security Patrol Officers, or Volunteer Leads.
            </p>
          </div>

          <form onSubmit={handleCreateStaff} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-0.5">Officer Full Name *</label>
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="e.g. Inspector S. G. Kulkarni"
                className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Mobile Number *</label>
                <input
                  type="tel"
                  value={staffPhone}
                  onChange={(e) => setStaffPhone(e.target.value)}
                  placeholder="98XXXXXXXX"
                  maxLength={10}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Official Badge #</label>
                <input
                  type="text"
                  value={staffBadge}
                  onChange={(e) => setStaffBadge(e.target.value)}
                  placeholder="e.g. POL-NSK-108"
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Role *</label>
                <select
                  value={staffRole}
                  onChange={(e) => setStaffRole(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  <option value="DEPARTMENT_ADMIN">Department Admin</option>
                  <option value="SECURITY_OFFICER">Police / Security Officer</option>
                  <option value="VOLUNTEER">Volunteer Sector Lead</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-0.5">Assigned Department</label>
                <select
                  value={staffDeptId}
                  onChange={(e) => setStaffDeptId(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.displayName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 text-[11px]">
              Default temporary password will be <strong>KumbhSetu@2026</strong>. Staff can change password upon initial login.
            </div>

            <button
              type="submit"
              disabled={isCreatingStaff}
              className="w-full py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-xl font-bold shadow-md"
            >
              {isCreatingStaff ? 'Provisioning...' : 'Provision Officer Account'}
            </button>
          </form>
        </div>
      )}

      {/* TAB 4: AUDIT LOGS */}
      {activeTab === 'AUDIT' && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4 shadow-xs overflow-x-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="font-bold text-sm text-slate-900">Security Audit Trail</h3>
            <span className="text-xs text-slate-500">Immutable operations log</span>
          </div>

          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 uppercase text-[10px]">
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Actor</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Entity</th>
                <th className="py-2.5 px-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {auditLogs.slice(0, 30).map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 font-mono text-[11px]">
                  <td className="py-2.5 px-3 text-slate-500">{new Date(log.createdAt).toLocaleString()}</td>
                  <td className="py-2.5 px-3 font-semibold text-slate-800">{log.user?.fullName || 'System'}</td>
                  <td className="py-2.5 px-3 font-bold text-orange-600">{log.action}</td>
                  <td className="py-2.5 px-3 text-slate-600">{log.entity}</td>
                  <td className="py-2.5 px-3 text-slate-500 truncate max-w-xs">{log.details || '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

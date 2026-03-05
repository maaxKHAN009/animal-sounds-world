import React, { useEffect, useState } from 'react';
import { useStore } from '../store/useStore';
import { useNavigate } from 'react-router-dom';
import { LogOut, Users, CheckCircle, XCircle, Clock, BarChart3, Shield, Settings } from 'lucide-react';

export default function AdminPanel() {
  const user = useStore((state) => state.user);
  const navigate = useNavigate();
  const [users, setUsers] = useState<any[]>([]);
  const [stats, setStats] = useState({ total: 0, approved: 0, rejected: 0, pending: 0 });
  const [filterStatus, setFilterStatus] = useState<string | null>(null);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  useEffect(() => {
    if (!user || !user.is_admin) {
      navigate('/');
      return;
    }

    fetch(`/api/admin/users?username=${user.username}&password=ubuntu099009`)
      .then(res => res.json())
      .then(data => {
        setUsers(data.users);
        updateStats(data.users);
      })
      .catch(console.error);
  }, [user, navigate]);

  const updateStats = (userList: any[]) => {
    setStats({
      total: userList.length,
      approved: userList.filter(u => u.status === 'approved').length,
      rejected: userList.filter(u => u.status === 'rejected').length,
      pending: userList.filter(u => u.status === 'pending').length,
    });
  };

  const handleStatusChange = async (id: number, status: string) => {
    await fetch(`/api/admin/users/${id}/status`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: user?.username, password: 'ubuntu099009', status }),
    });
    const updated = users.map(u => u.id === id ? { ...u, status } : u);
    setUsers(updated);
    updateStats(updated);
    setSelectedUser(null);
  };

  const handleLogout = () => {
    useStore.getState().setUser(null);
    navigate('/');
  };

  const filteredUsers = filterStatus ? users.filter(u => u.status === filterStatus) : users;

  if (!user || !user.is_admin) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-purple-950 p-4 md:p-8">
      {/* Header */}
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-cyan-300 via-blue-300 to-purple-300 bg-clip-text text-transparent mb-2">
            ⚔️ Admin Control Center
          </h1>
          <p className="text-cyan-200/60">Manage users and game settings</p>
        </div>
        <button
          onClick={handleLogout}
          className="backdrop-blur-md bg-gradient-to-br from-red-500/30 to-orange-600/30 hover:from-red-500/50 hover:to-orange-600/50 border border-red-500/70 text-red-300 p-3 rounded-full shadow-lg hover:shadow-red-500/50 transition-all duration-200 transform hover:scale-110"
          title="Logout"
        >
          <LogOut size={24} />
        </button>
      </div>

      {/* Stats Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Total Users */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-cyan-400/30 rounded-2xl p-6 hover:border-cyan-400/60 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-cyan-200/60 text-sm font-medium">Total Users</p>
              <p className="text-3xl font-bold text-cyan-300 mt-2">{stats.total}</p>
            </div>
            <div className="p-3 rounded-full bg-cyan-400/20 border border-cyan-400/40">
              <Users className="text-cyan-300" size={24} />
            </div>
          </div>
        </div>

        {/* Approved */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-green-400/30 rounded-2xl p-6 hover:border-green-400/60 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div >
              <p className="text-green-200/60 text-sm font-medium">Approved</p>
              <p className="text-3xl font-bold text-green-300 mt-2">{stats.approved}</p>
            </div>
            <div className="p-3 rounded-full bg-green-400/20 border border-green-400/40">
              <CheckCircle className="text-green-300" size={24} />
            </div>
          </div>
        </div>

        {/* Pending */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-yellow-400/30 rounded-2xl p-6 hover:border-yellow-400/60 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-yellow-200/60 text-sm font-medium">Pending</p>
              <p className="text-3xl font-bold text-yellow-300 mt-2">{stats.pending}</p>
            </div>
            <div className="p-3 rounded-full bg-yellow-400/20 border border-yellow-400/40">
              <Clock className="text-yellow-300" size={24} />
            </div>
          </div>
        </div>

        {/* Rejected */}
        <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-red-400/30 rounded-2xl p-6 hover:border-red-400/60 transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-red-200/60 text-sm font-medium">Rejected</p>
              <p className="text-3xl font-bold text-red-300 mt-2">{stats.rejected}</p>
            </div>
            <div className="p-3 rounded-full bg-red-400/20 border border-red-400/40">
              <XCircle className="text-red-300" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Users Table */}
        <div className="lg:col-span-2">
          <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-cyan-400/30 rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-cyan-300 flex items-center gap-2">
                <Shield size={24} />
                User Management
              </h2>
              <p className="text-cyan-200/50 text-sm">Showing {filterStatus ? `${filterStatus}` : 'all'} users</p>
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 mb-6 flex-wrap">
              <button
                onClick={() => setFilterStatus(null)}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${
                  !filterStatus
                    ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300'
                    : 'bg-slate-700/30 border-slate-600 text-slate-300 hover:border-cyan-400'
                }`}
              >
                All Users
              </button>
              <button
                onClick={() => setFilterStatus('pending')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${
                  filterStatus === 'pending'
                    ? 'bg-yellow-500/30 border-yellow-400 text-yellow-300'
                    : 'bg-slate-700/30 border-slate-600 text-slate-300 hover:border-yellow-400'
                }`}
              >
                Pending
              </button>
              <button
                onClick={() => setFilterStatus('approved')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${
                  filterStatus === 'approved'
                    ? 'bg-green-500/30 border-green-400 text-green-300'
                    : 'bg-slate-700/30 border-slate-600 text-slate-300 hover:border-green-400'
                }`}
              >
                Approved
              </button>
              <button
                onClick={() => setFilterStatus('rejected')}
                className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 border ${
                  filterStatus === 'rejected'
                    ? 'bg-red-500/30 border-red-400 text-red-300'
                    : 'bg-slate-700/30 border-slate-600 text-slate-300 hover:border-red-400'
                }`}
              >
                Rejected
              </button>
            </div>

            {/* Users List */}
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {filteredUsers.length === 0 ? (
                <div className="text-center py-8 text-cyan-200/50">
                  <p>No users found</p>
                </div>
              ) : (
                filteredUsers.map(u => (
                  <div
                    key={u.id}
                    onClick={() => setSelectedUser(u)}
                    className={`p-4 rounded-xl border cursor-pointer transition-all duration-200 ${
                      selectedUser?.id === u.id
                        ? 'bg-cyan-500/20 border-cyan-400 shadow-lg'
                        : 'bg-slate-700/30 border-slate-600 hover:border-cyan-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-semibold text-cyan-300">{u.username}</p>
                        <p className="text-sm text-cyan-200/60">📍 {u.country}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        u.status === 'approved'
                          ? 'bg-green-500/30 text-green-300 border-green-400/50'
                          : u.status === 'rejected'
                          ? 'bg-red-500/30 text-red-300 border-red-400/50'
                          : 'bg-yellow-500/30 text-yellow-300 border-yellow-400/50'
                      }`}>
                        {u.status.toUpperCase()}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* User Details & Controls */}
        <div className="space-y-6">
          {/* User Details Panel */}
          {selectedUser && (
            <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-purple-400/30 rounded-2xl p-6">
              <h3 className="text-lg font-bold text-purple-300 mb-4">User Details</h3>
              <div className="space-y-3 text-sm mb-6">
                <div>
                  <p className="text-purple-200/60 text-xs uppercase tracking-wider">Username</p>
                  <p className="text-cyan-300 font-mono">{selectedUser.username}</p>
                </div>
                <div>
                  <p className="text-purple-200/60 text-xs uppercase tracking-wider">Country</p>
                  <p className="text-cyan-300">{selectedUser.country}</p>
                </div>
                <div>
                  <p className="text-purple-200/60 text-xs uppercase tracking-wider">Status</p>
                  <p className={`font-semibold ${
                    selectedUser.status === 'approved'
                      ? 'text-green-300'
                      : selectedUser.status === 'rejected'
                      ? 'text-red-300'
                      : 'text-yellow-300'
                  }`}>
                    {selectedUser.status.toUpperCase()}
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                {selectedUser.status !== 'approved' && (
                  <button
                    onClick={() => handleStatusChange(selectedUser.id, 'approved')}
                    className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-green-500/30 to-lime-500/30 hover:from-green-500/50 hover:to-lime-500/50 border border-green-400/60 text-green-300 font-medium transition-all duration-200"
                  >
                    ✓ Approve User
                  </button>
                )}
                {selectedUser.status !== 'rejected' && (
                  <button
                    onClick={() => handleStatusChange(selectedUser.id, 'rejected')}
                    className="w-full px-4 py-2 rounded-xl bg-gradient-to-r from-red-500/30 to-orange-500/30 hover:from-red-500/50 hover:to-orange-500/50 border border-red-400/60 text-red-300 font-medium transition-all duration-200"
                  >
                    ✕ Reject User
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Game Controls Panel */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-lime-400/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-lime-300 mb-4 flex items-center gap-2">
              <Settings size={20} />
              Game Settings
            </h3>
            <div className="space-y-3">
              <button className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-blue-500/20 to-cyan-500/20 hover:from-blue-500/40 hover:to-cyan-500/40 border border-blue-400/40 text-blue-300 text-sm font-medium transition-all duration-200">
                📊 View Game Statistics
              </button>
              <button className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-purple-500/20 to-pink-500/20 hover:from-purple-500/40 hover:to-pink-500/40 border border-purple-400/40 text-purple-300 text-sm font-medium transition-all duration-200">
                🗺️ Manage Map Zones
              </button>
              <button className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-orange-500/20 to-yellow-500/20 hover:from-orange-500/40 hover:to-yellow-500/40 border border-orange-400/40 text-orange-300 text-sm font-medium transition-all duration-200">
                🦁 Control Animals
              </button>
              <button className="w-full px-4 py-3 rounded-xl bg-gradient-to-r from-emerald-500/20 to-teal-500/20 hover:from-emerald-500/40 hover:to-teal-500/40 border border-emerald-400/40 text-emerald-300 text-sm font-medium transition-all duration-200">
                ⚙️ System Settings
              </button>
            </div>
          </div>

          {/* Admin Info Panel */}
          <div className="backdrop-blur-xl bg-gradient-to-br from-slate-900/80 via-slate-800/70 to-slate-900/80 border border-cyan-400/30 rounded-2xl p-6">
            <h3 className="text-lg font-bold text-cyan-300 mb-3">Admin Account</h3>
            <div className="space-y-2 text-sm">
              <p className="text-cyan-200/60">👤 {user?.username}</p>
              <p className="text-cyan-200/60">🌍 {user?.country}</p>
              <p className="text-cyan-200/60">🔑 Super Admin Access</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

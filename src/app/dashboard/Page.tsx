'use client';
import { useState, useEffect } from 'react';
import { Users, Plus, Trash2, Copy, Activity, Link } from 'lucide-react';

interface Group {
  id: string;
  name: string;
  rotationIntervalMinutes: number;
  participantCount: number;
  createdAt: string | Date;
}

export default function Dashboard() {
  const [groups, setGroups] = useState<Group[]>([]);
  const [stats, setStats] = useState({ total: 0, active: 0, participants: 0 });
  const [showCreate, setShowCreate] = useState(false);
  const [showDelete, setShowDelete] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [interval, setInterval] = useState(15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchGroups = async () => {
    try {
      const res = await fetch('/api/groups', { cache: 'no-store' });
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}: Failed to fetch groups`);
      }
      const data: Group[] = await res.json();
      if (!Array.isArray(data)) {
        throw new Error('Invalid response: Expected array of groups');
      }
      setGroups(data);
      setStats({
        total: data.length,
        active: data.filter(g => g.participantCount > 0).length,
        participants: data.reduce((acc, g) => acc + g.participantCount, 0),
      });
      setError(null);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error fetching groups';
      setError(message);
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGroups();
    const intervalId: number = window.setInterval(fetchGroups, 5000); // Poll every 5s
    return () => clearInterval(intervalId);
  }, []);

  const createGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, rotationIntervalMinutes: interval }),
      });
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}: Failed to create group`);
      }
      setShowCreate(false);
      setName('');
      setInterval(15);
      await fetchGroups();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error creating group';
      setError(message);
      console.error('Create error:', err);
    } finally {
      setLoading(false);
    }
  };

  const deleteGroup = async (id: string) => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/groups/${id}`, { method: 'DELETE' });
      if (!res.ok) {
        throw new Error(`HTTP error ${res.status}: Failed to delete group`);
      }
      setShowDelete(null);
      await fetchGroups();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error deleting group';
      setError(message);
      console.error('Delete error:', err);
    } finally {
      setLoading(false);
    }
  };

  const copyInvite = (id: string) => {
    if (loading) return;
    navigator.clipboard.writeText(`${window.location.origin}/group/${id}`).catch(err => {
      setError('Failed to copy invite link');
      console.error('Copy error:', err);
    });
  };

  if (error) {
    return (
      <div className="p-4 text-red-500 bg-[#0F1118] min-h-screen">
        {error}
        <button
          onClick={fetchGroups}
          className="ml-4 bg-[#6B6CF6] text-white px-4 py-2 rounded"
        >
          Retry
        </button>
      </div>
    );
  }

  if (loading && !groups.length) {
    return <div className="p-4 text-[#8B8F9A] bg-[#0F1118] min-h-screen">Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-[#0F1118] text-[#E4E6EB] p-4">
      <h1 className="text-3xl font-bold mb-8">Admin Dashboard</h1>

      {/* Stats Panel */}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        <div className="bg-[#13151C] p-4 rounded-lg">
          <Users className="w-8 h-8 text-[#6B6CF6] inline mr-2" />
          <div>Total Groups: <span className="font-bold">{stats.total}</span></div>
        </div>
        <div className="bg-[#13151C] p-4 rounded-lg">
          <Activity className="w-8 h-8 text-[#6B6CF6] inline mr-2" />
          <div>Active Groups: <span className="font-bold">{stats.active}</span></div>
        </div>
        <div className="bg-[#13151C] p-4 rounded-lg">
          <Users className="w-8 h-8 text-[#6B6CF6] inline mr-2" />
          <div>Participants: <span className="font-bold">{stats.participants}</span></div>
        </div>
      </div>

      {/* Create Group */}
      <button
        onClick={() => setShowCreate(true)}
        className="bg-[#6B6CF6] text-white px-4 py-2 rounded mb-4 flex items-center disabled:opacity-50"
        disabled={loading}
      >
        <Plus className="w-4 h-4 mr-2" /> Create Group
      </button>

      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#13151C] p-6 rounded-lg w-80">
            <h2 className="text-xl mb-4">Create New Group</h2>
            <form onSubmit={createGroup}>
              <input
                type="text"
                placeholder="Group Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-[#0F1118] border border-[#8B8F9A] p-2 rounded mb-4 text-[#E4E6EB]"
                required
                disabled={loading}
              />
              <input
                type="number"
                placeholder="Rotation Interval (minutes)"
                value={interval}
                onChange={(e) => setInterval(Number(e.target.value))}
                min={5}
                max={60}
                className="w-full bg-[#0F1118] border border-[#8B8F9A] p-2 rounded mb-4 text-[#E4E6EB]"
                required
                disabled={loading}
              />
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 text-[#8B8F9A]"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-[#6B6CF6] text-white px-4 py-2 rounded disabled:opacity-50"
                  disabled={loading}
                >
                  Create
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Groups List */}
      <div className="space-y-4">
        {groups.length === 0 ? (
          <p className="text-[#8B8F9A]">No groups yet. Create one!</p>
        ) : (
          groups.map((group) => (
            <div key={group.id} className="bg-[#13151C] p-4 rounded-lg flex justify-between items-center">
              <div>
                <h3 className="text-lg">{group.name}</h3>
                <p className="text-[#8B8F9A]">
                  Interval: {group.rotationIntervalMinutes}min | Participants: {group.participantCount}
                </p>
              </div>
              <div className="flex space-x-2">
                <button
                  onClick={() => copyInvite(group.id)}
                  className="p-2 text-[#6B6CF6] disabled:opacity-50"
                  disabled={loading}
                  title="Copy invite link"
                >
                  <Copy className="w-4 h-4" />
                </button>
                <a href= {`/group/${group.id}`} className="p-2 text-[#6B6CF6]">
                  <Link className="w-4 h-4" />
                </a>
                <button
                  onClick={() => setShowDelete(group.id)}
                  className="p-2 text-red-500 disabled:opacity-50"
                  disabled={loading}
                  title="Delete group"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Delete Confirmation */}
      {showDelete && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-[#13151C] p-6 rounded-lg">
            <h2 className="text-xl mb-4">Delete Group?</h2>
            <p className="text-[#8B8F9A] mb-4">This will remove all participants and messages.</p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowDelete(null)}
                className="px-4 py-2 text-[#8B8F9A]"
                disabled={loading}
              >
                Cancel
              </button>
              <button
                onClick={() => deleteGroup(showDelete)}
                className="bg-red-500 text-white px-4 py-2 rounded disabled:opacity-50"
                disabled={loading}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
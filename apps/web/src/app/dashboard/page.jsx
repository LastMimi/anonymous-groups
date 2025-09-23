import { useState, useEffect } from "react";
import {
  Users,
  Plus,
  ArrowRight,
  Copy,
  Shield,
  RotateCcw,
  Settings,
  Eye,
  Trash2,
  BarChart3,
  AlertCircle,
} from "lucide-react";

export default function DashboardPage() {
  const [groups, setGroups] = useState([]);
  const [isCreating, setIsCreating] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [rotationInterval, setRotationInterval] = useState(15);
  const [showStats, setShowStats] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  useEffect(() => {
    loadGroups();
  }, []);

  const loadGroups = async () => {
    try {
      const response = await fetch("/api/groups");
      if (response.ok) {
        const data = await response.json();
        setGroups(data.groups || []);
      }
    } catch (error) {
      console.error("Failed to load groups:", error);
    }
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) return;

    setIsCreating(true);
    try {
      const response = await fetch("/api/groups", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: groupName,
          rotationIntervalMinutes: rotationInterval,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setGroups((prev) => [data.group, ...prev]);
        setGroupName("");
        setShowCreateForm(false);
        window.location.href = `/group/${data.group.id}`;
      }
    } catch (error) {
      console.error("Failed to create group:", error);
    } finally {
      setIsCreating(false);
    }
  };

  const handleDeleteGroup = async (groupId) => {
    try {
      const response = await fetch(`/api/groups/${groupId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setGroups((prev) => prev.filter((g) => g.id !== groupId));
        setDeleteConfirm(null);
      } else {
        console.error("Failed to delete group");
      }
    } catch (error) {
      console.error("Failed to delete group:", error);
    }
  };

  const copyInviteLink = (groupId) => {
    const link = `${window.location.origin}/join?group=${groupId}`;
    navigator.clipboard.writeText(link);
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  const getTotalStats = () => {
    const totalParticipants = groups.reduce(
      (sum, group) => sum + (parseInt(group.participant_count) || 0),
      0,
    );
    const totalGroups = groups.length;
    const activeGroups = groups.filter(
      (g) => (parseInt(g.participant_count) || 0) > 0,
    ).length;

    return { totalParticipants, totalGroups, activeGroups };
  };

  const stats = getTotalStats();

  return (
    <div className="min-h-screen bg-[#0F1118] font-inter">
      <div className="mx-auto w-full max-w-[1440px] lg:p-6">
        <div className="flex flex-col md:flex-row min-h-screen text-[#E4E6EB] lg:rounded-2xl lg:overflow-hidden">
          {/* Sidebar */}
          <div className="w-64 shrink-0 bg-[#0F1118] py-6 flex flex-col gap-8">
            <div className="px-6 flex items-center gap-3">
              <div className="w-6 h-6 bg-[#6B6CF6] rounded flex items-center justify-center">
                <Shield size={16} className="text-white" />
              </div>
              <span className="text-sm leading-none font-medium text-[#E4E6EB]">
                AnonGroups
              </span>
            </div>

            <nav className="px-6">
              <ul className="flex flex-col gap-1">
                <li>
                  <button
                    onClick={() => setShowCreateForm(!showCreateForm)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium bg-[#6B6CF6] text-white hover:bg-[#5C5DF0] transition-colors"
                  >
                    <Plus size={18} />
                    Create Group
                  </button>
                </li>
                <li>
                  <a
                    href="#"
                    className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium bg-[#20222B] text-[#FFFFFF]"
                  >
                    <Users size={18} />
                    My Groups
                  </a>
                </li>
                <li>
                  <button
                    onClick={() => setShowStats(!showStats)}
                    className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-[#E4E6EB]/70 hover:bg-[#1B1D24]"
                  >
                    <BarChart3 size={18} />
                    Statistics
                  </button>
                </li>
                <li>
                  <a
                    href="/join"
                    className="flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium text-[#E4E6EB]/70 hover:bg-[#1B1D24]"
                  >
                    <ArrowRight size={18} />
                    Join Group
                  </a>
                </li>
              </ul>
            </nav>

            {/* Stats Panel */}
            {showStats && (
              <div className="px-6">
                <div className="bg-[#13151C] p-4 rounded-lg border border-[#2E303A]">
                  <h3 className="text-sm font-semibold text-[#E4E6EB] mb-3">
                    Overview
                  </h3>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-[#8B8F9A]">Total Groups:</span>
                      <span className="text-[#E4E6EB] font-medium">
                        {stats.totalGroups}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8B8F9A]">Active Groups:</span>
                      <span className="text-[#6B6CF6] font-medium">
                        {stats.activeGroups}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#8B8F9A]">
                        Total Participants:
                      </span>
                      <span className="text-[#E4E6EB] font-medium">
                        {stats.totalParticipants}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div className="px-6 mt-auto">
              <div className="bg-[#13151C] p-4 rounded-lg border border-[#2E303A]">
                <div className="flex items-center gap-2 mb-2">
                  <Eye size={16} className="text-[#6B6CF6]" />
                  <span className="text-xs font-medium text-[#E4E6EB]">
                    Admin Dashboard
                  </span>
                </div>
                <p className="text-xs text-[#8B8F9A]">
                  Manage all anonymous groups and monitor activity
                </p>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1 bg-[#13151C] p-8 md:p-12">
            <header className="flex justify-between items-center mb-8">
              <div>
                <h1 className="text-lg leading-[22px] font-semibold text-[#E4E6EB] mb-1">
                  Admin Dashboard
                </h1>
                <p className="text-sm text-[#8B8F9A]">
                  Manage your anonymous discussion groups
                </p>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs font-medium text-[#9AA0AC]">
                  {groups.length} groups • {stats.totalParticipants}{" "}
                  participants
                </span>
                <div className="w-8 h-8 bg-[#2E303A] rounded-full flex items-center justify-center">
                  <Shield size={16} className="text-[#8B8F9A]" />
                </div>
              </div>
            </header>

            {/* Create Group Form */}
            {showCreateForm && (
              <div className="bg-[#0F1118] p-6 rounded-lg border border-[#2E303A] mb-8">
                <h2 className="text-sm font-semibold text-[#E4E6EB] mb-4">
                  Create New Anonymous Group
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-[#E4E6EB] mb-2">
                      Group Name *
                    </label>
                    <input
                      type="text"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      className="w-full h-10 px-4 rounded-md bg-[#13151C] border border-[#2E303A] text-[#E4E6EB] placeholder-[#646B7B] focus:outline-none focus:border-[#6B6CF6]"
                      placeholder="Enter group name"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#E4E6EB] mb-2">
                      ID Rotation Interval (minutes)
                    </label>
                    <select
                      value={rotationInterval}
                      onChange={(e) =>
                        setRotationInterval(Number(e.target.value))
                      }
                      className="w-full h-10 px-4 rounded-md bg-[#13151C] border border-[#2E303A] text-[#E4E6EB] focus:outline-none focus:border-[#6B6CF6]"
                    >
                      <option value={5}>5 minutes</option>
                      <option value={15}>15 minutes</option>
                      <option value={30}>30 minutes</option>
                      <option value={60}>1 hour</option>
                    </select>
                  </div>

                  <div className="flex gap-3 pt-2">
                    <button
                      onClick={() => setShowCreateForm(false)}
                      className="px-4 py-2 text-sm font-medium text-[#E4E6EB] border border-[#2E303A] rounded-lg hover:bg-[#20222B] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreateGroup}
                      disabled={!groupName.trim() || isCreating}
                      className="px-4 py-2 text-sm font-medium text-white bg-[#6B6CF6] hover:bg-[#5C5DF0] rounded-lg transition-colors disabled:opacity-50"
                    >
                      {isCreating ? "Creating..." : "Create Group"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteConfirm && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <div className="bg-[#13151C] p-6 rounded-lg border border-[#2E303A] max-w-md mx-4">
                  <div className="flex items-center gap-3 mb-4">
                    <AlertCircle size={20} className="text-red-400" />
                    <h3 className="text-lg font-semibold text-[#E4E6EB]">
                      Delete Group
                    </h3>
                  </div>
                  <p className="text-[#8B8F9A] mb-6">
                    Are you sure you want to delete "{deleteConfirm.name}"? This
                    will permanently remove all messages and participants. This
                    action cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="flex-1 px-4 py-2 text-sm font-medium text-[#E4E6EB] border border-[#2E303A] rounded-lg hover:bg-[#20222B] transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleDeleteGroup(deleteConfirm.id)}
                      className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition-colors"
                    >
                      Delete Group
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Groups List */}
            <div className="space-y-4">
              {groups.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-[#6B6CF6]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Users size={32} className="text-[#6B6CF6]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#E4E6EB] mb-2">
                    No groups yet
                  </h3>
                  <p className="text-[#8B8F9A] mb-6">
                    Create your first anonymous group to get started
                  </p>
                  <button
                    onClick={() => setShowCreateForm(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#6B6CF6] hover:bg-[#5C5DF0] text-white font-medium rounded-lg transition-colors"
                  >
                    <Plus size={18} />
                    Create First Group
                  </button>
                </div>
              ) : (
                groups.map((group) => (
                  <div
                    key={group.id}
                    className="bg-[#0F1118] p-6 rounded-lg border border-[#2E303A] hover:border-[#6B6CF6]/30 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold text-[#E4E6EB]">
                            {group.name}
                          </h3>
                          <div className="flex items-center gap-1 text-xs text-[#8B8F9A]">
                            <RotateCcw size={12} />
                            {group.rotation_interval_minutes}m rotation
                          </div>
                          <div
                            className={`px-2 py-1 rounded text-xs font-medium ${
                              (parseInt(group.participant_count) || 0) > 0
                                ? "bg-green-500/10 text-green-400 border border-green-500/20"
                                : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                            }`}
                          >
                            {(parseInt(group.participant_count) || 0) > 0
                              ? "Active"
                              : "Inactive"}
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-[#8B8F9A] mb-4">
                          <span>
                            {group.participant_count || 0} participants
                          </span>
                          <span>Created {formatTimeAgo(group.created_at)}</span>
                          <span className="font-mono text-xs bg-[#2E303A] px-2 py-1 rounded">
                            ID: {group.id.split("-")[0]}...
                          </span>
                        </div>

                        <div className="flex items-center gap-3">
                          <button
                            onClick={() =>
                              (window.location.href = `/group/${group.id}`)
                            }
                            className="inline-flex items-center gap-2 px-4 py-2 bg-[#6B6CF6] hover:bg-[#5C5DF0] text-white text-sm font-medium rounded-lg transition-colors"
                          >
                            Enter Group
                            <ArrowRight size={16} />
                          </button>

                          <button
                            onClick={() => copyInviteLink(group.id)}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-[#2E303A] text-[#E4E6EB] text-sm font-medium rounded-lg hover:bg-[#20222B] transition-colors"
                          >
                            <Copy size={16} />
                            Copy Invite
                          </button>

                          <button
                            onClick={() => setDeleteConfirm(group)}
                            className="inline-flex items-center gap-2 px-4 py-2 border border-red-500/20 text-red-400 text-sm font-medium rounded-lg hover:bg-red-500/10 transition-colors"
                          >
                            <Trash2 size={16} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
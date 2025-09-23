import { useState, useEffect } from "react";
import { Shield, ArrowRight, Users, AlertCircle } from "lucide-react";

export default function JoinPage() {
  const [groupId, setGroupId] = useState("");
  const [groupInfo, setGroupInfo] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isJoining, setIsJoining] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const groupParam = urlParams.get("group");
    if (groupParam) {
      setGroupId(groupParam);
      loadGroupInfo(groupParam);
    }
  }, []);

  const loadGroupInfo = async (id) => {
    setIsLoading(true);
    setError("");
    try {
      const response = await fetch(`/api/groups/${id}`);
      if (response.ok) {
        const data = await response.json();
        setGroupInfo(data.group);
      } else {
        setError("Group not found or invalid invite link");
      }
    } catch (error) {
      console.error("Failed to load group info:", error);
      setError("Failed to load group information");
    } finally {
      setIsLoading(false);
    }
  };

  const handleJoinGroup = async () => {
    if (!groupInfo) return;

    setIsJoining(true);
    setError("");
    try {
      const response = await fetch(`/api/groups/${groupInfo.id}/join`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (response.ok && data.success) {
        // Store anonymous user ID in session storage
        sessionStorage.setItem("anonymousUserId", data.anonymousUserId);
        window.location.href = `/group/${groupInfo.id}`;
      } else {
        const errorMessage =
          data.details || data.error || "Failed to join group";
        setError(errorMessage);
        console.error("Join group failed:", data);
      }
    } catch (error) {
      console.error("Failed to join group:", error);
      setError("Network error: Could not connect to server");
    } finally {
      setIsJoining(false);
    }
  };

  const handleManualJoin = () => {
    if (groupId.trim()) {
      loadGroupInfo(groupId.trim());
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const date = new Date(dateString);
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h ago`;
    return `${Math.floor(diffInMinutes / 1440)}d ago`;
  };

  return (
    <div className="min-h-screen bg-[#0F1118] font-inter">
      <div className="mx-auto w-full max-w-[1440px]">
        {/* Header */}
        <header className="flex justify-between items-center p-6 lg:p-8">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-[#6B6CF6] rounded-lg flex items-center justify-center">
              <Shield size={20} className="text-white" />
            </div>
            <span className="text-lg font-semibold text-[#E4E6EB]">
              AnonGroups
            </span>
          </div>
          <a
            href="/dashboard"
            className="px-4 py-2 text-sm font-medium text-[#E4E6EB] border border-[#2E303A] rounded-lg hover:bg-[#20222B] transition-colors"
          >
            Dashboard
          </a>
        </header>

        <div className="flex justify-center px-6 lg:px-8 pt-16">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <div className="w-16 h-16 bg-[#6B6CF6]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users size={32} className="text-[#6B6CF6]" />
              </div>
              <h1 className="text-2xl font-bold text-[#E4E6EB] mb-2">
                Join Anonymous Group
              </h1>
              <p className="text-[#8B8F9A]">
                Enter with a unique invite link or group ID
              </p>
            </div>

            {/* Manual Group ID Input */}
            <div className="bg-[#13151C] p-6 rounded-lg border border-[#2E303A] mb-6">
              <label className="block text-sm font-medium text-[#E4E6EB] mb-3">
                Group Invite Link or ID
              </label>
              <div className="flex gap-3">
                <input
                  type="text"
                  value={groupId}
                  onChange={(e) => setGroupId(e.target.value)}
                  className="flex-1 h-10 px-4 rounded-md bg-[#0F1118] border border-[#2E303A] text-[#E4E6EB] placeholder-[#646B7B] focus:outline-none focus:border-[#6B6CF6]"
                  placeholder="Enter group ID or paste invite link"
                />
                <button
                  onClick={handleManualJoin}
                  disabled={!groupId.trim() || isLoading}
                  className="px-4 py-2 bg-[#6B6CF6] hover:bg-[#5C5DF0] text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50"
                >
                  {isLoading ? "Loading..." : "Find"}
                </button>
              </div>

              {/* Test Groups Section */}
              <div className="mt-4 pt-4 border-t border-[#2E303A]">
                <p className="text-xs text-[#8B8F9A] mb-3">
                  Try these test groups:
                </p>
                <div className="space-y-2">
                  <button
                    onClick={() => {
                      setGroupId("6e215d8c-c3b9-46db-b340-f500e4ee75da");
                      loadGroupInfo("6e215d8c-c3b9-46db-b340-f500e4ee75da");
                    }}
                    className="block w-full text-left text-xs text-[#6B6CF6] hover:text-[#5C5DF0] transition-colors"
                  >
                    Anonymous Product Feedback (15min rotation)
                  </button>
                  <button
                    onClick={() => {
                      setGroupId("244bfcb4-0d9c-40a9-892b-13c0843a326b");
                      loadGroupInfo("244bfcb4-0d9c-40a9-892b-13c0843a326b");
                    }}
                    className="block w-full text-left text-xs text-[#6B6CF6] hover:text-[#5C5DF0] transition-colors"
                  >
                    Private Support Discussion (30min rotation)
                  </button>
                </div>
              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
                <div className="flex items-center gap-2">
                  <AlertCircle size={18} className="text-red-400" />
                  <span className="text-red-400 text-sm font-medium">
                    {error}
                  </span>
                </div>
              </div>
            )}

            {/* Group Information */}
            {groupInfo && (
              <div className="bg-[#13151C] p-6 rounded-lg border border-[#2E303A] mb-6">
                <h3 className="text-lg font-semibold text-[#E4E6EB] mb-4">
                  Group Details
                </h3>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-sm text-[#8B8F9A]">Name:</span>
                    <span className="text-sm text-[#E4E6EB] font-medium">
                      {groupInfo.name}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#8B8F9A]">
                      Participants:
                    </span>
                    <span className="text-sm text-[#E4E6EB]">
                      {groupInfo.participant_count || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#8B8F9A]">ID Rotation:</span>
                    <span className="text-sm text-[#E4E6EB]">
                      Every {groupInfo.rotation_interval_minutes} minutes
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm text-[#8B8F9A]">Created:</span>
                    <span className="text-sm text-[#E4E6EB]">
                      {formatTimeAgo(groupInfo.created_at)}
                    </span>
                  </div>
                </div>

                <div className="bg-[#6B6CF6]/10 p-4 rounded-lg border border-[#6B6CF6]/20 mb-6">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield size={16} className="text-[#6B6CF6]" />
                    <span className="text-sm font-medium text-[#6B6CF6]">
                      Privacy Notice
                    </span>
                  </div>
                  <p className="text-xs text-[#8B8F9A]">
                    You'll be assigned a rotating anonymous ID. No personal
                    information is stored or tracked.
                  </p>
                </div>

                <button
                  onClick={handleJoinGroup}
                  disabled={isJoining}
                  className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#6B6CF6] hover:bg-[#5C5DF0] text-white font-medium rounded-lg transition-colors disabled:opacity-50"
                >
                  {isJoining ? "Joining..." : "Join Group Anonymously"}
                  <ArrowRight size={18} />
                </button>
              </div>
            )}

            {/* How it Works */}
            <div className="bg-[#13151C] p-6 rounded-lg border border-[#2E303A]">
              <h3 className="text-sm font-semibold text-[#E4E6EB] mb-4">
                How Anonymous Groups Work
              </h3>
              <div className="space-y-3 text-xs text-[#8B8F9A]">
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-[#6B6CF6] rounded-full mt-1.5 flex-shrink-0"></div>
                  <span>
                    You'll receive a randomly generated issue ID (e.g.,
                    "Issue-7429")
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-[#6B6CF6] rounded-full mt-1.5 flex-shrink-0"></div>
                  <span>
                    Your ID rotates automatically at set intervals for privacy
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-[#6B6CF6] rounded-full mt-1.5 flex-shrink-0"></div>
                  <span>No personal data is collected or stored</span>
                </div>
                <div className="flex items-start gap-2">
                  <div className="w-1.5 h-1.5 bg-[#6B6CF6] rounded-full mt-1.5 flex-shrink-0"></div>
                  <span>Leave anytime without leaving any trace</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
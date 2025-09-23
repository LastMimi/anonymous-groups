import { useState, useEffect, useRef } from 'react';
import { Shield, Send, Users, RotateCcw, Copy, ArrowLeft, Clock } from 'lucide-react';

export default function GroupPage({ params }) {
  const [group, setGroup] = useState(null);
  const [messages, setMessages] = useState([]);
  const [participants, setParticipants] = useState([]);
  const [message, setMessage] = useState('');
  const [anonymousUserId, setAnonymousUserId] = useState('');
  const [currentIssueId, setCurrentIssueId] = useState('');
  const [nextRotation, setNextRotation] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef(null);
  const pollInterval = useRef(null);

  useEffect(() => {
    const userId = sessionStorage.getItem('anonymousUserId');
    if (!userId) {
      window.location.href = `/join?group=${params.id}`;
      return;
    }
    setAnonymousUserId(userId);
    loadGroupData();
    startPolling();

    return () => {
      if (pollInterval.current) {
        clearInterval(pollInterval.current);
      }
    };
  }, [params.id]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadGroupData = async () => {
    try {
      const [groupRes, messagesRes, participantsRes] = await Promise.all([
        fetch(`/api/groups/${params.id}`),
        fetch(`/api/groups/${params.id}/messages`),
        fetch(`/api/groups/${params.id}/participants`)
      ]);

      if (groupRes.ok) {
        const groupData = await groupRes.json();
        setGroup(groupData.group);
      }

      if (messagesRes.ok) {
        const messagesData = await messagesRes.json();
        setMessages(messagesData.messages || []);
      }

      if (participantsRes.ok) {
        const participantsData = await participantsRes.json();
        setParticipants(participantsData.participants || []);
        
        // Find current user's issue ID
        const currentUser = participantsData.participants?.find(p => p.anonymous_user_id === sessionStorage.getItem('anonymousUserId'));
        if (currentUser) {
          setCurrentIssueId(currentUser.current_issue_id);
          setNextRotation(new Date(currentUser.next_rotation));
        }
      }
    } catch (error) {
      console.error('Failed to load group data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const startPolling = () => {
    pollInterval.current = setInterval(() => {
      loadGroupData();
    }, 5000); // Poll every 5 seconds
  };

  const handleSendMessage = async () => {
    if (!message.trim() || isSending) return;

    setIsSending(true);
    try {
      const response = await fetch(`/api/groups/${params.id}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: message.trim(),
          anonymousUserId
        })
      });

      if (response.ok) {
        setMessage('');
        loadGroupData(); // Refresh messages
      }
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      setIsSending(false);
    }
  };

  const copyInviteLink = () => {
    const link = `${window.location.origin}/join?group=${params.id}`;
    navigator.clipboard.writeText(link);
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getTimeUntilRotation = () => {
    if (!nextRotation) return '';
    
    const now = new Date();
    const diff = nextRotation - now;
    
    if (diff <= 0) return 'Rotating now...';
    
    const minutes = Math.floor(diff / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);
    
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0F1118] font-inter flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-[#6B6CF6] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#8B8F9A]">Loading group...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0F1118] font-inter">
      <div className="mx-auto w-full max-w-[1440px] lg:p-6">
        <div className="flex flex-col md:flex-row min-h-screen text-[#E4E6EB] lg:rounded-2xl lg:overflow-hidden">
          
          {/* Sidebar */}
          <div className="w-64 shrink-0 bg-[#0F1118] py-6 flex flex-col gap-6">
            <div className="px-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-6 h-6 bg-[#6B6CF6] rounded flex items-center justify-center">
                  <Shield size={16} className="text-white" />
                </div>
                <span className="text-sm leading-none font-medium text-[#E4E6EB]">AnonGroups</span>
              </div>

              <button
                onClick={() => window.location.href = '/dashboard'}
                className="flex items-center gap-2 text-sm text-[#8B8F9A] hover:text-[#E4E6EB] mb-6"
              >
                <ArrowLeft size={16} />
                Back to Dashboard
              </button>

              {/* Group Info */}
              <div className="bg-[#13151C] p-4 rounded-lg border border-[#2E303A] mb-6">
                <h3 className="text-sm font-semibold text-[#E4E6EB] mb-2">{group?.name}</h3>
                <div className="space-y-2 text-xs text-[#8B8F9A]">
                  <div className="flex items-center gap-2">
                    <RotateCcw size={12} />
                    <span>{group?.rotation_interval_minutes}m rotation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users size={12} />
                    <span>{participants.length} participants</span>
                  </div>
                </div>
                
                <button
                  onClick={copyInviteLink}
                  className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 bg-[#6B6CF6] hover:bg-[#5C5DF0] text-white text-xs font-medium rounded-lg transition-colors"
                >
                  <Copy size={12} />
                  Copy Invite Link
                </button>
              </div>

              {/* Current ID Status */}
              <div className="bg-[#13151C] p-4 rounded-lg border border-[#2E303A] mb-6">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs font-medium text-[#E4E6EB]">Your Current ID</span>
                </div>
                <p className="text-sm font-mono text-[#6B6CF6] mb-2">{currentIssueId}</p>
                <div className="flex items-center gap-1 text-xs text-[#8B8F9A]">
                  <Clock size={12} />
                  <span>Next rotation: {getTimeUntilRotation()}</span>
                </div>
              </div>
            </div>

            {/* Participants List */}
            <div className="px-6 flex-1 min-h-0">
              <h4 className="text-xs font-semibold text-[#6B6E7A] uppercase tracking-wide mb-3">
                Active Participants
              </h4>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {participants.map((participant, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span className={`font-mono ${participant.anonymous_user_id === anonymousUserId ? 'text-[#6B6CF6] font-medium' : 'text-[#8B8F9A]'}`}>
                      {participant.current_issue_id}
                    </span>
                    {participant.anonymous_user_id === anonymousUserId && (
                      <span className="text-[#6B6CF6] text-xs">(you)</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Main Chat Area */}
          <div className="flex-1 bg-[#13151C] flex flex-col">
            {/* Chat Header */}
            <header className="p-6 border-b border-[#2E303A]">
              <h1 className="text-lg font-semibold text-[#E4E6EB]">{group?.name}</h1>
              <p className="text-sm text-[#8B8F9A]">Anonymous discussion • IDs rotate every {group?.rotation_interval_minutes} minutes</p>
            </header>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 ? (
                <div className="text-center py-12">
                  <div className="w-16 h-16 bg-[#6B6CF6]/10 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Shield size={32} className="text-[#6B6CF6]" />
                  </div>
                  <h3 className="text-lg font-semibold text-[#E4E6EB] mb-2">Welcome to the group!</h3>
                  <p className="text-[#8B8F9A]">Start the conversation with an anonymous message</p>
                </div>
              ) : (
                messages.map((msg, index) => (
                  <div key={index} className="group">
                    <div className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-[#6B6CF6]/20 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-xs font-mono text-[#6B6CF6]">
                          {msg.issue_id?.split('-')[1]?.slice(-2) || '??'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-sm font-mono text-[#6B6CF6]">{msg.issue_id}</span>
                          <span className="text-xs text-[#6B6E7A]">{formatTime(msg.created_at)}</span>
                        </div>
                        <p className="text-[#E4E6EB] text-sm leading-relaxed break-words">{msg.message}</p>
                      </div>
                    </div>
                  </div>
                ))
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="p-6 border-t border-[#2E303A]">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  className="flex-1 h-12 px-4 rounded-lg bg-[#0F1118] border border-[#2E303A] text-[#E4E6EB] placeholder-[#646B7B] focus:outline-none focus:border-[#6B6CF6]"
                  placeholder={`Send as ${currentIssueId}...`}
                  disabled={isSending}
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!message.trim() || isSending}
                  className="px-6 py-3 bg-[#6B6CF6] hover:bg-[#5C5DF0] text-white rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSending ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    <Send size={18} />
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
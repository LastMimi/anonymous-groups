'use client';
import { useState, useEffect } from 'react';
import { Send, Users } from 'lucide-react';
import { store, generateAnonId } from '@/lib/memoryStore';

export default function GroupChat({ params }: { params: { id: string } }) {
  const [group, setGroup] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [participants, setParticipants] = useState<any[]>([]);
  const [message, setMessage] = useState('');
  const [anonId, setAnonId] = useState(generateAnonId());
  const [issueId, setIssueId] = useState(anonId);
  const [nextRotation, setNextRotation] = useState(new Date(Date.now() + 15 * 60 * 1000));

  // Fetch group and data
  useEffect(() => {
    const fetchData = async () => {
      const res = await fetch(/api/groups/${params.id});
      if (res.ok) {
        const groupData = await res.json();
        setGroup(groupData);

        // Simulate joining (in real app, this could be a POST)
        const participant = store.addParticipant(params.id);
        setParticipants(store.getParticipants(params.id));
        setMessages(store.getMessages(params.id));
      }
    };
    fetchData();
    const interval = setInterval(() => {
      setParticipants(store.getParticipants(params.id));
      setMessages(store.getMessages(params.id));

      // Simulate rotation
      if (group && isRotationDue(nextRotation, group.rotationIntervalMinutes)) {
        const newId = generateAnonId();
        setIssueId(newId);
        setNextRotation(new Date(Date.now() + group.rotationIntervalMinutes * 60 * 1000));
      }
    }, 5000); // Poll every 5s
    return () => clearInterval(interval);
  }, [params.id, group, nextRotation]);

  const sendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    store.addMessage(params.id, anonId, issueId, message);
    setMessages(store.getMessages(params.id));
    setMessage('');
  };

  if (!group) return <div className="p-4 text-[#8B8F9A] bg-[#0F1118] min-h-screen">Loading...</div>;

  return (
    <div className="min-h-screen bg-[#0F1118] text-[#E4E6EB] p-4">
      <h1 className="text-3xl font-bold mb-4">{group.name}</h1>
      <div className="flex gap-4">
        {/* Chat Area */}
        <div className="flex-1 bg-[#13151C] p-4 rounded-lg h-[70vh] flex flex-col">
          <div className="flex-1 overflow-y-auto mb-4">
            {messages.map((msg) => (
              <div key={msg.id} className="mb-2">
                <span className="text-[#6B6CF6]">{msg.issueId}</span>: {msg.message}
                <span className="text-[#8B8F9A] text-sm ml-2">
                  {new Date(msg.createdAt).toLocaleTimeString()}
                </span>
              </div>
            ))}
          </div>
          <form onSubmit={sendMessage} className="flex gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 bg-[#0F1118] border border-[#8B8F9A] p-2 rounded text-[#E4E6EB]"
            />
            <button type="submit" className="bg-[#6B6CF6] text-white p-2 rounded">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
        {/* Participants */}
        <div className="w-64 bg-[#13151C] p-4 rounded-lg">
          <h2 className="text-lg mb-4 flex items-center">
            <Users className="w-4 h-4 mr-2" /> Participants
          </h2>
          {participants.map((p) => (
            <div key={p.id} className="text-[#8B8F9A]">{p.currentIssueId}</div>
          ))}
        </div>
      </div>
      <div className="mt-4 text-[#8B8F9A]">
        Your ID: {issueId} | Next rotation: {new Date(nextRotation).toLocaleTimeString()}
      </div>
    </div>
  );
}
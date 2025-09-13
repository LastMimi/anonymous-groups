'use client';
import { Brain, Users, Shield } from 'lucide-react';

export default function Home() {
  return (
    <div className="min-h-screen bg-[#0F1118] text-[#E4E6EB]">
      {/* Hero */}
      <section className="py-20 px-4 text-center">
        <h1 className="text-5xl font-bold mb-4">Anonymous Groups</h1>
        <p className="text-xl text-[#8B8F9A] mb-8">Chat freely, rotate identities, stay private.</p>
        <a href="/dashboard" className="bg-[#6B6CF6] text-white px-6 py-3 rounded-lg hover:bg-opacity-90">Enter Admin</a>
      </section>

      {/* Features */}
      <section className="py-16 px-4">
        <h2 className="text-3xl font-bold text-center mb-12">Features</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          <div className="bg-[#13151C] p-6 rounded-lg">
            <Brain className="w-12 h-12 text-[#6B6CF6] mb-4" />
            <h3 className="text-xl mb-2">Rotating IDs</h3>
            <p className="text-[#8B8F9A]">Anonymous "Issue-XXXX" IDs change every X minutes.</p>
          </div>
          <div className="bg-[#13151C] p-6 rounded-lg">
            <Users className="w-12 h-12 text-[#6B6CF6] mb-4" />
            <h3 className="text-xl mb-2">Real-Time</h3>
            <p className="text-[#8B8F9A]">Live participant counts and messages.</p>
          </div>
          <div className="bg-[#13151C] p-6 rounded-lg">
            <Shield className="w-12 h-12 text-[#6B6CF6] mb-4" />
            <h3 className="text-xl mb-2">Privacy First</h3>
            <p className="text-[#8B8F9A]">No accounts, no tracking—just pure anon chat.</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-16 px-4 bg-[#13151C]">
        <h2 className="text-3xl font-bold text-center mb-12">How It Works</h2>
        <ol className="max-w-2xl mx-auto space-y-4 text-[#8B8F9A]">
          <li>1. Admin creates a group with rotation interval.</li>
          <li>2. Share invite link—participants join anonymously.</li>
          <li>3. Chat as rotating IDs; messages persist per ID.</li>
          <li>4. Monitor stats in dashboard.</li>
        </ol>
      </section>
    </div>
  );
}
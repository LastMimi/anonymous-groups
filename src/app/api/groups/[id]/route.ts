import { NextRequest, NextResponse } from 'next/server';
// Update the import path to the correct location of memoryStore
import { store } from '../../../lib/memoryStore';

export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const group = store.getGroup(params.id);
  if (!group) return NextResponse.json({ error: 'Group not found' }, { status: 404 });
  return NextResponse.json({
    ...group,
    participantCount: store.getParticipants(params.id).length,
  });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    store.deleteGroup(params.id);
    return NextResponse.json({ message: 'Group deleted' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error deleting group';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
import { NextRequest, NextResponse } from 'next/server';
import { store } from '../../lib/memoryStore'; // Corrected from '../../lib/memoryStore'

export async function GET() {
  try {
    const groups = store.getGroups();
    return NextResponse.json(groups);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error fetching groups';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const { name, rotationIntervalMinutes } = await req.json();
    if (!name || typeof rotationIntervalMinutes !== 'number') {
      return NextResponse.json({ error: 'Invalid input' }, { status: 400 });
    }
    const newGroup = store.createGroup(name, rotationIntervalMinutes || 15);
    return NextResponse.json(newGroup, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error creating group';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
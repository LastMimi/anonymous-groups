import sql from "@/app/api/utils/sql";
import { randomUUID } from "crypto";

// Generate a random issue ID
function generateIssueId() {
  return `Issue-${Math.floor(Math.random() * 9000) + 1000}`;
}

// Generate anonymous user ID
function generateAnonymousUserId() {
  return randomUUID();
}

// Calculate next rotation time
function calculateNextRotation(intervalMinutes) {
  const now = new Date();
  return new Date(now.getTime() + intervalMinutes * 60 * 1000);
}

export async function GET(request) {
  try {
    const rows = await sql`
      SELECT 
        g.*,
        COUNT(gp.id) as participant_count
      FROM groups g
      LEFT JOIN group_participants gp ON g.id = gp.group_id
      GROUP BY g.id
      ORDER BY g.created_at DESC
    `;

    return Response.json({ groups: rows });
  } catch (error) {
    console.error("Error fetching groups:", error);
    return Response.json({ error: "Failed to fetch groups" }, { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name, rotationIntervalMinutes } = await request.json();

    if (!name || !name.trim()) {
      return Response.json(
        { error: "Group name is required" },
        { status: 400 },
      );
    }

    const rotationInterval = rotationIntervalMinutes || 15;

    const [group] = await sql`
      INSERT INTO groups (name, rotation_interval_minutes)
      VALUES (${name.trim()}, ${rotationInterval})
      RETURNING *
    `;

    return Response.json({ group });
  } catch (error) {
    console.error("Error creating group:", error);
    return Response.json({ error: "Failed to create group" }, { status: 500 });
  }
}
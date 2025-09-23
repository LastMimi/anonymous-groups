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

// Rotate IDs that are due for rotation
async function rotateExpiredIds(groupId) {
  const now = new Date();

  try {
    const expiredParticipants = await sql`
      SELECT * FROM group_participants 
      WHERE group_id = ${groupId} AND next_rotation <= ${now.toISOString()}
    `;

    for (const participant of expiredParticipants) {
      const newIssueId = generateIssueId();
      const group =
        await sql`SELECT rotation_interval_minutes FROM groups WHERE id = ${groupId}`;
      const intervalMinutes = group[0]?.rotation_interval_minutes || 15;
      const nextRotation = calculateNextRotation(intervalMinutes);

      await sql`
        UPDATE group_participants 
        SET current_issue_id = ${newIssueId}, 
            next_rotation = ${nextRotation.toISOString()}
        WHERE id = ${participant.id}
      `;
    }
  } catch (error) {
    console.error("Error rotating expired IDs:", error);
  }
}

export async function POST(request, { params }) {
  try {
    const { id: groupId } = params;

    if (!groupId) {
      return Response.json({ error: "Group ID is required" }, { status: 400 });
    }
    // Add your main logic here for the POST request
    return Response.json({ success: true });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}
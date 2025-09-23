import sql from "@/app/api/utils/sql";

export async function GET(request, { params }) {
  try {
    const { id } = params;

    const [group] = await sql`
      SELECT 
        g.*,
        COUNT(gp.id) as participant_count
      FROM groups g
      LEFT JOIN group_participants gp ON g.id = gp.group_id
      WHERE g.id = ${id}
      GROUP BY g.id
    `;

    if (!group) {
      return Response.json({ error: "Group not found" }, { status: 404 });
    }

    return Response.json({ group });
  } catch (error) {
    console.error("Error fetching group:", error);
    return Response.json({ error: "Failed to fetch group" }, { status: 500 });
  }
}

export async function DELETE(request, { params }) {
  try {
    const { id } = params;

    if (!id) {
      return Response.json({ error: "Group ID is required" }, { status: 400 });
    }

    // Check if group exists
    const [existingGroup] = await sql`
      SELECT id FROM groups WHERE id = ${id}
    `;

    if (!existingGroup) {
      return Response.json({ error: "Group not found" }, { status: 404 });
    }

    // Delete the group (this will cascade delete participants and messages)
    await sql`
      DELETE FROM groups WHERE id = ${id}
    `;

    return Response.json({
      success: true,
      message: "Group deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting group:", error);
    return Response.json({ error: "Failed to delete group" }, { status: 500 });
  }
}
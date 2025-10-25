import { db } from "@/lib/db"

export async function POST(request: Request) {
  try {
    const { senderId, recipientId, giftId } = await request.json()

    // Validate inputs
    if (!senderId || !recipientId || !giftId) {
      return Response.json({ error: "Missing required fields" }, { status: 400 })
    }

    // Get sender and recipient
    const sender = await db.users.get(senderId)
    const recipient = await db.users.get(recipientId)

    if (!sender || !recipient) {
      return Response.json({ error: "User not found" }, { status: 404 })
    }

    // Get match between users
    const match = await db.matches.getByUsers(senderId, recipientId)
    if (!match) {
      return Response.json({ error: "No match found" }, { status: 404 })
    }

    // Create gift message
    const message = {
      id: `msg_${Date.now()}`,
      matchId: match.id,
      senderId,
      content: `Sent a ${giftId} gift!`,
      type: "gift" as const,
      giftType: giftId,
      createdAt: new Date().toISOString(),
    }

    await db.messages.create(message)

    return Response.json({ success: true, message })
  } catch (error) {
    console.error("[v0] Gift send error:", error)
    return Response.json({ error: "Failed to send gift" }, { status: 500 })
  }
}

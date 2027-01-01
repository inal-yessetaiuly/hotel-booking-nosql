// Q09 (workload operation 5). Cancel the booking from Q07
// and release its two nights while keeping the booking record.
const bookingId = ObjectId("696000000000000000000007")
const session = db.getMongo().startSession()
try {
  const result = session.withTransaction(async () => {
    const hotel = session.getDatabase(db.getName())
    const booking = await hotel.bookings.findOneAndUpdate(
      { _id: bookingId, status: "confirmed" },
      { $set: { status: "cancelled" } }
    )
    if (!booking) throw new Error("The Q07 booking is missing or already cancelled")

    const nights = []
    const dayMs = 24 * 60 * 60 * 1000
    for (let time = booking.checkIn.getTime(); time < booking.checkOut.getTime(); time += dayMs) {
      nights.push(new Date(time))
    }
    const release = await hotel.rooms.updateOne(
      { _id: booking.roomId },
      { $pull: { reservedNights: { $in: nights } } }
    )
    if (release.matchedCount !== 1) throw new Error("Booking refers to a missing room")
    return { bookingId, status: "cancelled", releasedNights: nights, modifiedRooms: release.modifiedCount }
  }, { writeConcern: { w: "majority" } })
  printjson(result)
} finally {
  session.endSession()
}

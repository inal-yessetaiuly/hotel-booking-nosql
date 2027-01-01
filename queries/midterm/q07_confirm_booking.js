// Q07 (workload operation 2). Can Dana reserve room 204 for 15–17 June?
const guest = db.guests.findOne(
  { email: "dana.sadykova@example.com" },
  { _id: 1 }
)
if (!guest) throw new Error("Sample guest not found")

const bookingId = ObjectId("696000000000000000000007")
const checkIn = ISODate("2027-06-15")
const checkOut = ISODate("2027-06-17")
const nights = [checkIn, ISODate("2027-06-16")]
const session = db.getMongo().startSession()
try {
  const result = session.withTransaction(async () => {
    const hotel = session.getDatabase(db.getName())
    const room = await hotel.rooms.findOneAndUpdate(
      {
        _id: ObjectId("695000000000000000000002"),
        status: "active",
        reservedNights: { $nin: nights }
      },
      { $addToSet: { reservedNights: { $each: nights } } }
    )
    if (!room) throw new Error("Room 204 is no longer available")

    return await hotel.bookings.insertOne({
      _id: bookingId,
      roomId: room._id,
      guestId: guest._id,
      checkIn,
      checkOut,
      status: "confirmed",
      roomSnapshot: { number: room.number, type: room.type, nightlyRate: room.nightlyRate }
    })
  }, { writeConcern: { w: "majority" } })
  printjson(result)
} finally {
  session.endSession()
}

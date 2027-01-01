// Q08 (workload operation 2). Confirm two separate one-night bookings
// for room 204 in one batch when both nights are free.
const guest = db.guests.findOne(
  { email: "dana.sadykova@example.com" },
  { _id: 1 }
)
if (!guest) throw new Error("Sample guest not found")

const stays = [
  { _id: ObjectId("696000000000000000000081"), checkIn: ISODate("2027-06-18"), checkOut: ISODate("2027-06-19") },
  { _id: ObjectId("696000000000000000000082"), checkIn: ISODate("2027-06-20"), checkOut: ISODate("2027-06-21") }
]
const nights = stays.map(stay => stay.checkIn)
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
    if (!room) throw new Error("At least one night is no longer free")

    const roomSnapshot = { number: room.number, type: room.type, nightlyRate: room.nightlyRate }
    return await hotel.bookings.insertMany(stays.map(stay => ({
      ...stay, roomId: room._id, guestId: guest._id, status: "confirmed", roomSnapshot
    })))
  }, { writeConcern: { w: "majority" } })
  printjson(result)
} finally {
  session.endSession()
}

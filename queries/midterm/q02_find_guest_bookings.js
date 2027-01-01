// Q02 (workload operation 3). Which recent bookings for this guest were
// for double rooms, and what are their dates, status and booked rate?

const guest = db.guests.findOne({ email: "dana.sadykova@example.com" }, { _id: 1 })
if (!guest) throw new Error("Sample guest not found")

const bookings = db.bookings.find(
  {
    $and: [
      { guestId: guest._id },
      { status: { $ne: "cancelled" } },
      { "roomSnapshot.type": "double" }
    ]
  },
  { _id: 0, checkIn: 1, checkOut: 1, status: 1, roomSnapshot: 1 }
).sort({ checkIn: -1, _id: -1 }).limit(5).toArray()

printjson(bookings)

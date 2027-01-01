// Q01 (workload operation 1). Which active rooms at the selected hotel fit
// two guests for 15–17 June 2027, at up to 30,000 KZT per night?

const hotelId = ObjectId("695000000000000000000001")
const requestedNights = [ISODate("2027-06-15"), ISODate("2027-06-16")]

const rooms = db.rooms.find(
  {
    hotelId,
    status: "active",
    capacity: { $gt: 1 },
    nightlyRate: { $lte: NumberDecimal("30000.00") },
    reservedNights: { $type: "array", $nin: requestedNights }
  },
  { _id: 1, number: 1, type: 1, capacity: 1, nightlyRate: 1 }
).sort({ nightlyRate: 1, number: 1 }).limit(10).toArray()

printjson(rooms)

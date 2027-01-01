// Q06 (workload operation 1). Which rooms fit two guests on 15–17 June
// and are neither under maintenance nor retired?
printjson(db.rooms.find(
  {
    $and: [
      { hotelId: ObjectId("695000000000000000000001") },
      { capacity: { $not: { $lt: 2 } } },
      { reservedNights: { $nin: [ISODate("2027-06-15"), ISODate("2027-06-16")] } }
    ],
    $nor: [
      { status: "maintenance" },
      { status: "retired" }
    ]
  },
  { _id: 0, number: 1, capacity: 1, status: 1, nightlyRate: 1 }
).sort({ nightlyRate: 1, number: 1 }).limit(10).toArray())

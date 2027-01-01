// Q05 (workload operation 6). Raise room 204's current rate from 26,000 to 27,000 KZT.
printjson(db.rooms.updateOne(
  { _id: ObjectId("695000000000000000000002"), nightlyRate: NumberDecimal("26000.00") },
  { $inc: { nightlyRate: NumberDecimal("1000.00") } }
))

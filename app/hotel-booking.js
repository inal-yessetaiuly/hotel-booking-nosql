const { MongoClient, ObjectId, Decimal128 } = require("mongodb")

async function main() {
  const { MONGODB_URI, MONGODB_DB } = process.env
  const action = process.argv[2]
  if (!MONGODB_URI || !MONGODB_DB || !["available", "raise-rate"].includes(action)) {
    throw new Error("Set MONGODB_URI and MONGODB_DB. Run with available or raise-rate <expectedRate>.")
  }

  const client = new MongoClient(MONGODB_URI)
  try {
    await client.connect()
    const rooms = client.db(MONGODB_DB).collection("rooms")
    if (action === "available") {
      const results = await rooms.find(
        {
          hotelId: new ObjectId("695000000000000000000001"),
          status: "active",
          capacity: { $gt: 1 },
          nightlyRate: { $lte: Decimal128.fromString("30000.00") },
          reservedNights: { $nin: [new Date("2027-06-15"), new Date("2027-06-16")] }
        },
        { projection: { number: 1, type: 1, capacity: 1, nightlyRate: 1 } }
      ).sort({ nightlyRate: 1, number: 1 }).limit(10).toArray()
      console.dir(results, { depth: null })
      return
    }
    const previous = process.argv[3]
    if (!/^[0-9]+(?:\.[0-9]{1,2})?$/.test(previous || "")) {
      throw new Error("Provide the current rate, for example raise-rate 27000.00")
    }
    const roomId = new ObjectId("695000000000000000000002")
    const result = await rooms.updateOne(
      { _id: roomId, nightlyRate: Decimal128.fromString(previous) },
      { $inc: { nightlyRate: Decimal128.fromString("1000.00") } }
    )
    if (result.matchedCount !== 1) {
      throw new Error("Room 204 is missing, or its rate changed before the update")
    }
    const room = await rooms.findOne({ _id: roomId }, { projection: { _id: 0, number: 1, nightlyRate: 1 } })
    console.log("Modified rooms:", result.modifiedCount)
    console.log("Room", room.number, "nightly rate:", room.nightlyRate.toString(), "KZT")
  } finally {
    await client.close()
  }
}
main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})

// Run from the repository root after importing hotels with mongoimport.
const fs = require("fs")
const collections = ["rooms", "guests", "bookings", "reviews"]

if (db.hotels.countDocuments({}) !== 20) {
  throw new Error("Import data/generated/hotels.json with mongoimport first")
}
for (const name of collections) {
  if (db.getCollection(name).countDocuments({}) !== 0) {
    throw new Error(name + " already contains documents. Use a new empty project database.")
  }
}
const session = db.getMongo().startSession()
try {
  const counts = session.withTransaction(async () => {
    const target = session.getDatabase(db.getName())
    const result = {}
    for (const name of collections) {
      const records = EJSON.parse(fs.readFileSync("data/generated/" + name + ".json", "utf8"))
      const answer = await target.getCollection(name).insertMany(records)
      result[name] = Object.keys(answer.insertedIds).length
    }
    return result
  }, { writeConcern: { w: "majority" } })
  printjson(counts)
} finally {
  session.endSession()
}

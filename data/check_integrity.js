// Count broken ObjectId references and verify the review preview.
const links = [
  ["rooms", "hotelId", "hotels"],
  ["bookings", "roomId", "rooms"],
  ["bookings", "guestId", "guests"],
  ["reviews", "bookingId", "bookings"],
  ["reviews", "hotelId", "hotels"]
]
let failures = 0
for (const [source, field, target] of links) {
  const orphans = db.getCollection(source).aggregate([
    { $lookup: { from: target, localField: field, foreignField: "_id", as: "parent" } },
    { $match: { "parent.0": { $exists: false } } },
    { $count: "count" }
  ]).toArray()
  const count = orphans.length ? orphans[0].count : 0
  failures += count
  print(source + "." + field + " → " + target + ": " + count + " orphans")
}
const inconsistentReview = db.reviews.aggregate([
  { $lookup: { from: "bookings", localField: "bookingId", foreignField: "_id", as: "booking" } },
  { $unwind: "$booking" },
  { $lookup: { from: "rooms", localField: "booking.roomId", foreignField: "_id", as: "room" } },
  { $unwind: "$room" },
  { $match: { $expr: { $or: [
    { $ne: ["$room.hotelId", "$hotelId"] },
    { $ne: ["$booking.status", "completed"] },
    { $lt: ["$createdAt", "$booking.checkOut"] }
  ] } } },
  { $limit: 1 }
]).toArray()
if (inconsistentReview.length) throw new Error("A review disagrees with its booking")
for (const hotel of db.hotels.find({}, { recentReviews: 1 }).toArray()) {
  const canonical = db.reviews.find({ hotelId: hotel._id }).sort({ createdAt: -1, _id: -1 })
    .limit(5).toArray().map(row => ({
      reviewId: row._id, rating: row.rating, comment: row.comment, createdAt: row.createdAt
    }))
  if (EJSON.stringify(canonical) !== EJSON.stringify(hotel.recentReviews)) {
    throw new Error("Recent review preview is stale for hotel " + hotel._id)
  }
}
if (failures) throw new Error("There are " + failures + " orphaned references")
print("Preview: all hotel summaries match their five newest canonical reviews.")

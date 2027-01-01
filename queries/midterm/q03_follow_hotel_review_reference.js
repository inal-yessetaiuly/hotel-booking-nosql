// Q03 (workload operation 7). Which five newest reviews from the full
// review history belong to the selected hotel?

const hotel = db.hotels.findOne(
  { _id: ObjectId("695000000000000000000001") },
  { _id: 1, name: 1 }
)

if (hotel === null) {
  throw new Error("The selected hotel does not exist")
}

const reviews = db.reviews.find(
  { hotelId: hotel._id },
  { _id: 0, rating: 1, comment: 1, createdAt: 1 }
).sort({ createdAt: -1, _id: -1 }).limit(5).toArray()

printjson({ hotel: hotel.name, reviews })

// Q10 (workload operation 8). Withdraw one sample review submitted by mistake
// and refresh the hotel's five-review preview from the remaining reviews.
const reviewId = ObjectId("695000000000000000000005")
const session = db.getMongo().startSession()
try {
  const result = session.withTransaction(async () => {
    const hotel = session.getDatabase(db.getName())
    const review = await hotel.reviews.findOne({ _id: reviewId })
    if (!review) throw new Error("Sample review has already been withdrawn")

    const deletion = await hotel.reviews.deleteOne({ _id: reviewId })
    const remaining = await hotel.reviews.find({ hotelId: review.hotelId })
      .sort({ createdAt: -1, _id: -1 }).limit(5).toArray()
    const preview = remaining.map(entry => ({
      reviewId: entry._id, rating: entry.rating, comment: entry.comment, createdAt: entry.createdAt
    }))
    const update = await hotel.hotels.updateOne(
      { _id: review.hotelId },
      { $set: { recentReviews: preview } }
    )
    if (update.matchedCount !== 1) throw new Error("Review refers to a missing hotel")
    return { deletedCount: deletion.deletedCount, previewCount: preview.length }
  }, { writeConcern: { w: "majority" } })
  printjson(result)
} finally {
  session.endSession()
}

// Q04 (workload operation 4). Which hotels in Astana or Almaty offer
// Wi-Fi or parking? Show up to ten hotels in city and name order.

const hotels = db.hotels.find(
  {
    city: { $in: ["Astana", "Almaty"] },
    $or: [
      { amenities: "Wi-Fi" },
      { amenities: "Parking" }
    ]
  },
  { _id: 0, name: 1, city: 1, amenities: 1 }
).sort({ city: 1, name: 1, _id: 1 }).limit(10).toArray()

printjson(hotels)

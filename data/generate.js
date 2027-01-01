// Generate the fixed Midterm dataset from the five Assignment 3 samples.
const fs = require('node:fs')
const path = require('node:path')

const collections = ['hotels', 'rooms', 'guests', 'bookings', 'reviews']
const records = Object.fromEntries(collections.map(name => [
  name, [JSON.parse(fs.readFileSync(path.join(__dirname, 'samples', name + '.json'), 'utf8'))]
]))
const sampleRoom = records.rooms[0]
const sampleBooking = records.bookings[0]
const oid = number => ({ $oid: '69500000' + number.toString(16).padStart(16, '0') })
const int = number => ({ $numberInt: String(number) })
const rate = number => ({ $numberDecimal: number.toFixed(2) })
const startDay = text => Date.parse(text + 'T00:00:00Z')
const dayMs = 24 * 60 * 60 * 1000
const date = instant => ({ $date: new Date(instant).toISOString() })
let state = 2508
function random() {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0
  return state / 2 ** 32
}
const choose = items => items[Math.floor(random() * items.length)]

const cities = ['Astana', 'Almaty', 'Shymkent', 'Karaganda', 'Aktau']
const prefixes = ['Aral', 'Saryarka', 'Alatau', 'Dala', 'Yertis']
const suffixes = ['Garden', 'Park', 'Horizon', 'Terrace']
const streets = ['Dostyk Street', 'Abay Avenue', 'Saryarka Avenue', 'Baitursynuly Street']
for (let i = 1; i < 20; i++) {
  records.hotels.push({
    _id: oid(1000 + i),
    name: prefixes[i % 5] + ' ' + suffixes[Math.floor(i / 5)] + ' Hotel',
    city: cities[i % cities.length],
    address: (10 + i * 2) + ' ' + choose(streets),
    amenities: i % 6 === 0 ? ['Parking'] : i % 4 === 0 ? ['Wi-Fi', 'Breakfast'] : ['Wi-Fi', 'Parking'],
    recentReviews: []
  })
}

for (let h = 0; h < records.hotels.length; h++) {
  const hotel = records.hotels[h]
  for (let r = h === 0 ? 1 : 0; r < 30; r++) {
    const type = r % 11 === 0 ? 'suite' : r % 3 === 0 ? 'single' : 'double'
    records.rooms.push({
      _id: oid(2000 + h * 30 + r),
      hotelId: hotel._id,
      number: String(101 + r),
      type,
      capacity: int(type === 'suite' ? 4 : type === 'double' ? 2 : 1),
      nightlyRate: rate((h === 0 ? 28500 : 18000) + Math.floor(random() * 38) * 500 + (type === 'suite' ? 9000 : 0)),
      status: r === 29 && h % 3 === 0 ? 'maintenance' : 'active',
      reservedNights: []
    })
  }
}

const firstNames = ['Aruzhan', 'Dana', 'Alina', 'Ayan', 'Dias', 'Mira', 'Saniya', 'Daniyar']
const lastNames = ['Adilova', 'Omarov', 'Sadykova', 'Akhmetov', 'Temirova', 'Nurpeisov']
for (let i = 1; i < 2000; i++) {
  records.guests.push({
    _id: oid(3000 + i),
    name: choose(firstNames) + ' ' + choose(lastNames),
    email: 'guest' + (i + 1) + '@example.test',
    registeredAt: date(startDay('2026-11-01') + Math.floor(random() * 60) * dayMs)
  })
}

const occupied = new Map(records.rooms.map(room => [room._id.$oid, new Set()]))
occupied.get(sampleRoom._id.$oid).add(Date.parse(sampleBooking.checkIn.$date))
const historicalStart = startDay('2027-01-05')
const confirmedStart = startDay('2027-06-22')
const roomById = new Map(records.rooms.map(room => [room._id.$oid, room]))
for (let i = 1; i < 3000; i++) {
  const status = i % 25 === 0 ? 'confirmed' : random() < 0.10 ? 'cancelled' : 'completed'
  const firstNight = (status === 'confirmed' ? confirmedStart : historicalStart)
    + Math.floor(random() * (status === 'confirmed' ? 72 : 145)) * dayMs
  const nights = Array.from({length: 1 + Math.floor(random() * 4)}, (_, offset) => firstNight + offset * dayMs)
  let room
  for (let attempt = 0; attempt < 100; attempt++) {
    const index = Math.floor(random() ** 1.65 * records.rooms.length)
    const candidate = records.rooms[index]
    if (candidate.status !== 'active' || (status === 'confirmed' && candidate === sampleRoom)) continue
    if (status !== 'cancelled' && nights.some(night => occupied.get(candidate._id.$oid).has(night))) continue
    room = candidate
    break
  }
  if (!room) throw new Error('Could not assign booking ' + i)
  if (status !== 'cancelled') {
    for (const night of nights) occupied.get(room._id.$oid).add(night)
  }
  if (status === 'confirmed') room.reservedNights.push(...nights.map(date))
  const guest = records.guests[Math.floor(random() ** 1.35 * records.guests.length)]
  records.bookings.push({
    _id: oid(6000 + i),
    roomId: room._id,
    guestId: guest._id,
    checkIn: date(firstNight),
    checkOut: date(nights.at(-1) + dayMs),
    status,
    roomSnapshot: { number: room.number, type: room.type, nightlyRate: room.nightlyRate }
  })
}
for (const room of records.rooms) {
  room.reservedNights.sort((a, b) => a.$date.localeCompare(b.$date))
}

const comments = [
  'Quiet room and easy check-in.',
  'Good location for a short business trip.',
  'The room was clean and the staff were helpful.',
  'Breakfast was fine, but the room felt small.',
  'Comfortable bed and good parking access.',
  'The street was a little noisy at night.'
]
const eligible = records.bookings.slice(1).filter(booking => booking.status === 'completed')
for (let i = eligible.length - 1; i > 0; i--) {
  const j = Math.floor(random() * (i + 1))
  ;[eligible[i], eligible[j]] = [eligible[j], eligible[i]]
}
eligible.slice(0, 599).forEach((booking, i) => {
  records.reviews.push({
    _id: oid(10000 + i),
    bookingId: booking._id,
    hotelId: roomById.get(booking.roomId.$oid).hotelId,
    rating: int(choose([2, 3, 4, 4, 5, 5, 5])),
    comment: choose(comments),
    createdAt: date(Date.parse(booking.checkOut.$date) + (1 + Math.floor(random() * 5)) * dayMs)
  })
})
for (const hotel of records.hotels) {
  hotel.recentReviews = records.reviews
    .filter(review => review.hotelId.$oid === hotel._id.$oid)
    .sort((a, b) => b.createdAt.$date.localeCompare(a.createdAt.$date)
      || b._id.$oid.localeCompare(a._id.$oid))
    .slice(0, 5)
    .map(review => ({
      reviewId: review._id,
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt
    }))
}
const output = path.join(__dirname, 'generated')
fs.mkdirSync(output, { recursive: true })
for (const name of collections) {
  fs.writeFileSync(path.join(output, name + '.json'), JSON.stringify(records[name], null, 2) + '\n')
  console.log(name + ': ' + records[name].length)
}

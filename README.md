# Hotel Booking Platform — MongoDB Midterm

Advanced Databases (NoSQL), topic 8, SE-2508. The project implements the five-collection model from Assignment 3 and keeps the original diagrams and sample records in `docs/a3/` and `data/samples/`.

## Midterm deliverables

- [Team report (PDF)](docs/midterm/Midterm_Yessetaiuly_Amangeldina_Bekpatsha_SE-2508.pdf)
- [Presentation (PDF)](docs/midterm/Midterm_Hotel_Booking_Slides.pdf)
- [Use case diagram](docs/midterm/uml-use-case.png), [sequence diagram](docs/midterm/uml-sequence.png), and [final CRD](docs/midterm/final-crd.png)
- [MongoDB shell and driver results](docs/midterm/results)

## Rebuild the database

Use an empty database on a local replica set or a MongoDB deployment that supports transactions. The provided example data and demonstration commands use calendar dates in June 2027. The tested local versions were MongoDB Community 9.0.9, mongosh 2.14.3, MongoDB Database Tools 100.16.1 and Node.js 26.14.0. The application uses the MongoDB Node.js driver declared in `package.json`.

On the Mac used for this project, `hotelRS` already runs on port `27018`. For a new local environment, create a separate data folder, start `mongod` with `--replSet hotelRS --port 27018 --bind_ip localhost`, and initialize its only member as `localhost:27018` from `mongosh`. Wait for `db.hello().isWritablePrimary` to return `true`.

Copy `.env.example` to `.env`. Set `MONGODB_DB` to a fresh database name and set `MONGODB_URI` to the replica-set URI **including that same database name**. Keep `.env` private. Run the following from the repository root in a Bash or Zsh terminal.

```bash
set -a
source .env
set +a
node data/generate.js
mongosh "$MONGODB_URI" --norc --file schema/create_collections.js
mongoimport --uri="$MONGODB_URI" --collection=hotels --file=data/generated/hotels.json --jsonArray
mongosh "$MONGODB_URI" --norc --file data/load_insert_many.js
mongosh "$MONGODB_URI" --norc --file data/check_integrity.js
mongosh "$MONGODB_URI" --norc --file schema/reject_invalid_guest.js
```

The generator uses a fixed seed and produces 20 hotels, 600 rooms, 2,000 guests, 3,000 bookings and 600 reviews. It keeps each confirmed or completed stay free of conflicts, leaves historical stays out of the live room calendar, and copies the five latest reviews per hotel. All people in the generated data are synthetic. `mongoimport` loads the hotels. `load_insert_many.js` loads the remaining four collections. The integrity script checks five reference paths with `$lookup` and verifies the review previews against the canonical reviews.

## Run the ten queries

Run the files in number order. Q05 and Q07–Q10 change the demonstration database, and Q09 cancels the booking made by Q07. To repeat the full demonstration from its starting state, rebuild into another empty database.

```bash
for query in queries/midterm/q*.js; do
  mongosh "$MONGODB_URI" --norc --file "$query" || break
done
mongosh "$MONGODB_URI" --norc --file data/check_integrity.js
```

| File | Workload operation | Result or purpose |
|---|---|---|
| Q01 | 1. Check room availability | Compares capacity and BSON decimal rate, excludes booked nights, sorts and limits the results. |
| Q02 | 3. View booking details | Finds a guest, then reads bookings using the embedded `roomSnapshot.type`. |
| Q03 | 7. Read recent reviews | Follows `hotels._id` to `reviews.hotelId`. |
| Q04 | 4. Search hotels | Combines a city list with alternative amenities. |
| Q05 | 6. Update a room rate | Increments from 26,000 KZT to 27,000 KZT only if the previous price still matches. |
| Q06 | 1. Check room availability | Uses `$and`, `$not` and `$nor` to combine availability and exclusions. |
| Q07 | 2. Confirm a booking | Claims two nights and writes one booking with `insertOne` in the same transaction. |
| Q08 | 2. Confirm bookings | Claims two separate nights and inserts two bookings with `insertMany` in one transaction. |
| Q09 | 5. Cancel a booking | Sets Q07's status to `cancelled` and releases exactly its nights. |
| Q10 | 8. Submit or correct a review | Withdraws one sample review and rebuilds the hotel preview in one transaction. |

The MongoDB shell results in `docs/midterm/results/` are the outputs from the verified rebuild. For Q07 and Q08, the requested dates are in the availability filter. A concurrent booking therefore cannot reserve the same room for the same nights. If an insert fails, the transaction also rolls back the room calendar update. Q10 applies the same all-or-nothing rule to the canonical review and the copied preview.

## Run the driver

After the ten queries, install the application dependency and run one read and one write:

```bash
npm install
node app/hotel-booking.js available
node app/hotel-booking.js raise-rate 27000.00
```

The second command raises room 204 to 28,000 KZT after Q05. To demonstrate the write on a newly seeded database before Q05, supply `26000.00` as the expected rate. The expected value is part of the update filter, so repeating a command with the old value leaves the rate unchanged.

## Model summary

- `rooms.hotelId` references a hotel. Its bounded `reservedNights` array is the live booking calendar.
- `bookings.roomId` and `bookings.guestId` reference existing documents. The embedded `roomSnapshot` keeps the original booked rate.
- `reviews.bookingId` is unique and references a completed booking. A review's `hotelId` must agree with the booked room's hotel.
- The hotel stores up to five recent review summaries. Full reviews remain in their own collection.

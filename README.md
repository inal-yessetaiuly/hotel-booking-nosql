# Assignment 3 — Hotel Booking Platform

Topic 8, SE-2508. The repository files accompany the Assignment 3 report.

| Path | Contents |
|---|---|
| `docs/a3/erd.png` | Conceptual entities, cardinalities and relationship sizes. |
| `docs/a3/crd.png` | Collections, ObjectId references and embedded data. |
| `docs/a3/*.drawio` | Editable versions of both diagrams. Open in diagrams.net. |
| `data/samples/*.json` | One synthetic MongoDB Extended JSON document per collection. |

The shared ObjectIds connect the hotel, room, guest, completed booking and review. The June 2027 sample shows one completed stay. The room calendar is empty because it contains future occupied nights only.

## Design decisions for the defense

- Room availability reads the dates stored in each room. Confirming a booking rechecks the same dates and writes the room calendar and booking in a transaction.
- Each booking keeps its own room and guest references. The room snapshot preserves the room number, type and booked rate even when the live room changes.
- Each review links to a completed booking and to the hotel. The hotel copies only its five latest reviews. The full history stays in the reviews collection.
- If a room's booking calendar needed a much longer horizon or writes to popular rooms became a bottleneck, discuss a separate per-room/per-night collection with a unique combined key.

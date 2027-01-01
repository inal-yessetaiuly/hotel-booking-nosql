// Define the five validated collections for the hotel booking model.
const collections = EJSON.deserialize({
  "bookings": {
    "validator": {
      "$jsonSchema": {
        "bsonType": "object",
        "required": [
          "roomId",
          "guestId",
          "checkIn",
          "checkOut",
          "status",
          "roomSnapshot"
        ],
        "properties": {
          "_id": {
            "bsonType": "objectId"
          },
          "roomId": {
            "bsonType": "objectId"
          },
          "guestId": {
            "bsonType": "objectId"
          },
          "checkIn": {
            "bsonType": "date"
          },
          "checkOut": {
            "bsonType": "date"
          },
          "status": {
            "enum": [
              "confirmed",
              "completed",
              "cancelled"
            ]
          },
          "roomSnapshot": {
            "bsonType": "object",
            "required": [
              "number",
              "type",
              "nightlyRate"
            ],
            "properties": {
              "number": {
                "bsonType": "string",
                "minLength": {
                  "$numberInt": "1"
                },
                "maxLength": {
                  "$numberInt": "12"
                }
              },
              "type": {
                "enum": [
                  "single",
                  "double",
                  "suite"
                ]
              },
              "nightlyRate": {
                "bsonType": "decimal",
                "minimum": {
                  "$numberDecimal": "0.01"
                }
              }
            }
          }
        }
      },
      "$expr": {
        "$lt": [
          "$checkIn",
          "$checkOut"
        ]
      }
    },
    "validationLevel": "strict",
    "validationAction": "error"
  },
  "guests": {
    "validator": {
      "$jsonSchema": {
        "bsonType": "object",
        "required": [
          "name",
          "email",
          "registeredAt"
        ],
        "properties": {
          "_id": {
            "bsonType": "objectId"
          },
          "name": {
            "bsonType": "string",
            "minLength": {
              "$numberInt": "1"
            },
            "maxLength": {
              "$numberInt": "120"
            }
          },
          "email": {
            "bsonType": "string",
            "maxLength": {
              "$numberInt": "254"
            },
            "pattern": "^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$"
          },
          "registeredAt": {
            "bsonType": "date"
          }
        }
      }
    },
    "validationLevel": "strict",
    "validationAction": "error"
  },
  "hotels": {
    "validator": {
      "$jsonSchema": {
        "bsonType": "object",
        "required": [
          "name",
          "city",
          "address",
          "amenities",
          "recentReviews"
        ],
        "properties": {
          "_id": {
            "bsonType": "objectId"
          },
          "name": {
            "bsonType": "string",
            "minLength": {
              "$numberInt": "1"
            },
            "maxLength": {
              "$numberInt": "120"
            }
          },
          "city": {
            "bsonType": "string",
            "minLength": {
              "$numberInt": "1"
            },
            "maxLength": {
              "$numberInt": "80"
            }
          },
          "address": {
            "bsonType": "string",
            "minLength": {
              "$numberInt": "1"
            },
            "maxLength": {
              "$numberInt": "180"
            }
          },
          "amenities": {
            "bsonType": "array",
            "maxItems": {
              "$numberInt": "12"
            },
            "uniqueItems": true,
            "items": {
              "bsonType": "string",
              "maxLength": {
                "$numberInt": "50"
              }
            }
          },
          "recentReviews": {
            "bsonType": "array",
            "maxItems": {
              "$numberInt": "5"
            },
            "items": {
              "bsonType": "object",
              "required": [
                "reviewId",
                "rating",
                "comment",
                "createdAt"
              ],
              "properties": {
                "reviewId": {
                  "bsonType": "objectId"
                },
                "rating": {
                  "bsonType": "int",
                  "minimum": {
                    "$numberInt": "1"
                  },
                  "maximum": {
                    "$numberInt": "5"
                  }
                },
                "comment": {
                  "bsonType": "string",
                  "minLength": {
                    "$numberInt": "1"
                  },
                  "maxLength": {
                    "$numberInt": "500"
                  }
                },
                "createdAt": {
                  "bsonType": "date"
                }
              }
            }
          }
        }
      }
    },
    "validationLevel": "strict",
    "validationAction": "error"
  },
  "reviews": {
    "validator": {
      "$jsonSchema": {
        "bsonType": "object",
        "required": [
          "bookingId",
          "hotelId",
          "rating",
          "comment",
          "createdAt"
        ],
        "properties": {
          "_id": {
            "bsonType": "objectId"
          },
          "bookingId": {
            "bsonType": "objectId"
          },
          "hotelId": {
            "bsonType": "objectId"
          },
          "rating": {
            "bsonType": "int",
            "minimum": {
              "$numberInt": "1"
            },
            "maximum": {
              "$numberInt": "5"
            }
          },
          "comment": {
            "bsonType": "string",
            "minLength": {
              "$numberInt": "1"
            },
            "maxLength": {
              "$numberInt": "500"
            }
          },
          "createdAt": {
            "bsonType": "date"
          }
        }
      }
    },
    "validationLevel": "strict",
    "validationAction": "error"
  },
  "rooms": {
    "validator": {
      "$jsonSchema": {
        "bsonType": "object",
        "required": [
          "hotelId",
          "number",
          "type",
          "capacity",
          "nightlyRate",
          "status",
          "reservedNights"
        ],
        "properties": {
          "_id": {
            "bsonType": "objectId"
          },
          "hotelId": {
            "bsonType": "objectId"
          },
          "number": {
            "bsonType": "string",
            "minLength": {
              "$numberInt": "1"
            },
            "maxLength": {
              "$numberInt": "12"
            }
          },
          "type": {
            "enum": [
              "single",
              "double",
              "suite"
            ]
          },
          "capacity": {
            "bsonType": "int",
            "minimum": {
              "$numberInt": "1"
            },
            "maximum": {
              "$numberInt": "6"
            }
          },
          "nightlyRate": {
            "bsonType": "decimal",
            "minimum": {
              "$numberDecimal": "0.01"
            }
          },
          "status": {
            "enum": [
              "active",
              "maintenance",
              "retired"
            ]
          },
          "reservedNights": {
            "bsonType": "array",
            "maxItems": {
              "$numberInt": "365"
            },
            "uniqueItems": true,
            "items": {
              "bsonType": "date"
            }
          }
        }
      }
    },
    "validationLevel": "strict",
    "validationAction": "error"
  }
})

const existing = new Set(db.getCollectionNames())
for (const [name, definition] of Object.entries(collections)) {
  if (existing.has(name)) continue
  db.createCollection(name, definition)
  print('Created ' + name)
}

// Enforce the rule that one booking can have at most one review.
printjson(db.reviews.createIndex({ bookingId: 1 }, { unique: true }))

// Show that a quoted date violates the guest validator.
try {
  db.guests.insertOne({
    name: "Validation Example",
    email: "validation@example.test",
    registeredAt: "2027-05-20"
  })
  throw new Error("Expected the schema validator to reject the string date")
} catch (error) {
  if (error.code !== 121) throw error
  print("Validation rejected the insert: " + error.message + " (code " + error.code + ")")
  if (error.errInfo) printjson(error.errInfo)
}

// Load environment variables from .env
require('dotenv').config();

const mongoose = require('mongoose');

// ---------------------------
// Connect to MongoDB Atlas
// ---------------------------
mongoose
  .connect(process.env.MONGO_URI) // no need for useNewUrlParser/useUnifiedTopology in Mongoose v7
  .then(() => console.log("✅ MongoDB connected successfully"))
  .catch(err => console.error("❌ MongoDB connection error:", err));

// ---------------------------
// Define Person Schema
// ---------------------------
const personSchema = new mongoose.Schema({
  name: { type: String, required: true },
  age: Number,
  favoriteFoods: [String], // array of strings
});

// ---------------------------
// Create Person model
// ---------------------------
const Person = mongoose.model('Person', personSchema);

// ---------------------------
// Async function to perform all operations
// ---------------------------
const run = async () => {
  try {
    // Create and save a single person
    const person1 = new Person({
      name: "John",
      age: 25,
      favoriteFoods: ["pizza", "pasta"]
    });
    await person1.save();
    console.log("Single person saved:", person1);

    // Create many records
    const peopleArray = [
      { name: "Mary", age: 30, favoriteFoods: ["burger", "salad"] },
      { name: "Alice", age: 28, favoriteFoods: ["burritos"] },
      { name: "Bob", age: 22, favoriteFoods: ["burritos", "tacos"] }
    ];
    const manyPeople = await Person.create(peopleArray);
    console.log("Many people created:", manyPeople);

    // Find all people named "John"
    const johns = await Person.find({ name: "John" });
    console.log("People named John:", johns);

    // Find one person who likes burritos
    const burritoLover = await Person.findOne({ favoriteFoods: "burritos" });
    console.log("Person who likes burritos:", burritoLover);

    // Find a person by ID
    const foundById = await Person.findById(person1._id);
    console.log("Found by ID:", foundById);

    // Classic Update (Find, Edit, Save)
    foundById.favoriteFoods.push("hamburger");
    await foundById.save();
    console.log("Updated favoriteFoods:", foundById);

    // findOneAndUpdate: set age to 20 for Alice
    const updatedPerson = await Person.findOneAndUpdate(
      { name: "Alice" },
      { age: 20 },
      { new: true } // return the updated document
    );
    console.log("Alice after update:", updatedPerson);

    // Delete one person by ID (Mongoose v7 uses findByIdAndDelete)
    await Person.findByIdAndDelete(person1._id);
    console.log("Deleted person with ID:", person1._id);

    // Delete many people named Mary
    const deleteResult = await Person.deleteMany({ name: "Mary" });
    console.log("Deleted Mary count:", deleteResult.deletedCount);

    // Chain Search Query Helpers
    const burritoFans = await Person.find({ favoriteFoods: "burritos" })
      .sort({ name: 1 })     // sort by name ascending
      .limit(2)              // limit to 2 results
      .select("-age")        // hide the age field
      .exec();               // execute the query
    console.log("Burrito fans (chained query):", burritoFans);

  } catch (err) {
    console.error("Error:", err);
  } finally {
    // Close the connection after all operations
    mongoose.connection.close();
  }
};

// Run the async function
run();

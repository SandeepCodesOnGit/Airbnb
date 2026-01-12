const mongoose = require("mongoose");
const MONGO_URI = "mongodb://127.0.0.1:27017/wanderlust";
const initData = require("./data.js");
const Listing = require("../models/Listing.js");

main().then((res) => {
    console.log("Connected to DB...");
}).catch((err) => {
    console.log(err);
});

async function main() {
    await mongoose.connect(MONGO_URI);
}

const initDB = async () => {
  await Listing.deleteMany({});
  initData.data = initData.data.map((obj) => ({...obj, owner: "6962bff53126a47897ca57d4"}));
  await Listing.insertMany(initData.data);
  console.log("Data initialized...");
}

initDB();
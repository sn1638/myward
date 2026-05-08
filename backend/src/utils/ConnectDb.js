import mongoose from "mongoose";

export async function connectMongo() {
  const uri = process.env.MONGODB_URI ;
  mongoose.set("strictQuery", true);
  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 5000,
    dbName: "myward",
  });
  console.log("mongodb connected");
}

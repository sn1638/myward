import mongoose from "mongoose";

const { Schema } = mongoose;

const AddressSchema = new Schema({
  wardNumber: { type: String, trim: true },
  village: { type: String, trim: true },
  city: { type: String, trim: true },
  pincode: {
    type: String,
    trim: true,
    match: [/^\d{6}$/, "Pincode must be 6 digits"],
  },
  state: { type: String, trim: true },
  country: { type: String, trim: true, default: "India" },
});

const Address = mongoose.model("Address", AddressSchema);
export default Address;

import Address from "../models/Adress.js";

/**
 * Returns array of address ObjectIds that match ward/village/city/state/pincode/country
 * of the provided addressId. If addressId invalid, returns empty array.
 * @param {import('mongoose').Types.ObjectId|string|null} addressId
 * @returns {Promise<Array<import('mongoose').Types.ObjectId>>}
 */
export async function getMatchingAddressIds(addressId) {
  if (!addressId) return [];
  const addrDoc = await Address.findById(addressId).lean();
  if (!addrDoc) return [];
  const matchAddrs = await Address.find({
    wardNumber: addrDoc.wardNumber || "",
    village: addrDoc.village || "",
    city: addrDoc.city || "",
    state: addrDoc.state || "",
    pincode: addrDoc.pincode || "",
    country: addrDoc.country || "India",
  })
    .select("_id")
    .lean();
  return matchAddrs.map((a) => a._id);
}

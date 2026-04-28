const Membership = require("./membership.model");
const Member = require("../member/member.model");

const PLAN_DURATIONS = { monthly: 30, yearly: 365 };
const PLAN_PRICES = { monthly: 2500, yearly: 25000 };

const createMembership = async (data) => {
  const durationDays = PLAN_DURATIONS[data.planType];
  const startDate = new Date();
  const endDate = new Date();
  endDate.setDate(endDate.getDate() + durationDays);

  const membership = new Membership({
    ...data,
    price: PLAN_PRICES[data.planType],
    startDate,
    endDate,
    status: "active",
    paymentStatus: "paid",
  });

  await Member.findByIdAndUpdate(data.member, { membershipStatus: "active" });

  return membership.save();
};

const getAllMemberships = async () =>
  Membership.find().populate("member", "name email phone");

const getMembershipById = async (id) =>
  Membership.findById(id).populate("member", "name email phone");

const getMembershipByMember = async (memberId) =>
  Membership.find({ member: memberId }).sort({ createdAt: -1 });

const updateMembership = async (id, data) =>
  Membership.findByIdAndUpdate(id, data, { new: true });

const deleteMembership = async (id) => {
  const ms = await Membership.findByIdAndDelete(id);
  if (ms) {
    await Member.findByIdAndUpdate(ms.member, { membershipStatus: "inactive" });
  }
  return ms;
};

const expireMemberships = async () => {
  const now = new Date();
  const expired = await Membership.updateMany(
    { status: "active", endDate: { $lt: now } },
    { status: "expired" },
  );
  const expiredDocs = await Membership.find({ status: "expired" });
  for (const ms of expiredDocs) {
    await Member.findByIdAndUpdate(ms.member, { membershipStatus: "expired" });
  }
  return expired;
};

module.exports = {
  createMembership,
  getAllMemberships,
  getMembershipById,
  getMembershipByMember,
  updateMembership,
  deleteMembership,
  expireMemberships,
};
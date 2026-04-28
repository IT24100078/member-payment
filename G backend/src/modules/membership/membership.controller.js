const membershipService = require("./membership.service");

const createMembership = async (req, res) => {
  try {
    const ms = await membershipService.createMembership(req.body);
    res.status(201).json(ms);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getAllMemberships = async (req, res) => {
  try {
    res.json(await membershipService.getAllMemberships());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMembershipById = async (req, res) => {
  try {
    const ms = await membershipService.getMembershipById(req.params.id);
    if (!ms) return res.status(404).json({ error: "Membership not found" });
    res.json(ms);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMembershipByMember = async (req, res) => {
  try {
    res.json(
      await membershipService.getMembershipByMember(req.params.memberId),
    );
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateMembership = async (req, res) => {
  try {
    const ms = await membershipService.updateMembership(
      req.params.id,
      req.body,
    );
    res.json(ms);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteMembership = async (req, res) => {
  try {
    await membershipService.deleteMembership(req.params.id);
    res.json({ message: "Membership cancelled" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const expireMemberships = async (req, res) => {
  try {
    const result = await membershipService.expireMemberships();
    res.json({ message: "Expiry check complete", result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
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
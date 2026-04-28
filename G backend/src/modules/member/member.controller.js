const memberService = require("./member.service");

const createMember = async (req, res) => {
  try {
    const member = await memberService.createMember(req.body);
    res.status(201).json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const getAllMembers = async (req, res) => {
  try {
    const members = await memberService.getAllMembers();
    res.json(members);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMemberById = async (req, res) => {
  try {
    const member = await memberService.getMemberById(req.params.id);
    if (!member) return res.status(404).json({ error: "Member not found" });
    res.json(member);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateMember = async (req, res) => {
  try {
    const member = await memberService.updateMember(req.params.id, req.body);
    res.json(member);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

const deleteMember = async (req, res) => {
  try {
    await memberService.deleteMember(req.params.id);
    res.json({ message: "Member deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const loginMember = async (req, res) => {
  try {
    const { email, password } = req.body;
    const member = await memberService.verifyMember(email, password);
    res.json({
      message: "Login successful",
      member: { id: member._id, name: member.name, email: member.email },
    });
  } catch (err) {
    res.status(401).json({ error: err.message });
  }
};

module.exports = {
  createMember,
  getAllMembers,
  getMemberById,
  updateMember,
  deleteMember,
  loginMember,
};
const express = require("express");
const Board = require("../models/Board");
const User = require("../models/User");
const auth = require("../middleware/auth");

const router = express.Router();

// ✅ Create Board (Admin only)
router.post("/create", auth, async (req, res) => {
  try {
    const { name } = req.body;

    if (!name) return res.status(400).json({ msg: "Board name is required" });

    const board = new Board({
      name,
      admin: req.user.id,
      members: [req.user.id], // admin is also a member
    });

    await board.save();
    res.status(201).json(board);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Get all boards (Admin or Member)
router.get("/", auth, async (req, res) => {
  try {
    const boards = await Board.find({
      members: req.user.id,
    }).populate("admin", "name email");

    res.json(boards);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Invite Member (Admin only)
router.post("/invite/:boardId", auth, async (req, res) => {
  try {
    const { email } = req.body;
    const { boardId } = req.params;

    const board = await Board.findById(boardId);
    if (!board) return res.status(404).json({ msg: "Board not found" });

    if (board.admin.toString() !== req.user.id)
      return res.status(403).json({ msg: "Only admin can invite" });

    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ msg: "User not found" });

    if (board.members.includes(user._id))
      return res.status(400).json({ msg: "User already a member" });

    board.members.push(user._id);
    await board.save();

    res.json({ msg: `User ${user.name} added to board`, board });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ✅ Delete Board (Admin only)
router.delete("/:boardId", auth, async (req, res) => {
  try {
    const board = await Board.findById(req.params.boardId);
    if (!board) return res.status(404).json({ msg: "Board not found" });

    if (board.admin.toString() !== req.user.id)
      return res.status(403).json({ msg: "Only admin can delete" });

    await board.deleteOne();
    res.json({ msg: "Board deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

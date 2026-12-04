const eventEmitter = require("../utils/eventEmitter");
const express = require("express");
const { ObjectId } = require("mongodb");
const { getNoteCollection } = require("../models/Note");
const { authenticateToken } = require("../middleware/authMiddleware");

const router = express.Router();

// All note routes require authentication
router.use(authenticateToken);

// CREATE NOTE
router.post("/", async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const note = {
            title,
            content,
            userId: req.user.userId,
            createdAt: new Date(),
            updatedAt: new Date()
        };

        const result = await getNoteCollection().insertOne(note);

        eventEmitter.emit("noteCreated", {
            title: note.title,
            userId: note.userId
        });

        res.status(201).json({
            message: "Note created successfully",
            noteId: result.insertedId
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// READ ALL NOTES OF LOGGED-IN USER
router.get("/", async (req, res) => {
    try {
        const notes = await getNoteCollection()
            .find({ userId: req.user.userId })
            .toArray();

        res.json(notes);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// UPDATE NOTE
router.put("/:id", async (req, res) => {
    try {
        const { title, content } = req.body;

        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        if (!title || !content) {
            return res.status(400).json({
                message: "Title and content are required"
            });
        }

        const result = await getNoteCollection().updateOne(
            {
                _id: new ObjectId(req.params.id),
                userId: req.user.userId
            },
            {
                $set: {
                    title,
                    content,
                    updatedAt: new Date()
                }
            }
        );

        if (result.matchedCount === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.json({ message: "Note updated successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// DELETE NOTE
router.delete("/:id", async (req, res) => {
    try {
        if (!ObjectId.isValid(req.params.id)) {
            return res.status(400).json({
                message: "Invalid note ID"
            });
        }

        const result = await getNoteCollection().deleteOne({
            _id: new ObjectId(req.params.id),
            userId: req.user.userId
        });

        if (result.deletedCount === 0) {
            return res.status(404).json({
                message: "Note not found"
            });
        }

        res.json({ message: "Note deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

module.exports = router;

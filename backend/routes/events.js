import conn from "./db.js";
import express from "express";

const router = express.Router();

const toMySQLDate = (iso) =>
  new Date(iso).toISOString().slice(0, 19).replace("T", " ");

router.get("/events", async (req, res) => {
  try {
    const [rows] = await conn.query("SELECT * FROM events");
    res.status(200).json(rows);
  } catch (err) {
    console.log("Error fetching events:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/events/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await conn.query("SELECT * FROM events WHERE id = ?", [id]);
    if (rows.length === 0)
      return res.status(404).json({ error: "Event not found" });
    res.status(200).json(rows[0]);
  } catch (err) {
    console.log("Error fetching event:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/events", async (req, res) => {
  const { title, description, date, user_id } = req.body;

  if (!title) return res.status(400).json({ error: "title is required" });
  if (!user_id) return res.status(400).json({ error: "user_id is required" });

  const uid = Number(user_id);
  const finalDate =
    toMySQLDate(date && String(date).trim() !== "" ? date : new Date());

  try {
    const [users] = await conn.query("SELECT id FROM users WHERE id = ?", [
      uid,
    ]);
    if (users.length === 0)
      return res.status(400).json({ error: "user_id not found" });

    const [result] = await conn.query(
      "INSERT INTO events (title, description, date, user_id) VALUES (?, ?, ?, ?)",
      [title, description, finalDate, uid],
    );

    res.status(200).json({
      message: "Event created successfully",
      id: result.insertId,
      title,
      description,
      date: finalDate,
      user_id: uid,
    });
  } catch (err) {
    console.log("Error inserting event:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/events/:id", async (req, res) => {
  const { id } = req.params;
  const { title, description, date, user_id } = req.body;

  if (!title) return res.status(400).json({ error: "title is required" });
  if (!user_id) return res.status(400).json({ error: "user_id is required" });

  const uid = Number(user_id);
  const finalDate =
    toMySQLDate(date && String(date).trim() !== "" ? date : new Date());

  try {
    const [users] = await conn.query("SELECT id FROM users WHERE id = ?", [
      uid,
    ]);
    if (users.length === 0)
      return res.status(400).json({ error: "user_id not found" });

    const [result] = await conn.query(
      "UPDATE events SET title = ?, description = ?, date = ?, user_id = ? WHERE id = ?",
      [title, description, finalDate, uid, id],
    );

    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Event not found" });

    res.status(200).json({
      message: "Event updated successfully",
      id: Number(id),
      title,
      description,
      date: finalDate,
      user_id: uid,
    });
  } catch (err) {
    console.log("Error updating event:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/events/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await conn.query("DELETE FROM events WHERE id = ?", [id]);
    if (result.affectedRows === 0)
      return res.status(404).json({ error: "Event not found" });
    res.status(200).json({ message: "Event deleted successfully" });
  } catch (err) {
    console.log("Error deleting event:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

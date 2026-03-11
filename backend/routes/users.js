import conn from "./db.js";
import express from "express";

const router = express.Router();

router.get("/users", async (req, res) => {
  try {
    const [rows] = await conn.query("SELECT * FROM users");
    res.status(200).json(rows);
  } catch (err) {
    console.log("Error fetching data from db: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.get("/users/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await conn.query("SELECT * FROM users WHERE id = ?", [id]);
    if (rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json(rows);
  } catch (err) {
    console.log("Error fetching data from db: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.post("/users", async (req, res) => {
  if (!req.body)
    return res.status(400).json({ error: "Bad request, missing JSON body" });

  const { name, email } = req.body;

  try {
    const [result] = await conn.query(
      "INSERT INTO users (name, email) VALUES (?, ?)",
      [name, email],
    );

    res.status(200).json({
      message: "User created successfully",
      id: result.insertId,
      name,
      email,
    });
  } catch (err) {
    console.log("Error inserting data into db: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.put("/users/:id", async (req, res) => {
  const { id } = req.params;

  if (!req.body)
    return res.status(400).json({ error: "Bad request, missing JSON body" });

  const { name, email } = req.body;

  try {
    const [result] = await conn.query(
      "UPDATE users SET name = ?, email = ? WHERE id = ?",
      [name, email, id],
    );

    if (result.affectedRows === 0)
      res.status(404).json({ error: "User not found" });
    else
      res.status(200).json({
        message: "User updated successfully",
        id,
        name,
        email,
      });
  } catch (err) {
    console.log("Error updating data in db: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

router.delete("/users/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await conn.query("DELETE FROM users WHERE id = ?", [id]);

    if (result.affectedRows === 0)
      res.status(404).json({ error: "User not found" });
    else res.status(200).json({ message: "User deleted successfully" });
  } catch (err) {
    console.log("Erorr deleting data from db: ", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
});

export default router;

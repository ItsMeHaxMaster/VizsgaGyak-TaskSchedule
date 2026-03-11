import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";
import Events from "./Events";

const API = "http://localhost:3000/api";

type User = {
  id: number;
  name: string;
  email: string;
  created_at: string;
};

function App() {
  const [view, setView] = useState<"users" | "events">("users");
  const [users, setUsers] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<User>>({});
  const [showDialog, setShowDialog] = useState(false);
  const [newUser, setNewUser] = useState<Partial<User>>({
    name: "",
    email: "",
  });

  const formatDate = (raw: string) => {
    if (!raw) return "";
    const d = new Date(raw);
    if (isNaN(d.getTime())) return raw;
    return d.toLocaleString("hu-HU", {
      dateStyle: "short",
      timeStyle: "medium",
    });
  };

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get<User[]>(`${API}/users`);
      setUsers(data);
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.error ?? err.message)
          : String(err),
      );
      setUsers([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    axios
      .get<User[]>(`${API}/users`)
      .then(({ data }) => {
        if (active) setUsers(data);
      })
      .catch((err) => {
        if (active)
          setError(
            axios.isAxiosError(err)
              ? (err.response?.data?.error ?? err.message)
              : String(err),
          );
      });
    return () => {
      active = false;
    };
  }, []);

  const handelDelete = useCallback(
    async (id: number) => {
      if (!confirm("Are you sure you want to delete this user?")) return;
      try {
        await axios.delete(`${API}/users/${id}`);
        await load();
      } catch (err) {
        setError(
          axios.isAxiosError(err)
            ? (err.response?.data?.error ?? err.message)
            : String(err),
        );
      }
    },
    [load],
  );

  const handleEdit = (user: User) => {
    setEditId(user.id);
    setEditData(user);
  };

  const handleSave = useCallback(async () => {
    if (editId == null) return;
    try {
      const { data: updated } = await axios.put<User>(
        `${API}/users/${editId}`,
        editData,
      );
      if (updated && typeof updated.id === "number") {
        setUsers((prev) =>
          prev.map((u) => (u.id === updated.id ? updated : u)),
        );
      } else {
        await load();
      }
      setEditId(null);
      setEditData({});
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.error ?? err.message)
          : String(err),
      );
    }
  }, [editId, editData, load]);

  const handleCreate = () => setShowDialog(true);

  const handleSubmit = useCallback(async () => {
    if (!newUser.name || !newUser.email) {
      setError("Name and email are required");
      return;
    }
    try {
      await axios.post<User>(`${API}/users`, newUser);
      await load();
      setShowDialog(false);
      setNewUser({ name: "", email: "" });
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.error ?? err.message)
          : String(err),
      );
    }
  }, [newUser, load]);

  return (
    <>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button onClick={() => setView("users")}>Users</button>
        <button onClick={() => setView("events")}>Events</button>
      </div>

      {view === "users" ? (
        <>
          <div className="header">
            <h1>Users</h1>
            <button className="btnCreate" onClick={handleCreate}>
              + Create New
            </button>
          </div>

          {error && <p className="error">{error}</p>}

          {showDialog && (
            <div className="dialogOverlay" onClick={() => setShowDialog(false)}>
              <div className="dialog" onClick={(e) => e.stopPropagation()}>
                <h2>Create New User</h2>
                <div>
                  <label>Name</label>
                  <input
                    value={newUser.name || ""}
                    onChange={(e) =>
                      setNewUser({ ...newUser, name: e.target.value })
                    }
                  />
                </div>
                <div>
                  <label>Email</label>
                  <input
                    value={newUser.email || ""}
                    onChange={(e) =>
                      setNewUser({ ...newUser, email: e.target.value })
                    }
                  />
                </div>
                <div className="buttons">
                  <button onClick={handleSubmit}>Create</button>
                  <button onClick={() => setShowDialog(false)}>Cancel</button>
                </div>
              </div>
            </div>
          )}

          <table>
            <thead>
              <tr>
                <th>Id</th>
                <th>Name</th>
                <th>Email</th>
                <th>Created_at</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id}>
                  <td>{u.id}</td>
                  <td>
                    {editId === u.id ? (
                      <input
                        value={editData.name || ""}
                        onChange={(e) =>
                          setEditData({ ...editData, name: e.target.value })
                        }
                      />
                    ) : (
                      u.name
                    )}
                  </td>
                  <td>
                    {editId === u.id ? (
                      <input
                        value={editData.email || ""}
                        onChange={(e) =>
                          setEditData({ ...editData, email: e.target.value })
                        }
                      />
                    ) : (
                      u.email
                    )}
                  </td>
                  <td>{formatDate(u.created_at)}</td>
                  <td>
                    {editId === u.id ? (
                      <>
                        <button className="btnEdit" onClick={handleSave}>
                          Save
                        </button>
                        <button
                          className="btnDelete"
                          onClick={() => setEditId(null)}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          className="btnEdit"
                          onClick={() => handleEdit(u)}
                        >
                          Edit
                        </button>
                        <button
                          className="btnDelete"
                          onClick={() => handelDelete(u.id)}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      ) : (
        <Events />
      )}
    </>
  );
}

export default App;

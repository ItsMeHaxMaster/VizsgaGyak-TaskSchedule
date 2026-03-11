import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:3000/api";

type EventItem = {
  id: number;
  title: string;
  description: string;
  date: string;
  user_id?: number;
};

const formatDate = (raw: string) => {
  if (!raw) return "";
  const d = new Date(raw);
  if (isNaN(d.getTime())) return raw;
  return d.toLocaleString("hu-HU", {
    dateStyle: "short",
    timeStyle: "medium",
  });
};

export default function Events() {
  const [items, setItems] = useState<EventItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editId, setEditId] = useState<number | null>(null);
  const [editData, setEditData] = useState<Partial<EventItem>>({});
  const [showDialog, setShowDialog] = useState(false);
  const [newItem, setNewItem] = useState<Partial<EventItem>>({
    title: "",
    description: "",
    date: "",
    user_id: undefined,
  });

  const load = useCallback(async () => {
    try {
      const { data } = await axios.get<EventItem[]>(`${API}/events`);
      setItems(data);
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.error ?? err.message)
          : String(err),
      );
      setItems([]);
    }
  }, []);

  useEffect(() => {
    let active = true;
    axios
      .get<EventItem[]>(`${API}/events`)
      .then(({ data }) => {
        if (active) setItems(data);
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

  const handleDelete = useCallback(
    async (id: number) => {
      if (!confirm("Are you sure you want to delete this event?")) return;
      try {
        await axios.delete(`${API}/events/${id}`);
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

  const handleEdit = (item: EventItem) => {
    setEditId(item.id);
    setEditData(item);
  };

  const handleSave = useCallback(async () => {
    if (editId == null) return;
    try {
      const { data: updated } = await axios.put<EventItem>(
        `${API}/events/${editId}`,
        editData,
      );
      if (updated && typeof updated.id === "number") {
        setItems((prev) =>
          prev.map((p) => (p.id === updated.id ? updated : p)),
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
    if (!newItem.title) {
      setError("Title is required");
      return;
    }
    try {
      await axios.post<EventItem>(`${API}/events`, newItem);
      await load();
      setShowDialog(false);
      setNewItem({ title: "", description: "", date: "", user_id: undefined });
    } catch (err) {
      setError(
        axios.isAxiosError(err)
          ? (err.response?.data?.error ?? err.message)
          : String(err),
      );
    }
  }, [newItem, load]);

  return (
    <>
      <div className="header">
        <h1>Events</h1>
        <button className="btnCreate" onClick={handleCreate}>
          + Create Event
        </button>
      </div>

      {error && <p className="error">{error}</p>}

      {showDialog && (
        <div className="dialogOverlay" onClick={() => setShowDialog(false)}>
          <div className="dialog" onClick={(e) => e.stopPropagation()}>
            <h2>Create Event</h2>
            <div>
              <label>Title</label>
              <input
                value={newItem.title || ""}
                onChange={(e) =>
                  setNewItem({ ...newItem, title: e.target.value })
                }
              />
            </div>
            <div>
              <label>Description</label>
              <input
                value={newItem.description || ""}
                onChange={(e) =>
                  setNewItem({ ...newItem, description: e.target.value })
                }
              />
            </div>
            <div>
              <label>User ID</label>
              <input
                value={newItem.user_id ?? ""}
                onChange={(e) =>
                  setNewItem({
                    ...newItem,
                    user_id: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  })
                }
              />
            </div>
            <div>
              <label>Date</label>
              <input
                value={newItem.date || ""}
                onChange={(e) =>
                  setNewItem({ ...newItem, date: e.target.value })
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
            <th>Title</th>
            <th>Description</th>
            <th>User ID</th>
            <th>Date</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {items.map((it) => (
            <tr key={it.id}>
              <td>{it.id}</td>
              <td>
                {editId === it.id ? (
                  <input
                    value={editData.title || ""}
                    onChange={(e) =>
                      setEditData({ ...editData, title: e.target.value })
                    }
                  />
                ) : (
                  it.title
                )}
              </td>
              <td>
                {editId === it.id ? (
                  <input
                    value={editData.description || ""}
                    onChange={(e) =>
                      setEditData({ ...editData, description: e.target.value })
                    }
                  />
                ) : (
                  it.description
                )}
              </td>
              <td>
                {editId === it.id ? (
                  <input
                    value={editData.user_id ?? ""}
                    onChange={(e) =>
                      setEditData({
                        ...editData,
                        user_id: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      })
                    }
                  />
                ) : (
                  (it.user_id ?? "")
                )}
              </td>
              <td>{formatDate(it.date)}</td>
              <td>
                {editId === it.id ? (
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
                    <button className="btnEdit" onClick={() => handleEdit(it)}>
                      Edit
                    </button>
                    <button
                      className="btnDelete"
                      onClick={() => handleDelete(it.id)}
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
  );
}

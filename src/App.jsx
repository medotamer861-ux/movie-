import { useState, useEffect, useMemo } from "react";
import "./App.css";

const STORAGE_KEY = "movie-watchlist-v1";

function loadMovies() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

const GENRES = [
  "Animation",
  "Action",
  "Drama",
  "Comedy",
  "Horror",
  "Sci-Fi",
  "Romance",
  "Thriller",
  "Documentary",
  "Fantasy",
];

function StarPicker({ value, onChange }) {
  return (
    <div className="star-picker">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= value ? "filled" : ""} onClick={() => onChange(n)}>
          ★
        </span>
      ))}
    </div>
  );
}

function Stars({ rating }) {
  return (
    <div className="ticket-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n > rating ? "empty-star" : ""}>
          ★
        </span>
      ))}
    </div>
  );
}

function MovieForm({ onSubmit, editingMovie, onCancel }) {
  const blank = { 
    name: "", 
    genre: GENRES[0], 
    rating: 5, 
    status: "Want to Watch",
    watchLink: "https://medotamer861-ux.github.io/watch/" // 👈 الرابط هنا
  };
  const [form, setForm] = useState(editingMovie || blank);
  const [error, setError] = useState("");

  useEffect(() => {
    setForm(editingMovie || blank);
    setError("");
  }, [editingMovie]);

  const handleSubmit = () => {
    if (!form.name.trim()) {
      setError("Movie name is required.");
      return;
    }
    onSubmit({ ...form, name: form.name.trim() });
    if (!editingMovie) setForm(blank);
    setError("");
  };

  return (
    <div className="booth">
      <p className="booth-label">{editingMovie ? "EDIT ENTRY" : "ADD A NEW MOVIE"}</p>
      <div className="form-grid">
        <div className="field">
          <label>Movie Name</label>
          <input
            type="text"
            placeholder="e.g. The Lion King"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />
        </div>
        <div className="field">
          <label>Genre</label>
          <select value={form.genre} onChange={(e) => setForm({ ...form, genre: e.target.value })}>
            {GENRES.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label>Rating</label>
          <StarPicker value={form.rating} onChange={(n) => setForm({ ...form, rating: n })} />
        </div>
        <div className="field">
          <label>Status</label>
          <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
            <option value="Want to Watch">Want to Watch</option>
            <option value="Watched">Watched</option>
          </select>
        </div>
        <div className="form-actions">
          <button className="btn btn-primary" onClick={handleSubmit}>
            {editingMovie ? "SAVE" : "ADD"}
          </button>
          {editingMovie && (
            <button className="btn btn-ghost" onClick={onCancel}>
              CANCEL
            </button>
          )}
        </div>
      </div>
      {error && <p className="error-msg">{error}</p>}
    </div>
  );
}

function MovieCard({ movie, onEdit, onDelete, onToggleStatus }) {
  const watched = movie.status === "Watched";
  
  return (
    <div className={"ticket" + (watched ? " watched-card" : "")}>
      {watched && <div className="stamp">WATCHED</div>}
      <div className="ticket-top">
        <h3 className="ticket-title">{movie.name}</h3>
        <span className="ticket-genre">{movie.genre}</span>
        <Stars rating={movie.rating} />
      </div>
      <div className="ticket-bottom">
        <div className="ticket-bottom-left">
          <span className={"status-pill " + (watched ? "status-watched" : "status-want")}>
            {movie.status}
          </span>
          {/* 👇 رابط المشاهدة هنا */}
          <a 
            href={movie.watchLink || "https://medotamer861-ux.github.io/watch/"}
            target="_blank" 
            rel="noopener noreferrer"
            className="watch-link-btn"
          >
            🍿 Watch
          </a>
        </div>
        <div className="card-actions">
          <button
            className="icon-btn"
            title={watched ? "Mark as Want to Watch" : "Mark as Watched"}
            onClick={() => onToggleStatus(movie.id)}
          >
            {watched ? "↺" : "✓"}
          </button>
          <button className="icon-btn" title="Edit" onClick={() => onEdit(movie)}>
            ✎
          </button>
          <button className="icon-btn danger" title="Delete" onClick={() => onDelete(movie.id)}>
            ✕
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [movies, setMovies] = useState(loadMovies);
  const [editingId, setEditingId] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(movies));
  }, [movies]);

  const editingMovie = useMemo(() => movies.find((m) => m.id === editingId) || null, [movies, editingId]);

  const addOrUpdateMovie = (data) => {
    if (editingId) {
      setMovies(movies.map((m) => (m.id === editingId ? { ...m, ...data } : m)));
      setEditingId(null);
    } else {
      setMovies([{ id: Date.now(), ...data }, ...movies]);
    }
  };

  const deleteMovie = (id) => {
    setMovies(movies.filter((m) => m.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const toggleStatus = (id) => {
    setMovies(
      movies.map((m) =>
        m.id === id ? { ...m, status: m.status === "Watched" ? "Want to Watch" : "Watched" } : m
      )
    );
  };

  const wantToWatch = movies.filter((m) => m.status !== "Watched");
  const watched = movies.filter((m) => m.status === "Watched");

  return (
    <div>
      <div className="marquee">
        <div className="marquee-bulbs">
          {Array.from({ length: 13 }).map((_, i) => (
            <div className="bulb" key={i}></div>
          ))}
        </div>
        <h1>MY WATCHLIST</h1>
        <p>Track what's playing next, and what already screened.</p>
      </div>

      <MovieForm onSubmit={addOrUpdateMovie} editingMovie={editingMovie} onCancel={() => setEditingId(null)} />

      <p className="section-label">WANT TO WATCH ({wantToWatch.length})</p>
      <div className="grid">
        {wantToWatch.length === 0 && <div className="empty">No movies queued up yet — add one above.</div>}
        {wantToWatch.map((m) => (
          <MovieCard key={m.id} movie={m} onEdit={(mv) => setEditingId(mv.id)} onDelete={deleteMovie} onToggleStatus={toggleStatus} />
        ))}
      </div>

      <p className="section-label">WATCHED ({watched.length})</p>
      <div className="grid">
        {watched.length === 0 && <div className="empty">Nothing watched yet.</div>}
        {watched.map((m) => (
          <MovieCard key={m.id} movie={m} onEdit={(mv) => setEditingId(mv.id)} onDelete={deleteMovie} onToggleStatus={toggleStatus} />
        ))}
      </div>

      <footer>Saved automatically in this browser.</footer>
    </div>
  );
}
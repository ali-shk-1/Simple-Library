'use client';

import { useEffect, useState } from 'react';

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [form, setForm] = useState({ title: '', author: '', isbn: '' });
  const [error, setError] = useState('');

  const fetchBooks = async () => {
    setLoading(true);
    const res = await fetch('/api/books');
    const data = await res.json();
    setBooks(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const openAddModal = () => {
    setEditingBook(null);
    setForm({ title: '', author: '', isbn: '' });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (book) => {
    setEditingBook(book);
    setForm({ title: book.title, author: book.author, isbn: book.isbn });
    setError('');
    setShowModal(true);
  };

  const closeModal = () => setShowModal(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const url = editingBook ? `/api/books/${editingBook.id}` : '/api/books';
    const method = editingBook ? 'PUT' : 'POST';
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    if (!res.ok) {
      const data = await res.json();
      setError(data.error || 'Something went wrong');
      return;
    }
    setShowModal(false);
    fetchBooks();
  };

  const toggleStatus = async (book) => {
    const newStatus = book.status === 'AVAILABLE' ? 'BORROWED' : 'AVAILABLE';
    await fetch(`/api/books/${book.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    });
    fetchBooks();
  };

  const deleteBook = async (id) => {
    if (!confirm('Delete this book?')) return;
    await fetch(`/api/books/${id}`, { method: 'DELETE' });
    fetchBooks();
  };

  const availableCount = books.filter((b) => b.status === 'AVAILABLE').length;
  const borrowedCount = books.filter((b) => b.status === 'BORROWED').length;

  const coverColors = [
    'from-indigo-400 to-purple-500',
    'from-pink-400 to-rose-500',
    'from-amber-400 to-orange-500',
    'from-emerald-400 to-teal-500',
    'from-sky-400 to-blue-500',
    'from-fuchsia-400 to-pink-500',
  ];

  return (
    <main className="min-h-screen p-6 md:p-10">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-10">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-2xl shadow-lg shadow-indigo-200">
              📚
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">
                Library Tracker
              </h1>
              <p className="text-slate-500 text-sm mt-0.5">Manage your book collection</p>
            </div>
          </div>
          <button
            onClick={openAddModal}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold px-6 py-3 rounded-2xl shadow-lg shadow-indigo-200 transition transform hover:-translate-y-0.5"
          >
            + Add Book
          </button>
        </div>

        {/* Stats */}
        {books.length > 0 && (
          <div className="grid grid-cols-3 gap-4 mb-10">
            <div className="bg-white/70 backdrop-blur rounded-2xl shadow-sm p-5 border border-white">
              <p className="text-slate-400 text-xs font-medium uppercase tracking-wide">Total</p>
              <p className="text-3xl font-bold text-slate-800 mt-1">{books.length}</p>
            </div>
            <div className="bg-white/70 backdrop-blur rounded-2xl shadow-sm p-5 border border-white">
              <p className="text-emerald-500 text-xs font-medium uppercase tracking-wide">Available</p>
              <p className="text-3xl font-bold text-emerald-600 mt-1">{availableCount}</p>
            </div>
            <div className="bg-white/70 backdrop-blur rounded-2xl shadow-sm p-5 border border-white">
              <p className="text-orange-500 text-xs font-medium uppercase tracking-wide">Borrowed</p>
              <p className="text-3xl font-bold text-orange-600 mt-1">{borrowedCount}</p>
            </div>
          </div>
        )}

        {/* Book Grid */}
        {loading ? (
          <p className="text-slate-500">Loading books...</p>
        ) : books.length === 0 ? (
          <div className="text-center py-24 bg-white/60 backdrop-blur rounded-3xl shadow-sm border border-white">
            <p className="text-5xl mb-4">📖</p>
            <p className="text-slate-500 text-lg font-medium">No books yet</p>
            <p className="text-slate-400 text-sm mt-1">Add your first one to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {books.map((book, i) => (
              <div
                key={book.id}
                className="group bg-white rounded-3xl shadow-md hover:shadow-2xl transition-all duration-300 overflow-hidden hover:-translate-y-1"
              >
                <div
                  className={`h-24 bg-gradient-to-br ${coverColors[i % coverColors.length]} flex items-end p-4`}
                >
                  <span
                    className={`text-xs font-semibold px-3 py-1 rounded-full backdrop-blur bg-white/25 text-white`}
                  >
                    {book.status === 'AVAILABLE' ? '✓ Available' : '⏳ Borrowed'}
                  </span>
                </div>

                <div className="p-5">
                  <h2 className="font-bold text-slate-800 text-lg leading-snug">
                    {book.title}
                  </h2>
                  <p className="text-slate-500 text-sm mt-1">by {book.author}</p>
                  <p className="text-slate-400 text-xs mt-1 font-mono">ISBN {book.isbn}</p>

                  <div className="flex gap-2 mt-5 pt-4 border-t border-slate-100">
                    <button
                      onClick={() => toggleStatus(book)}
                      className="flex-1 text-sm font-medium bg-slate-50 hover:bg-slate-100 text-slate-700 py-2 rounded-xl transition"
                    >
                      Toggle
                    </button>
                    <button
                      onClick={() => openEditModal(book)}
                      className="text-sm font-medium bg-indigo-50 hover:bg-indigo-100 text-indigo-600 py-2 px-4 rounded-xl transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => deleteBook(book.id)}
                      className="text-sm font-medium bg-red-50 hover:bg-red-100 text-red-600 py-2 px-4 rounded-xl transition"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl shadow-2xl p-7 w-full max-w-md">
            <h2 className="text-xl font-bold text-slate-800 mb-5">
              {editingBook ? '✏️ Edit Book' : '➕ Add Book'}
            </h2>

            {error && (
              <div className="bg-red-50 text-red-600 text-sm px-4 py-2.5 rounded-xl mb-4">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-600">Title</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="w-full mt-1.5 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-600">Author</label>
                <input
                  type="text"
                  required
                  value={form.author}
                  onChange={(e) => setForm({ ...form, author: e.target.value })}
                  className="w-full mt-1.5 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-600">ISBN</label>
                <input
                  type="text"
                  required
                  value={form.isbn}
                  onChange={(e) => setForm({ ...form, isbn: e.target.value })}
                  className="w-full mt-1.5 px-4 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-semibold transition shadow-md"
                >
                  {editingBook ? 'Save Changes' : 'Add Book'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}
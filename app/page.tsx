'use client';

import { useState } from 'react';
import type { Book } from '@/types/book';
import BookCard from '@/components/BookCard';

const MOCK_BOOKS: Book[] = [
  {
    id: '1',
    title: 'Le Petit Prince',
    author: 'Antoine de Saint-Exupéry',
    cover_url: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400',
    cefr_level: 'A2',
    category: 'Literatura',
    synopsis: 'Um clássico da literatura francesa sobre amizade, amor e perda através dos olhos de um jovem príncipe.',
    status: 'available',
  },
  {
    id: '2',
    title: 'L’Étranger',
    author: 'Albert Camus',
    cover_url: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&q=80&w=400',
    cefr_level: 'B2',
    category: 'Filosofia / Romance',
    synopsis: 'A história de Meursault, um homem indiferente que comete um crime na Argélia francesa.',
    status: 'borrowed',
  },
  {
    id: '3',
    title: 'Grammaire Progressive du Français',
    author: 'Maia Grégoire',
    cover_url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&q=80&w=400',
    cefr_level: 'A1',
    category: 'Gramática',
    synopsis: 'O livro essencial para iniciantes dominarem as estruturas fundamentais da língua francesa.',
    status: 'available',
  },
  {
    id: '4',
    title: 'Astérix le Gaulois',
    author: 'René Goscinny & Albert Uderzo',
    cover_url: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73?auto=format&fit=crop&q=80&w=400',
    cefr_level: 'B1',
    category: 'Bande Dessinée',
    synopsis: 'As aventuras irônicas e divertidas dos gauleses contra o Império Romano.',
    status: 'available',
  },
];

export default function Home() {
  const [search, setSearch] = useState('');
  const [selectedLevel, setSelectedLevel] = useState<string>('TODOS');
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);

  const [externalQuery, setExternalQuery] = useState('');
  const [externalResults, setExternalResults] = useState<Book[]>([]);
  const [loadingExternal, setLoadingExternal] = useState(false);
  const [externalError, setExternalError] = useState('');
  const [importedBooks, setImportedBooks] = useState<Book[]>([]);

  async function handleSearchGoogleBooks(e: React.FormEvent) {
    e.preventDefault();
    const query = externalQuery.trim();
    if (!query) return;

    setLoadingExternal(true);
    setExternalError('');

    try {
      const res = await fetch(`/api/google-books?q=${encodeURIComponent(query)}`);
      const data = (await res.json()) as { books?: Book[]; error?: string };

      if (!res.ok) {
        setExternalError(data.error || 'Não foi possível buscar no Google Books.');
        setExternalResults([]);
        return;
      }

      setExternalResults(data.books ?? []);
    } catch {
      setExternalError('Erro de rede ao consultar o Google Books.');
      setExternalResults([]);
    } finally {
      setLoadingExternal(false);
    }
  }

  function handleImportBook(book: Book) {
    setImportedBooks((prev) => {
      const alreadyExists = prev.some((item) => item.id === book.id);
      return alreadyExists ? prev : [book, ...prev];
    });
    setSelectedBook(book);
  }

  const catalogBooks = [...importedBooks, ...MOCK_BOOKS];

  const filteredBooks = catalogBooks.filter((book) => {
    const matchesSearch =
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase());
    const matchesLevel = selectedLevel === 'TODOS' || book.cefr_level === selectedLevel;
    return matchesSearch && matchesLevel;
  });

  const levels = ['TODOS', 'A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

  return (
    <main className="min-h-screen bg-slate-50 pb-16">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <h1 className="text-xl font-bold text-indigo-900 tracking-tight">Bibliothèque de Français</h1>
          </div>
          <div className="w-full sm:w-80">
            <input
              type="text"
              placeholder="Buscar por título ou autor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full px-4 py-2 text-sm bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 border border-transparent"
            />
          </div>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 mt-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          {levels.map((level) => (
            <button
              key={level}
              onClick={() => setSelectedLevel(level)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap ${
                selectedLevel === level
                  ? 'bg-indigo-600 text-white shadow-md'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
              }`}
            >
              {level === 'TODOS' ? 'Todos os Níveis' : `Nível ${level}`}
            </button>
          ))}
        </div>
      </div>

      <section className="max-w-6xl mx-auto px-4 mt-8">
        <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm">
          <h2 className="text-base font-bold text-slate-800 mb-3">
            Importar do Google Books (Francês)
          </h2>

          <form onSubmit={handleSearchGoogleBooks} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={externalQuery}
              onChange={(e) => setExternalQuery(e.target.value)}
              placeholder="Ex.: Camus, grammaire A2, BD..."
              className="flex-1 px-4 py-2 text-sm bg-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={loadingExternal}
              className="px-4 py-2 bg-indigo-600 text-white text-sm font-semibold rounded-lg hover:bg-indigo-700 disabled:opacity-50"
            >
              {loadingExternal ? 'Buscando...' : 'Buscar no Google Books'}
            </button>
          </form>

          {externalError && (
            <p className="text-xs text-red-600 mt-2">{externalError}</p>
          )}

          {externalResults.length > 0 && (
            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {externalResults.map((book) => (
                <div
                  key={book.id}
                  className="flex items-center gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50"
                >
                  <img
                    src={book.cover_url}
                    alt={book.title}
                    className="w-12 h-16 object-cover rounded shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-slate-800 truncate">{book.title}</p>
                    <p className="text-[11px] text-slate-500 truncate">{book.author}</p>
                    <button
                      type="button"
                      onClick={() => handleImportBook(book)}
                      className="mt-2 px-2.5 py-1 text-[11px] font-semibold bg-slate-900 text-white rounded-md hover

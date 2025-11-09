'use client'

import { useEffect, useMemo, useState } from 'react'

type Author = { id: string; name: string }
type Book = {
  id: string
  title: string
  description?: string | null
  isbn?: string | null
  publishedYear?: number | null
  genre?: string | null
  pages?: number | null
  createdAt: string
  author: { id: string; name: string; email: string }
}

type SearchResponse = {
  data: Book[]
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

const SORT_FIELDS = [
  { value: 'createdAt', label: 'Fecha de creación' },
  { value: 'title', label: 'Título' },
  { value: 'publishedYear', label: 'Año de publicación' },
] as const

export default function BooksPage() {
  // filtros
  const [search, setSearch] = useState('')
  const [genre, setGenre] = useState('')
  const [authorId, setAuthorId] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [sortBy, setSortBy] = useState<'createdAt' | 'title' | 'publishedYear'>(
    'createdAt'
  )
  const [order, setOrder] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const [limit, setLimit] = useState(10)

  // datos
  const [authors, setAuthors] = useState<Author[]>([])
  const [genres, setGenres] = useState<string[]>([])
  const [data, setData] = useState<SearchResponse | null>(null)
  const [loading, setLoading] = useState(false)

  // form create
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    title: '',
    description: '',
    isbn: '',
    publishedYear: '',
    genre: '',
    pages: '',
    authorId: '',
  })

  // helpers
  async function loadAuthors() {
    const res = await fetch('/api/authors', { cache: 'no-store' })
    const authors = await res.json()
    setAuthors(
      (authors || []).map((a: any) => ({ id: a.id, name: a.name })) as Author[]
    )
  }

  async function loadGenres() {
    const res = await fetch(
      '/api/books/search?limit=50&page=1&sortBy=createdAt&order=desc',
      { cache: 'no-store' }
    )
    const json: SearchResponse = await res.json()
    const gset = new Set(
      json.data.map(b => b.genre).filter(Boolean) as string[]
    )
    setGenres(Array.from(gset))
  }

  async function searchBooks() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (genre) params.set('genre', genre)
      if (authorId) params.set('authorId', authorId)
      if (authorName) params.set('authorName', authorName)
      params.set('page', String(page))
      params.set('limit', String(limit))
      params.set('sortBy', sortBy)
      params.set('order', order)

      const res = await fetch(`/api/books/search?${params.toString()}`, {
        cache: 'no-store',
      })
      const json = (await res.json()) as SearchResponse
      setData(json)
    } catch (error) {
      console.error(error)
      alert('No se pudieron cargar los libros')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAuthors()
    loadGenres()
  }, [])

  useEffect(() => {
    searchBooks()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, genre, authorId, authorName, sortBy, order, page, limit])

  async function createBook(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch('/api/books', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          pages: form.pages ? Number(form.pages) : null,
          publishedYear: form.publishedYear
            ? Number(form.publishedYear)
            : null,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err?.error || 'Error al crear libro')
      }

      setForm({
        title: '',
        description: '',
        isbn: '',
        publishedYear: '',
        genre: '',
        pages: '',
        authorId: '',
      })
      setPage(1)
      searchBooks()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setCreating(false)
    }
  }

  async function deleteBook(id: string) {
    if (!confirm('¿Eliminar libro?')) return
    try {
      const res = await fetch(`/api/books/${id}`, { method: 'DELETE' })
      if (res.ok) {
        searchBooks()
      } else {
        alert('No se pudo eliminar')
      }
    } catch {
      alert('Error al eliminar')
    }
  }

  const total = data?.pagination.total ?? 0

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header */}
      <header className="border-b border-neutral-200">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">Libros</h1>
            <p className="text-xs text-neutral-500">
              Administra el catálogo, filtra y crea nuevos libros.
            </p>
          </div>
          <a
            href="/"
            className="text-xs border border-black px-3 py-1.5 rounded-full hover:bg-black hover:text-white transition-colors"
          >
            ← Volver al dashboard
          </a>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8 space-y-8">
        {/* Crear libro */}
        <section className="border border-neutral-200 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">Crear libro</h2>
            <span className="text-[10px] text-neutral-400">
              Completa los campos y asigna un autor.
            </span>
          </div>
          <form
            onSubmit={createBook}
            className="grid gap-3 md:grid-cols-2"
          >
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Título"
              value={form.title}
              onChange={e =>
                setForm(s => ({ ...s, title: e.target.value }))
              }
              required
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="ISBN (opcional)"
              value={form.isbn}
              onChange={e =>
                setForm(s => ({ ...s, isbn: e.target.value }))
              }
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Año de publicación (opcional)"
              value={form.publishedYear}
              onChange={e =>
                setForm(s => ({
                  ...s,
                  publishedYear: e.target.value,
                }))
              }
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Género (opcional)"
              value={form.genre}
              onChange={e =>
                setForm(s => ({ ...s, genre: e.target.value }))
              }
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Páginas (opcional)"
              value={form.pages}
              onChange={e =>
                setForm(s => ({ ...s, pages: e.target.value }))
              }
            />
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              value={form.authorId}
              onChange={e =>
                setForm(s => ({ ...s, authorId: e.target.value }))
              }
              required
            >
              <option value="">Selecciona autor</option>
              {authors.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <textarea
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm md:col-span-2 outline-none resize-none focus:border-black"
              placeholder="Descripción (opcional)"
              value={form.description}
              onChange={e =>
                setForm(s => ({
                  ...s,
                  description: e.target.value,
                }))
              }
            />
            <button
              disabled={creating}
              className="md:col-span-2 bg-black text-white text-sm rounded-lg py-2 px-4 hover:bg-neutral-900 transition-colors disabled:opacity-60"
            >
              {creating ? 'Creando…' : 'Crear libro'}
            </button>
          </form>
        </section>

        {/* Filtros / búsqueda */}
        <section className="border border-neutral-200 rounded-xl p-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-3">
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Buscar por título…"
              value={search}
              onChange={e => {
                setPage(1)
                setSearch(e.target.value)
              }}
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Buscar por autor (nombre)…"
              value={authorName}
              onChange={e => {
                setPage(1)
                setAuthorName(e.target.value)
              }}
            />
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              value={authorId}
              onChange={e => {
                setPage(1)
                setAuthorId(e.target.value)
              }}
            >
              <option value="">Autor (filtro)</option>
              {authors.map(a => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              value={genre}
              onChange={e => {
                setPage(1)
                setGenre(e.target.value)
              }}
            >
              <option value="">Género (filtro)</option>
              {genres.map(g => (
                <option key={g} value={g}>
                  {g}
                </option>
              ))}
            </select>
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              value={sortBy}
              onChange={e =>
                setSortBy(e.target.value as 'createdAt' | 'title' | 'publishedYear')
              }
            >
              {SORT_FIELDS.map(s => (
                <option key={s.value} value={s.value}>
                  Ordenar por: {s.label}
                </option>
              ))}
            </select>
            <select
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              value={order}
              onChange={e =>
                setOrder(e.target.value as 'asc' | 'desc')
              }
            >
              <option value="desc">Descendente</option>
              <option value="asc">Ascendente</option>
            </select>
          </div>

          <div className="flex items-center gap-3 mt-1">
            <span className="text-xs text-neutral-600">
              Por página
            </span>
            <select
              className="border border-neutral-300 rounded-lg px-2 py-1 text-xs outline-none focus:border-black"
              value={limit}
              onChange={e => {
                setPage(1)
                setLimit(Number(e.target.value))
              }}
            >
              {[10, 20, 30, 40, 50].map(n => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
            <div className="ml-auto text-xs text-neutral-600">
              {loading ? 'Buscando…' : `Resultados: ${total}`}
            </div>
          </div>
        </section>

        {/* Lista */}
        <section className="border border-neutral-200 rounded-xl p-4">
          {loading ? (
            <div className="text-xs text-neutral-500">Cargando…</div>
          ) : !data || data.data.length === 0 ? (
            <div className="text-xs text-neutral-500 py-4 text-center">
              No se encontraron libros con los filtros actuales.
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {data.data.map(b => (
                <li
                  key={b.id}
                  className="py-3 flex flex-col md:flex-row md:items-center md:justify-between gap-2 text-xs"
                >
                  <div>
                    <div className="text-sm font-medium">
                      {b.title}
                    </div>
                    <div className="text-neutral-600">
                      {b.author?.name} · {b.genre || 'Sin género'} ·{' '}
                      {b.publishedYear ?? 'Año desconocido'}
                    </div>
                    {b.description && (
                      <div className="text-[10px] text-neutral-500 line-clamp-2">
                        {b.description}
                      </div>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <a
                      href={`/authors/${b.author.id}`}
                      className="px-3 py-1 border border-neutral-300 rounded-full hover:bg-black hover:text-white transition-colors"
                    >
                      Ver autor
                    </a>
                    <button
                      onClick={() => deleteBook(b.id)}
                      className="px-3 py-1 border border-neutral-300 rounded-full text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          {/* Paginación */}
          {data && data.pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-4 text-xs">
              <button
                disabled={!data.pagination.hasPrev}
                onClick={() =>
                  setPage(p => Math.max(p - 1, 1))
                }
                className="px-3 py-1 border border-neutral-300 rounded-full disabled:opacity-40 hover:bg-black hover:text-white transition-colors"
              >
                ← Anterior
              </button>
              <div>
                Página {data.pagination.page} de{' '}
                {data.pagination.totalPages}
              </div>
              <button
                disabled={!data.pagination.hasNext}
                onClick={() =>
                  setPage(p => p + 1)
                }
                className="px-3 py-1 border border-neutral-300 rounded-full disabled:opacity-40 hover:bg_black hover:text-white transition-colors"
              >
                Siguiente →
              </button>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

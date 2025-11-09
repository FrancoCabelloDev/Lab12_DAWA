'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'

type Author = {
  id: string
  name: string
  email: string
  bio?: string | null
  nationality?: string | null
  birthYear?: number | null
}

type Stats = {
  authorId: string
  authorName: string
  totalBooks: number
  firstBook: { title: string; year: number | null } | null
  latestBook: { title: string; year: number | null } | null
  averagePages: number
  genres: string[]
  longestBook: { title: string; pages: number } | null
  shortestBook: { title: string; pages: number } | null
}

type Book = {
  id: string
  title: string
  publishedYear?: number | null
  genre?: string | null
  pages?: number | null
}

export default function AuthorDetailPage() {
  const params = useParams<{ id: string }>()
  const router = useRouter()
  const id = params.id

  const [author, setAuthor] = useState<Author | null>(null)
  const [stats, setStats] = useState<Stats | null>(null)
  const [books, setBooks] = useState<Book[]>([])
  const [loading, setLoading] = useState(true)

  const [form, setForm] = useState({
    name: '',
    email: '',
    bio: '',
    nationality: '',
    birthYear: '',
  })
  const [saving, setSaving] = useState(false)

  async function loadAll() {
    setLoading(true)
    try {
      const [aRes, sRes, bRes] = await Promise.all([
        fetch(`/api/authors/${id}`, { cache: 'no-store' }),
        fetch(`/api/authors/${id}/stats`, { cache: 'no-store' }),
        fetch(`/api/authors/${id}/books`, { cache: 'no-store' }),
      ])

      const a = await aRes.json()
      const s = await sRes.json()
      const b = await bRes.json()

      setAuthor(a)
      setStats(s)
      setBooks(b?.books || [])

      setForm({
        name: a?.name || '',
        email: a?.email || '',
        bio: a?.bio || '',
        nationality: a?.nationality || '',
        birthYear: a?.birthYear ? String(a.birthYear) : '',
      })
    } catch (error) {
      console.error(error)
      alert('No se pudo cargar la información del autor')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAll()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  async function saveAuthor(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch(`/api/authors/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          birthYear: form.birthYear || null,
        }),
      })

      if (!res.ok) {
        const err = await res.json()
        throw new Error(err?.error || 'No se pudo actualizar')
      }

      loadAll()
    } catch (error: any) {
      alert(error.message)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white text-black">
        <header className="border-b border-neutral-200">
          <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="h-5 w-40 bg-neutral-100 rounded animate-pulse" />
            <div className="h-8 w-24 bg-neutral-100 rounded-full animate-pulse" />
          </div>
        </header>
        <main className="max-w-5xl mx-auto px-6 py-8 space-y-4">
          <div className="h-32 bg-neutral-100 rounded-xl animate-pulse" />
          <div className="h-40 bg-neutral-100 rounded-xl animate-pulse" />
          <div className="h-40 bg-neutral-100 rounded-xl animate-pulse" />
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-white text-black">
      {/* Header */}
      <header className="border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-[10px] uppercase tracking-wide text-neutral-500">
              Autor
            </p>
            <h1 className="text-xl font-semibold tracking-tight">
              {author?.name || 'Detalle de autor'}
            </h1>
            <p className="text-xs text-neutral-500">
              Edita la información del autor y revisa sus libros asociados.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => router.push('/')}
              className="text-xs border border-black px-3 py-1.5 rounded-full hover:bg-black hover:text-white transition-colors"
            >
              ← Volver al dashboard
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Perfil + stats */}
        <section className="grid gap-6 md:grid-cols-[minmax(0,1.7fr)_minmax(220px,1fr)] items-start">
          {/* Formulario */}
          <div className="border border-neutral-200 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium">Información del autor</h2>
              <span className="text-[10px] text-neutral-400">
                Actualiza y guarda los cambios.
              </span>
            </div>
            <form
              onSubmit={saveAuthor}
              className="mt-2 grid gap-3 md:grid-cols-2"
            >
              <div className="md:col-span-2">
                <label className="text-[10px] text-neutral-500 uppercase tracking-wide">
                  Nombre completo
                </label>
                <input
                  className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
                  value={form.name}
                  onChange={e =>
                    setForm(s => ({ ...s, name: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="text-[10px] text-neutral-500 uppercase tracking-wide">
                  Correo electrónico
                </label>
                <input
                  type="email"
                  className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
                  value={form.email}
                  onChange={e =>
                    setForm(s => ({ ...s, email: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="text-[10px] text-neutral-500 uppercase tracking-wide">
                  Nacionalidad
                </label>
                <input
                  className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
                  value={form.nationality}
                  onChange={e =>
                    setForm(s => ({ ...s, nationality: e.target.value }))
                  }
                />
              </div>

              <div>
                <label className="text-[10px] text-neutral-500 uppercase tracking-wide">
                  Año de nacimiento
                </label>
                <input
                  className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
                  value={form.birthYear}
                  onChange={e =>
                    setForm(s => ({ ...s, birthYear: e.target.value }))
                  }
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] text-neutral-500 uppercase tracking-wide">
                  Biografía
                </label>
                <textarea
                  rows={3}
                  className="mt-1 w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none resize-none focus:border-black"
                  value={form.bio}
                  onChange={e =>
                    setForm(s => ({ ...s, bio: e.target.value }))
                  }
                />
              </div>

              <div className="md:col-span-2 flex justify-end">
                <button
                  disabled={saving}
                  className="bg-black text-white text-xs rounded-lg py-2 px-4 hover:bg-neutral-900 transition-colors disabled:opacity-60"
                >
                  {saving ? 'Guardando…' : 'Guardar cambios'}
                </button>
              </div>
            </form>
          </div>

          {/* Stats */}
          <div className="space-y-4">
            <div className="border border-neutral-200 rounded-xl p-4 space-y-2">
              <h3 className="text-xs font-medium text-neutral-600">
                Resumen
              </h3>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="border border-neutral-200 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-neutral-500 uppercase tracking-wide">
                    Libros
                  </div>
                  <div className="text-lg font-semibold">
                    {stats?.totalBooks ?? 0}
                  </div>
                </div>
                <div className="border border-neutral-200 rounded-lg px-3 py-2">
                  <div className="text-[10px] text-neutral-500 uppercase tracking-wide">
                    Prom. páginas
                  </div>
                  <div className="text-lg font-semibold">
                    {stats?.averagePages || 0}
                  </div>
                </div>
              </div>
              <p className="text-[10px] text-neutral-500">
                Géneros:{' '}
                {stats?.genres?.length
                  ? stats.genres.slice(0, 3).join(' / ')
                  : 'Sin registro'}
              </p>
            </div>

            <div className="border border-neutral-200 rounded-xl p-4 space-y-1.5 text-[10px] text-neutral-700">
              <h3 className="text-xs font-medium text-neutral-600 mb-1">
                Línea de tiempo
              </h3>
              <p>
                <span className="font-semibold">Primer libro:</span>{' '}
                {stats?.firstBook
                  ? `${stats.firstBook.title} (${stats.firstBook.year ?? '—'})`
                  : 'Sin datos'}
              </p>
              <p>
                <span className="font-semibold">Último libro:</span>{' '}
                {stats?.latestBook
                  ? `${stats.latestBook.title} (${stats.latestBook.year ?? '—'})`
                  : 'Sin datos'}
              </p>
              <p>
                <span className="font-semibold">Más extenso:</span>{' '}
                {stats?.longestBook
                  ? `${stats.longestBook.title} (${stats.longestBook.pages} págs.)`
                  : 'Sin datos'}
              </p>
              <p>
                <span className="font-semibold">Más corto:</span>{' '}
                {stats?.shortestBook
                  ? `${stats.shortestBook.title} (${stats.shortestBook.pages} págs.)`
                  : 'Sin datos'}
              </p>
            </div>
          </div>
        </section>

        {/* Libros */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-medium">Libros del autor</h2>
              <p className="text-xs text-neutral-500">
                Lista de libros asociados a este autor.
              </p>
            </div>
            <button
              onClick={() => router.push('/books')}
              className="text-xs border border-black px-3 py-1.5 rounded-full hover:bg-black hover:text-white transition-colors"
            >
              Gestionar libros
            </button>
          </div>

          {books.length === 0 ? (
            <div className="border border-dashed border-neutral-300 rounded-xl px-4 py-5 text-xs text-neutral-500 text-center">
              No hay libros registrados para este autor todavía.
            </div>
          ) : (
            <div className="border border-neutral-200 rounded-xl divide-y divide-neutral-200">
              {books.map((b, index) => (
                <div
                  key={b.id}
                  className="px-4 py-3 flex items-center justify-between gap-4 text-xs"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 h-5 w-5 flex items-center justify-center text-[9px] rounded-full border border-neutral-300 text-neutral-500">
                      {index + 1}
                    </span>
                    <div>
                      <div className="text-sm font-medium">
                        {b.title}
                      </div>
                      <div className="text-[10px] text-neutral-600 mt-0.5">
                        {b.genre || 'Sin género'} ·{' '}
                        {b.publishedYear ?? 'Año desconocido'} ·{' '}
                        {typeof b.pages === 'number'
                          ? `${b.pages} págs.`
                          : 'Páginas no registradas'}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => router.push('/books')}
                    className="text-[10px] text-neutral-700 hover:underline underline-offset-2"
                  >
                    Editar en módulo Libros →
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

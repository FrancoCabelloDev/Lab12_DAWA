'use client'

import { useEffect, useMemo, useState } from 'react'

type Author = {
  id: string
  name: string
  email: string
  bio?: string | null
  nationality?: string | null
  birthYear?: number | null
  _count?: { books: number }
}

export default function DashboardPage() {
  const [authors, setAuthors] = useState<Author[]>([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    bio: '',
    nationality: '',
    birthYear: '',
  })

  const totalBooks = useMemo(
    () => authors.reduce((acc, a) => acc + (a._count?.books ?? 0), 0),
    [authors]
  )

  async function loadAuthors() {
    setLoading(true)
    try {
      const res = await fetch('/api/authors', { cache: 'no-store' })
      if (!res.ok) throw new Error('Error al obtener autores')
      const data = await res.json()
      setAuthors(data || [])
    } catch (err) {
      console.error(err)
      alert('No se pudieron cargar los autores')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAuthors()
  }, [])

  async function createAuthor(e: React.FormEvent) {
    e.preventDefault()
    setCreating(true)
    try {
      const res = await fetch('/api/authors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          birthYear: form.birthYear || null,
        }),
      })
      if (!res.ok) {
        const err = await res.json()
        throw new Error(err?.error || 'Error al crear autor')
      }
      setForm({
        name: '',
        email: '',
        bio: '',
        nationality: '',
        birthYear: '',
      })
      loadAuthors()
    } catch (err: any) {
      alert(err.message)
    } finally {
      setCreating(false)
    }
  }

  async function deleteAuthor(id: string) {
    if (!confirm('¿Eliminar autor?')) return
    try {
      const res = await fetch(`/api/authors/${id}`, { method: 'DELETE' })
      if (res.ok) loadAuthors()
      else alert('No se pudo eliminar el autor')
    } catch {
      alert('Error al eliminar autor')
    }
  }

  return (
    <div className="min-h-screen bg-white text-black">
      <header className="border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold tracking-tight">
              Dashboard de autores
            </h1>
            <p className="text-xs text-neutral-500">
              Gestión simple de autores y sus libros.
            </p>
          </div>
          <a
            href="/books"
            className="text-xs border border-black px-3 py-1.5 rounded-full hover:bg-black hover:text-white transition-colors"
          >
            Ver libros
          </a>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8 space-y-8">
        {/* Estadísticas */}
        <section className="grid grid-cols-2 max-w-md gap-3">
          <div className="border border-neutral-200 rounded-xl px-3 py-3">
            <div className="text-[10px] uppercase text-neutral-500 tracking-wide">
              Autores
            </div>
            <div className="text-2xl font-semibold leading-snug">
              {authors.length}
            </div>
          </div>
          <div className="border border-neutral-200 rounded-xl px-3 py-3">
            <div className="text-[10px] uppercase text-neutral-500 tracking-wide">
              Libros totales
            </div>
            <div className="text-2xl font-semibold leading-snug">
              {totalBooks}
            </div>
          </div>
        </section>

        {/* Formulario crear autor */}
        <section className="border border-neutral-200 rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">Nuevo autor</h2>
            <span className="text-[10px] text-neutral-400">
              Campos mínimos: nombre y correo.
            </span>
          </div>
          <form
            onSubmit={createAuthor}
            className="grid gap-3 md:grid-cols-2"
          >
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Nombre"
              value={form.name}
              onChange={e => setForm(s => ({ ...s, name: e.target.value }))}
              required
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Correo"
              value={form.email}
              onChange={e => setForm(s => ({ ...s, email: e.target.value }))}
              required
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm md:col-span-2 outline-none focus:border-black"
              placeholder="Biografía (opcional)"
              value={form.bio}
              onChange={e => setForm(s => ({ ...s, bio: e.target.value }))}
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Nacionalidad (opcional)"
              value={form.nationality}
              onChange={e =>
                setForm(s => ({ ...s, nationality: e.target.value }))
              }
            />
            <input
              className="border border-neutral-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-black"
              placeholder="Año de nacimiento (opcional)"
              value={form.birthYear}
              onChange={e =>
                setForm(s => ({ ...s, birthYear: e.target.value }))
              }
            />
            <button
              disabled={creating}
              className="md:col-span-2 bg-black text-white text-sm rounded-lg py-2 px-4 hover:bg-neutral-900 transition-colors disabled:opacity-60"
            >
              {creating ? 'Creando…' : 'Crear autor'}
            </button>
          </form>
        </section>

        {/* Listado autores */}
        <section className="border border-neutral-200 rounded-xl p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-medium">Autores registrados</h2>
            <span className="text-[10px] text-neutral-400">
              {authors.length === 0
                ? 'Sin autores aún'
                : `${authors.length} autor(es)`}
            </span>
          </div>

          {loading ? (
            <div className="text-xs text-neutral-500">
              Cargando autores...
            </div>
          ) : authors.length === 0 ? (
            <div className="text-xs text-neutral-500 py-4">
              No hay autores registrados. Crea el primero en el formulario anterior.
            </div>
          ) : (
            <ul className="divide-y divide-neutral-200">
              {authors.map(a => (
                <li
                  key={a.id}
                  className="py-3 flex flex-col gap-2 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-0.5">
                    <div className="text-sm font-medium">{a.name}</div>
                    <div className="text-xs text-neutral-600">
                      {a.email}
                    </div>
                    <div className="text-[10px] text-neutral-500">
                      Libros: {a._count?.books ?? 0}
                    </div>
                  </div>
                  <div className="flex gap-2 text-xs">
                    <a
                      href={`/authors/${a.id}`}
                      className="px-3 py-1 border border-neutral-300 rounded-full hover:bg-black hover:text-white transition-colors"
                    >
                      Ver / Editar
                    </a>
                    <button
                      onClick={() => deleteAuthor(a.id)}
                      className="px-3 py-1 border border-neutral-300 rounded-full text-red-600 hover:bg-red-600 hover:text-white transition-colors"
                    >
                      Eliminar
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  )
}

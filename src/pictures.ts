/// <reference types="vite/client" />
const modules = import.meta.glob('./pictograms/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<string, string>

const bySlug: Record<string, string> = {}
for (const path in modules) {
  const slug = path.slice(path.lastIndexOf('/') + 1, -'.webp'.length)
  bySlug[slug] = modules[path]
}

/** Local picture for a word id, or undefined when no honest picture exists. */
export function pictureFor(wordId: string): string | undefined {
  return bySlug[wordId.replace(/[^a-z0-9_-]/gi, '_')]
}

export const pictureCount = Object.keys(bySlug).length

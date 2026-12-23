import { useMemo, useState } from 'react'
import { useStore } from '../store'
import { CARD_BY_ID, CARD_VARIANT, TOPIC_BY_ID } from '../data'
import { Art } from './Art'
import { CardRow } from './Sheets'
import { NameSheet, ConfirmSheet } from './Sheets'

export function SavedTab() {
  const store = useStore()
  const [query, setQuery] = useState('')
  const folder = store.openFolderId ? store.state.folders.find((f) => f.id === store.openFolderId) : null

  if (folder) {
    return (
      <section id="p-saved" className="page">
        <button className="txtb" onClick={() => store.setOpenFolderId(null)}>
          All folders
        </button>
        <h1>{folder.name}</h1>
        {folder.items.length === 0 ? (
          <p>Nothing here yet. Tap Save on any card and pick this folder.</p>
        ) : (
          folder.items.map((id) => <CardRow key={id} cardId={id} />)
        )}
        <p style={{ marginTop: 20 }}>
          <button
            className="alt"
            onClick={() =>
              store.openSheet(
                <NameSheet
                  title="Rename folder"
                  label="Folder name"
                  initialValue={folder.name}
                  submitLabel="Save name"
                  onSubmit={(name) => store.renameFolder(folder.id, name)}
                />
              )
            }
          >
            Rename
          </button>{' '}
          <button
            className="bad"
            onClick={() =>
              store.openSheet(
                <ConfirmSheet
                  title="Delete this folder?"
                  body="The cards saved in it won't be deleted, just this folder."
                  confirmLabel="Delete folder"
                  onConfirm={() => store.deleteFolder(folder.id)}
                />
              )
            }
          >
            Delete folder
          </button>
        </p>
      </section>
    )
  }

  return <SavedOverview query={query} setQuery={setQuery} />
}

function SavedOverview({ query, setQuery }: { query: string; setQuery: (q: string) => void }) {
  const store = useStore()

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return null
    const savedIds = new Set(store.state.folders.flatMap((f) => f.items))
    return [...savedIds].filter((id) => {
      const card = CARD_BY_ID[id]
      if (!card) return false
      const topicName = TOPIC_BY_ID[card.topic]?.name ?? card.topic
      const haystack = `${card.title ?? ''} ${card.text} ${card.credit} ${topicName}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [query, store.state.folders])

  return (
    <section id="p-saved" className="page">
      <div className="top">
        <h1>Saved</h1>
        <button
          className="go"
          onClick={() =>
            store.openSheet(
              <NameSheet
                title="New folder"
                label="Folder name"
                submitLabel="Create folder"
                onSubmit={(name) => store.createFolder(name)}
              />
            )
          }
        >
          New folder
        </button>
      </div>
      <input
        type="search"
        placeholder="Search saved ideas"
        aria-label="Search saved ideas"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />
      <div style={{ marginTop: 20 }}>
        {searchResults ? (
          searchResults.length ? (
            searchResults.map((id) => <CardRow key={id} cardId={id} />)
          ) : (
            <p>No saved ideas match that.</p>
          )
        ) : store.state.folders.length ? (
          <div id="folders">
            {store.state.folders.map((f) => (
              <button key={f.id} onClick={() => store.setOpenFolderId(f.id)}>
                <div className="cov">
                  {f.items.length === 0 && <i />}
                  {f.items
                    .slice(-3)
                    .reverse()
                    .map((id) => {
                      const card = CARD_BY_ID[id]
                      return card ? <Art key={id} topicId={card.topic} variant={CARD_VARIANT[id] ?? 0} /> : null
                    })}
                </div>
                <b>{f.name}</b>
                <span>{f.items.length} saved</span>
              </button>
            ))}
          </div>
        ) : (
          <p>No folders yet. Make one to start saving.</p>
        )}
      </div>
    </section>
  )
}

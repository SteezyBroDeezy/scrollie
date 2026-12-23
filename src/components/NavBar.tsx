import { useStore } from '../store'
import { Icon } from '../icons'

const TABS = [
  { id: 'feed', label: 'Feed', icon: 'feed' },
  { id: 'saved', label: 'Saved', icon: 'save' },
  { id: 'you', label: 'You', icon: 'you' },
] as const

export function NavBar() {
  const store = useStore()
  return (
    <nav aria-label="Main">
      {TABS.map((t) => (
        <button
          key={t.id}
          aria-current={store.tab === t.id ? 'page' : undefined}
          onClick={() => {
            if (t.id === 'saved') store.setOpenFolderId(null)
            store.setTab(t.id)
          }}
        >
          <Icon name={t.icon} />
          {t.label}
        </button>
      ))}
    </nav>
  )
}

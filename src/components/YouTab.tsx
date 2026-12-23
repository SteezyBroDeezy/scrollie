import { useStore } from '../store'
import { TOPIC_GROUPS, CARD_BY_ID } from '../data'
import { computeTaste } from '../rank'
import { useInstallPrompt } from '../useInstallPrompt'
import { InfoSheet, ConfirmSheet } from './Sheets'
import { Art } from './Art'
import {
  SignUpSheet,
  SignInSheet,
  ChangeNameSheet,
  ChangeEmailSheet,
  ChangePasswordSheet,
  DeleteAccountSheet,
} from './AccountSheets'

export function YouTab() {
  const store = useStore()
  const { groupScore } = computeTaste(store.state)
  const install = useInstallPrompt()
  const heroCard = CARD_BY_ID['sc1']

  function toggleTopic(topicId: string) {
    const muted = store.state.mutedTopics.includes(topicId)
    store.setTopicMuted(topicId, !muted)
  }

  function toggleGroup(group: string, topicIds: string[]) {
    const anyMuted = topicIds.some((id) => store.state.mutedTopics.includes(id))
    // If any are dropped, "Follow all" should bring them all back; otherwise "Drop all".
    store.setTopicsMuted(topicIds, !anyMuted)
  }

  return (
    <section id="p-you" className="page">
      <h1>{store.user && store.state.name ? `Hi, ${store.state.name}` : 'You'}</h1>

      {!store.user && store.authLoaded && (
        <div className="hero">
          {heroCard && <Art topicId={heroCard.topic} variant={0} />}
          <div>
            <h2>Keep your folders on every device</h2>
            <p>A free account saves your likes and folders.</p>
            <button className="go wide" onClick={() => store.openSheet(<SignUpSheet />)}>
              Create free account
            </button>
            <button className="txtb wide" onClick={() => store.openSheet(<SignInSheet />)}>
              I already have an account
            </button>
          </div>
        </div>
      )}

      <h3>Topics you follow</h3>
      <p className="note">Tap a topic to follow it or drop it.</p>
      {Object.entries(TOPIC_GROUPS).map(([group, topics]) => {
        const ids = topics.map((t) => t.id)
        const anyMuted = ids.some((id) => store.state.mutedTopics.includes(id))
        return (
          <div key={group}>
            <div className="top gh">
              <b>{group}</b>
              <button className="txtb" onClick={() => toggleGroup(group, ids)}>
                {anyMuted ? 'Follow all' : 'Drop all'}
              </button>
            </div>
            <div className="chips">
              {topics.map((topic) => {
                const on = !store.state.mutedTopics.includes(topic.id)
                return (
                  <button
                    key={topic.id}
                    aria-pressed={on}
                    style={on ? { background: topic.card, color: topic.text } : undefined}
                    onClick={() => toggleTopic(topic.id)}
                  >
                    {topic.name}
                  </button>
                )
              })}
            </div>
          </div>
        )
      })}

      <h3>What your feed is learning</h3>
      <p className="note">Likes and saves fill a bar. "Not for me" drains it.</p>
      {Object.keys(TOPIC_GROUPS).map((group) => (
        <div className="bar" key={group}>
          <span>{group}</span>
          <i>
            <u
              style={{
                width: `${Math.max(5, Math.min(100, 50 + (groupScore[group] ?? 0) * 12))}%`,
                background: 'var(--blue)',
              }}
            />
          </i>
        </div>
      ))}
      <button className="txtb" onClick={() => store.resetReactions()}>
        Reset likes and dislikes
      </button>

      <h3>Reading</h3>
      <label className="f" htmlFor="size">
        Text size
      </label>
      <input
        type="range"
        id="size"
        min={0.9}
        max={1.15}
        step={0.05}
        value={store.state.textSize}
        onChange={(e) => store.setTextSize(Number(e.target.value))}
      />

      {store.user && (
        <>
          <h3>Account</h3>
          <button className="row" onClick={() => store.openSheet(<ChangeNameSheet />)}>
            <span>
              Name
              <em>{store.state.name || 'Not set'}</em>
            </span>
          </button>
          <button className="row" onClick={() => store.openSheet(<ChangeEmailSheet />)}>
            <span>
              Email
              <em>{store.user.email}</em>
            </span>
          </button>
          <button className="row" onClick={() => store.openSheet(<ChangePasswordSheet />)}>
            <span>
              Change password
              <em>We email you a link</em>
            </span>
          </button>
          <button
            className="row"
            onClick={() =>
              store.openSheet(
                <ConfirmSheet
                  title="Sign out?"
                  body="Your folders and likes stay saved in your account for next time."
                  confirmLabel="Sign out"
                  onConfirm={() => store.signOutUser()}
                />
              )
            }
          >
            <span>Sign out</span>
          </button>
          <button className="row bad" onClick={() => store.openSheet(<DeleteAccountSheet />)}>
            <span>Delete account</span>
          </button>
        </>
      )}

      {!install.installed && (
        <button
          className="row"
          onClick={async () => {
            if (install.canPrompt) {
              await install.promptInstall()
            } else {
              store.openSheet(
                <InfoSheet
                  title="Add to home screen"
                  body={
                    'On Android, open this page in Chrome, tap the ⋮ menu in the top right, then "Add to home screen" or "Install app". It gets its own icon and opens full screen, and previously loaded cards work offline.'
                  }
                />
              )
            }
          }}
        >
          <span>{install.canPrompt ? 'Install Scrollie' : 'Add to home screen'}</span>
        </button>
      )}

      <p className="note" style={{ marginTop: 24 }}>
        The cards are samples for now — real content comes in a later stage.{' '}
        {store.user ? 'Your likes and folders are synced to your account.' : 'Your taps stay on this device until you sign up.'}
      </p>
    </section>
  )
}

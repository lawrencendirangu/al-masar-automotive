import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useInventory } from '../../data/useInventory.js'

function DealerListPage() {
  const { dealers, deleteRecord, salesListings } = useInventory()
  const [actionError, setActionError] = useState('')

  const handleDelete = async (dealer) => {
    setActionError('')
    const linkedListings = salesListings.filter(
      (listing) => listing.dealerId === dealer.id,
    )
    if (linkedListings.length > 0) {
      setActionError(
        'This dealer is attributed to one or more sale listings. Reassign or remove those listings before deleting the dealer.',
      )
      return
    }

    if (
      window.confirm(
        `Delete ${dealer.name}? This cannot be undone in this browser.`,
      )
    ) {
      try {
        await deleteRecord('dealers', dealer.id)
      } catch (error) {
        setActionError(error.message)
      }
    }
  }

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>Dealers</h1>
          <p>Attribute independently owned sale listings to their dealer.</p>
        </div>
        <Link className="admin-button" to="/admin/dealers/new">
          Add dealer
        </Link>
      </header>

      {dealers.length === 0 ? (
        <section className="admin-empty-state">
          <h2>No independent dealers yet</h2>
          <p>
            Add a dealer record when you are ready to attribute a sales listing.
            No dealer identities are preloaded.
          </p>
          <Link className="admin-button" to="/admin/dealers/new">
            Add dealer
          </Link>
        </section>
      ) : (
        <section aria-label="Independent dealers" className="admin-panel">
          {actionError && (
            <p className="admin-form-error admin-inline-error" role="alert">
              {actionError}
            </p>
          )}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Dealer / owner</th>
                  <th scope="col">Email</th>
                  <th scope="col">Phone</th>
                  <th scope="col">Attributed listings</th>
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {dealers.map((dealer) => (
                  <tr key={dealer.id}>
                    <td>
                      {dealer.name}
                    </td>
                    <td>{dealer.email || '—'}</td>
                    <td>{dealer.phone || '—'}</td>
                    <td>
                      {
                        salesListings.filter(
                          (listing) => listing.dealerId === dealer.id,
                        ).length
                      }
                    </td>
                    <td>
                      <div className="admin-table__actions">
                        <Link to={`/admin/dealers/${dealer.id}/edit`}>Edit</Link>
                        <button
                          className="admin-inline-button"
                          onClick={() => handleDelete(dealer)}
                          type="button"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

function DealerFormPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { dealers, saveRecord } = useInventory()
  const existing = dealers.find((dealer) => dealer.id === id)
  const [form, setForm] = useState(() => ({
    name: existing?.name ?? '',
    email: existing?.email ?? '',
    phone: existing?.phone ?? '',
  }))
  const [error, setError] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (id && !existing) {
      setError('This dealer record no longer exists.')
      return
    }
    setIsSaving(true)
    try {
      await saveRecord('dealers', { ...form, ...(existing ? { id } : {}) })
      navigate('/admin/dealers')
    } catch (saveError) {
      setError(saveError.message)
    } finally {
      setIsSaving(false)
    }
  }

  if (id && !existing) {
    return (
      <section className="admin-empty-state">
        <h1>Dealer not found</h1>
        <p>This record may have been removed from the workspace.</p>
        <Link className="admin-button" to="/admin/dealers">
          Back to dealers
        </Link>
      </section>
    )
  }

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>{id ? 'Edit dealer' : 'Add independent dealer'}</h1>
          <p>Keep dealer attribution clear on every sales listing.</p>
        </div>
      </header>

      <form className="admin-panel" onSubmit={handleSubmit}>
        <div className="admin-panel__header">
          <h2>Dealer details</h2>
        </div>
        <div className="admin-panel__body">
          <div className="admin-field-grid">
            <div className="admin-field">
              <label htmlFor="dealer-name">Dealer / owner name</label>
              <input
                autoComplete="organization"
                className="admin-input"
                id="dealer-name"
                onChange={(event) =>
                  setForm((current) => ({ ...current, name: event.target.value }))
                }
                required
                value={form.name}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="dealer-email">Email (optional)</label>
              <input
                autoComplete="email"
                className="admin-input"
                id="dealer-email"
                onChange={(event) =>
                  setForm((current) => ({ ...current, email: event.target.value }))
                }
                type="email"
                value={form.email}
              />
            </div>
            <div className="admin-field">
              <label htmlFor="dealer-phone">Phone (optional)</label>
              <input
                autoComplete="tel"
                className="admin-input"
                id="dealer-phone"
                onChange={(event) =>
                  setForm((current) => ({ ...current, phone: event.target.value }))
                }
                type="tel"
                value={form.phone}
              />
            </div>
          </div>
          {error && <p className="admin-form-error" role="alert">{error}</p>}
          <div className="admin-form-actions">
            <button className="admin-button" disabled={isSaving} type="submit">
              {isSaving ? 'Saving…' : 'Save dealer'}
            </button>
            <Link className="admin-button admin-button--secondary" to="/admin/dealers">
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </>
  )
}

export { DealerFormPage, DealerListPage }

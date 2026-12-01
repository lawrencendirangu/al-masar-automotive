import { Link } from 'react-router-dom'
import { useState } from 'react'
import { useInventory } from '../../data/useInventory.js'
import { formatKsh } from '../../lib/format.js'

function InventoryListPage({ type }) {
  const { dealers, deleteRecord, rentalFleet, salesListings, updateRecord } =
    useInventory()
  const [actionError, setActionError] = useState('')
  const isSales = type === 'sales'
  const collection = isSales ? 'salesListings' : 'rentalFleet'
  const records = isSales ? salesListings : rentalFleet
  const title = isSales ? 'Vehicle sales' : 'Rental fleet'
  const newPath = isSales ? '/admin/sales/new' : '/admin/rentals/new'
  const detailBasePath = isSales ? '/admin/sales' : '/admin/rentals'

  const handleStatusChange = async (recordId, updates) => {
    setActionError('')
    try {
      await updateRecord(collection, recordId, updates)
    } catch (error) {
      setActionError(error.message)
    }
  }

  const handleDelete = async (record) => {
    const name = `${record.year} ${record.make} ${record.model}`
    if (window.confirm(`Delete ${name}? This cannot be undone in this browser.`)) {
      try {
        await deleteRecord(collection, record.id)
      } catch (error) {
        setActionError(error.message)
      }
    }
  }

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>{title}</h1>
          <p>
            {isSales
              ? 'Manage Al Masar and independent dealer sale listings.'
              : 'Manage rental vehicles and availability independently from sales.'}
          </p>
        </div>
        <Link className="admin-button" to={newPath}>
          Add vehicle
        </Link>
      </header>

      {records.length === 0 ? (
        <section className="admin-empty-state">
          <h2>No {isSales ? 'sales listings' : 'rental vehicles'} yet</h2>
          <p>
            Add your first vehicle listing. A photograph is required before
            publishing a vehicle.
          </p>
          <Link className="admin-button" to={newPath}>
            Add vehicle
          </Link>
        </section>
      ) : (
        <section aria-label={`${title} records`} className="admin-panel">
          {actionError && (
            <p className="admin-form-error admin-inline-error" role="alert">
              {actionError}
            </p>
          )}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th scope="col">Vehicle</th>
                  {isSales ? (
                    <>
                      <th scope="col">Seller</th>
                      <th scope="col">Price</th>
                      <th scope="col">Listing status</th>
                    </>
                  ) : (
                    <>
                      <th scope="col">Registration</th>
                      <th scope="col">Daily rate</th>
                      <th scope="col">Publication</th>
                      <th scope="col">Availability</th>
                    </>
                  )}
                  <th scope="col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {records.map((record) => {
                  const name = `${record.year} ${record.make} ${record.model}`
                  const dealer = dealers.find(
                    (item) => item.id === record.dealerId,
                  )

                  return (
                    <tr key={record.id}>
                      <td>
                        <div className="admin-vehicle-cell">
                          <Link
                            aria-label={`View ${name} details`}
                            className="admin-vehicle-thumb"
                            to={`${detailBasePath}/${record.id}`}
                          >
                            {record.images?.[0]?.src ? (
                              <img
                                alt=""
                                src={record.images[0].src}
                              />
                            ) : (
                              <span aria-hidden="true">No photo</span>
                            )}
                          </Link>
                          <Link to={`${detailBasePath}/${record.id}`}>{name}</Link>
                        </div>
                      </td>
                      {isSales ? (
                        <>
                          <td>
                            {record.ownerType === 'dealer'
                              ? dealer?.name ?? 'Dealer not assigned'
                              : 'Al Masar'}
                          </td>
                          <td>{formatKsh(record.priceKES)}</td>
                          <td>
                            <select
                              aria-label={`Listing status for ${name}`}
                              className="admin-select admin-select--table"
                              onChange={(event) =>
                                handleStatusChange(record.id, {
                                  status: event.target.value,
                                })
                              }
                              value={record.status}
                            >
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                              <option value="sold">Sold</option>
                            </select>
                          </td>
                        </>
                      ) : (
                        <>
                          <td>{record.registrationNumber}</td>
                          <td>{formatKsh(record.dailyRateKES)}</td>
                          <td>
                            <select
                              aria-label={`Publication status for ${name}`}
                              className="admin-select admin-select--table"
                              onChange={(event) =>
                                handleStatusChange(record.id, {
                                  publicationStatus: event.target.value,
                                })
                              }
                              value={record.publicationStatus}
                            >
                              <option value="draft">Draft</option>
                              <option value="published">Published</option>
                            </select>
                          </td>
                          <td>
                            <select
                              aria-label={`Availability for ${name}`}
                              className="admin-select admin-select--table"
                              onChange={(event) =>
                                handleStatusChange(record.id, {
                                  availabilityStatus: event.target.value,
                                })
                              }
                              value={record.availabilityStatus}
                            >
                              <option value="available">Available</option>
                              <option value="booked">Booked</option>
                              <option value="maintenance">Maintenance</option>
                            </select>
                          </td>
                        </>
                      )}
                      <td>
                        <div className="admin-table__actions">
                          <Link to={`${detailBasePath}/${record.id}`}>View</Link>
                          <Link to={`${detailBasePath}/${record.id}/edit`}>Edit</Link>
                          <button
                            className="admin-inline-button"
                            onClick={() => handleDelete(record)}
                            type="button"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  )
}

export default InventoryListPage

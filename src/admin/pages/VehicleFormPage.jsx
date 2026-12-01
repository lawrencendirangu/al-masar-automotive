import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useInventory } from '../../data/useInventory.js'

const MAX_IMAGES = 8
const MAX_IMAGE_SIZE = 1.5 * 1024 * 1024

const emptySalesForm = {
  make: '',
  model: '',
  year: '',
  priceKES: '',
  mileage: '',
  transmission: '',
  fuelType: '',
  bodyType: '',
  colour: '',
  condition: '',
  description: '',
  ownerType: '',
  dealerId: '',
  status: 'draft',
  images: [],
}

const emptyRentalForm = {
  make: '',
  model: '',
  year: '',
  registrationNumber: '',
  dailyRateKES: '',
  weeklyRateKES: '',
  monthlyRateKES: '',
  description: '',
  availabilityStatus: '',
  publicationStatus: 'draft',
  images: [],
}

function TextField({
  form,
  label,
  name,
  onChange,
  required = false,
  type = 'text',
  min,
  step,
}) {
  return (
    <div className="admin-field">
      <label htmlFor={`vehicle-${name}`}>{label}</label>
      <input
        className="admin-input"
        id={`vehicle-${name}`}
        min={min}
        name={name}
        onChange={onChange}
        required={required}
        step={step}
        type={type}
        value={form[name] ?? ''}
      />
    </div>
  )
}

function SelectField({ form, label, name, onChange, options, required = false }) {
  return (
    <div className="admin-field">
      <label htmlFor={`vehicle-${name}`}>{label}</label>
      <select
        className="admin-select"
        id={`vehicle-${name}`}
        name={name}
        onChange={onChange}
        required={required}
        value={form[name] ?? ''}
      >
        <option value="">Select {label.toLowerCase()}</option>
        {options.map(([value, optionLabel]) => (
          <option key={value} value={value}>
            {optionLabel}
          </option>
        ))}
      </select>
    </div>
  )
}

function readImageFile(file) {
  if (!file.type.startsWith('image/')) {
    return Promise.reject(new Error(`${file.name} is not an image file.`))
  }
  if (file.size > MAX_IMAGE_SIZE) {
    return Promise.reject(
      new Error(`${file.name} is over the 1.5 MB upload limit.`),
    )
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`))
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error(`Could not process ${file.name} as an image.`))
        return
      }

      resolve({
        id: crypto.randomUUID(),
        src: reader.result,
        alt: file.name,
        name: file.name,
        objectPosition: 'center 58%',
      })
    }
    reader.readAsDataURL(file)
  })
}

function VehicleFormContent({ id, type }) {
  const navigate = useNavigate()
  const {
    dealers,
    rentalFleet,
    salesListings,
    saveRecord,
  } = useInventory()
  const isSales = type === 'sales'
  const collection = isSales ? 'salesListings' : 'rentalFleet'
  const records = isSales ? salesListings : rentalFleet
  const existing = records.find((record) => record.id === id)
  const [form, setForm] = useState(() => ({
    ...(isSales ? emptySalesForm : emptyRentalForm),
    ...(existing ?? {}),
  }))
  const [formError, setFormError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const listPath = isSales ? '/admin/sales' : '/admin/rentals'

  const updateField = (event) => {
    const { name, value } = event.target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const handleImages = async (event) => {
    const files = Array.from(event.target.files ?? [])
    if (form.images.length + files.length > MAX_IMAGES) {
      setFormError(`A vehicle can have up to ${MAX_IMAGES} photographs.`)
      event.target.value = ''
      return
    }

    try {
      const newImages = await Promise.all(files.map(readImageFile))
      setForm((current) => ({
        ...current,
        images: [...current.images, ...newImages],
      }))
      setFormError('')
    } catch (error) {
      setFormError(error.message)
    } finally {
      event.target.value = ''
    }
  }

  const removeImage = (imageId) => {
    setForm((current) => ({
      ...current,
      images: current.images.filter((image) => image.id !== imageId),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setFormError('')

    if (id && !existing) {
      setFormError('This vehicle record no longer exists.')
      return
    }
    if (form.images.length === 0 && (isSales ? form.status : form.publicationStatus) === 'published') {
      setFormError('Add at least one vehicle photo before publishing.')
      return
    }
    if (isSales && form.ownerType === 'dealer' && !form.dealerId) {
      setFormError('Choose the independent dealer for this listing.')
      return
    }

    setIsSaving(true)
    const payload = {
      ...form,
      year: Number(form.year),
      images: form.images,
    }

    if (isSales) {
      payload.priceKES =
        form.priceKES === '' || form.priceKES == null
          ? null
          : Number(form.priceKES)
      payload.mileage =
        form.mileage === '' || form.mileage == null
          ? null
          : Number(form.mileage)
    } else {
      payload.dailyRateKES =
        form.dailyRateKES === '' || form.dailyRateKES == null
          ? null
          : Number(form.dailyRateKES)
      payload.weeklyRateKES =
        form.weeklyRateKES === '' ? null : Number(form.weeklyRateKES)
      payload.monthlyRateKES =
        form.monthlyRateKES === '' ? null : Number(form.monthlyRateKES)
    }

    try {
      await saveRecord(collection, payload)
      navigate(listPath)
    } catch (error) {
      setFormError(error.message)
    } finally {
      setIsSaving(false)
    }
  }

  if (id && !existing) {
    return (
      <section className="admin-empty-state">
        <h1>Vehicle not found</h1>
        <p>This record may have been removed from the inventory.</p>
        <Link className="admin-button" to={listPath}>
          Back to {isSales ? 'sales' : 'rentals'}
        </Link>
      </section>
    )
  }

  const pageTitle = `${id ? 'Edit' : 'Add'} ${isSales ? 'sales listing' : 'rental vehicle'}`

  return (
    <>
      <header className="admin-page-header">
        <div>
          <h1>{pageTitle}</h1>
          <p>
            {isSales
              ? 'Sale listings are separate from rental fleet records.'
              : 'Availability and publication status are managed independently.'}
          </p>
        </div>
      </header>

      <form className="admin-panel" onSubmit={handleSubmit}>
        <div className="admin-panel__header">
          <h2>Vehicle information</h2>
        </div>
        <div className="admin-panel__body">
          <div className="admin-field-grid">
            <TextField
              form={form}
              label="Make"
              name="make"
              onChange={updateField}
              required
            />
            <TextField
              form={form}
              label="Model"
              name="model"
              onChange={updateField}
              required
            />
            <TextField
              form={form}
              label="Year"
              min="1900"
              name="year"
              onChange={updateField}
              required
              type="number"
            />

            {isSales ? (
              <>
                <TextField
                  form={form}
                  label="Price (KES)"
                  min="0"
                  name="priceKES"
                  onChange={updateField}
                  step="1"
                  type="number"
                />
                <TextField
                  form={form}
                  label="Mileage (km)"
                  min="0"
                  name="mileage"
                  onChange={updateField}
                  step="1"
                  type="number"
                />
                <SelectField
                  form={form}
                  label="Transmission"
                  name="transmission"
                  onChange={updateField}
                  options={[
                    ['automatic', 'Automatic'],
                    ['manual', 'Manual'],
                    ['cvt', 'CVT'],
                    ['other', 'Other'],
                  ]}
                  required
                />
                <SelectField
                  form={form}
                  label="Fuel type"
                  name="fuelType"
                  onChange={updateField}
                  options={[
                    ['petrol', 'Petrol'],
                    ['diesel', 'Diesel'],
                    ['hybrid', 'Hybrid'],
                    ['electric', 'Electric'],
                    ['other', 'Other'],
                  ]}
                  required
                />
                <SelectField
                  form={form}
                  label="Body type"
                  name="bodyType"
                  onChange={updateField}
                  options={[
                    ['suv', 'SUV'],
                    ['sedan', 'Sedan'],
                    ['hatchback', 'Hatchback'],
                    ['pickup', 'Pickup'],
                    ['van', 'Van'],
                    ['wagon', 'Wagon'],
                    ['coupe', 'Coupe'],
                    ['other', 'Other'],
                  ]}
                  required
                />
                <TextField
                  form={form}
                  label="Colour"
                  name="colour"
                  onChange={updateField}
                />
                <SelectField
                  form={form}
                  label="Condition"
                  name="condition"
                  onChange={updateField}
                  options={[
                    ['new', 'New'],
                    ['used', 'Used'],
                  ]}
                  required
                />
                <SelectField
                  form={form}
                  label="Seller"
                  name="ownerType"
                  onChange={(event) => {
                    updateField(event)
                    if (event.target.value === 'al-masar') {
                      setForm((current) => ({ ...current, dealerId: '' }))
                    }
                  }}
                  options={[
                    ['al-masar', 'Al Masar'],
                    ['dealer', 'Independent dealer'],
                  ]}
                  required
                />
                {form.ownerType === 'dealer' && (
                  <div className="admin-field">
                    <label htmlFor="vehicle-dealerId">Independent dealer</label>
                    <select
                      className="admin-select"
                      id="vehicle-dealerId"
                      name="dealerId"
                      onChange={updateField}
                      required
                      value={form.dealerId}
                    >
                      <option value="">Select a dealer</option>
                      {dealers.map((dealer) => (
                        <option key={dealer.id} value={dealer.id}>
                          {dealer.name}
                        </option>
                      ))}
                    </select>
                    {dealers.length === 0 && (
                      <p className="admin-field__hint">
                        <Link to="/admin/dealers/new">Add an independent dealer first.</Link>
                      </p>
                    )}
                  </div>
                )}
                <SelectField
                  form={form}
                  label="Listing status"
                  name="status"
                  onChange={updateField}
                  options={[
                    ['draft', 'Draft'],
                    ['published', 'Published'],
                    ['sold', 'Sold'],
                  ]}
                  required
                />
              </>
            ) : (
              <>
                <TextField
                  form={form}
                  label="Registration number (optional)"
                  name="registrationNumber"
                  onChange={updateField}
                />
                <TextField
                  form={form}
                  label="Daily rate (KES)"
                  min="0"
                  name="dailyRateKES"
                  onChange={updateField}
                  step="1"
                  type="number"
                />
                <TextField
                  form={form}
                  label="Weekly rate (KES, optional)"
                  min="0"
                  name="weeklyRateKES"
                  onChange={updateField}
                  step="1"
                  type="number"
                />
                <TextField
                  form={form}
                  label="Monthly rate (KES, optional)"
                  min="0"
                  name="monthlyRateKES"
                  onChange={updateField}
                  step="1"
                  type="number"
                />
                <SelectField
                  form={form}
                  label="Availability status"
                  name="availabilityStatus"
                  onChange={updateField}
                  options={[
                    ['available', 'Available'],
                    ['booked', 'Booked'],
                    ['maintenance', 'Under maintenance'],
                  ]}
                  required
                />
                <SelectField
                  form={form}
                  label="Publication status"
                  name="publicationStatus"
                  onChange={updateField}
                  options={[
                    ['draft', 'Draft'],
                    ['published', 'Published'],
                  ]}
                  required
                />
              </>
            )}

            <div className="admin-field admin-field--wide">
              <label htmlFor="vehicle-description">Description</label>
              <textarea
                className="admin-textarea"
                id="vehicle-description"
                name="description"
                onChange={updateField}
                required
                value={form.description}
              />
            </div>

            <div className="admin-field admin-field--wide">
              <label htmlFor="vehicle-images">Vehicle photographs</label>
              <input
                accept="image/*"
                className="admin-input admin-input--file"
                id="vehicle-images"
                multiple
                onChange={handleImages}
                type="file"
              />
              <p className="admin-field__hint">
                Up to {MAX_IMAGES} images, 1.5 MB each. Uploaded photographs
                are saved in this browser's IndexedDB. Seed images remain in
                the local project assets.
              </p>
              {form.images.length > 0 && (
                <div className="admin-photo-list">
                  {form.images.map((image) => (
                    <div className="admin-photo" key={image.id ?? image.src}>
                      <img alt={image.alt} src={image.src} />
                      <button
                        aria-label={`Remove ${image.alt}`}
                        onClick={() => removeImage(image.id)}
                        type="button"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {formError && <p className="admin-form-error" role="alert">{formError}</p>}
          <div className="admin-form-actions">
            <button className="admin-button" disabled={isSaving} type="submit">
              {isSaving
                ? 'Saving…'
                : `Save ${isSales ? 'listing' : 'rental vehicle'}`}
            </button>
            <Link className="admin-button admin-button--secondary" to={listPath}>
              Cancel
            </Link>
          </div>
        </div>
      </form>
    </>
  )
}

function VehicleFormPage({ type }) {
  const { id } = useParams()
  return (
    <VehicleFormContent id={id} key={`${type}:${id ?? 'new'}`} type={type} />
  )
}

export default VehicleFormPage

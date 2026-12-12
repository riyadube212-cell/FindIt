
import { useState } from 'react'
import './ReportLost.css'

function ReportFound() {
  const [formData, setFormData] = useState({
    itemName: '',
    category: '',
    description: '',
    location: '',
    dateFound: ''
  })

  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    const { name, value } = e.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setMessage('')

    const user = JSON.parse(localStorage.getItem('user'))

    if (!user) {
      setMessage('Please login before submitting a report.')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://localhost:5000/api/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: user.id,
          itemName: formData.itemName,
          category: formData.category,
          description: formData.description,
          location: formData.location,
          itemDate: formData.dateFound,
          status: 'Found'
        })
      })

      const data = await response.json()

      if (!response.ok) {
        setMessage(data.message || 'Failed to submit report.')
        return
      }

      setMessage('Your found item report has been submitted successfully!')

      setFormData({
        itemName: '',
        category: '',
        description: '',
        location: '',
        dateFound: ''
      })

    } catch (error) {
      console.log(error)
      setMessage('Unable to connect to server.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="report-page">

      <div className="report-heading">
        <span>HELP REUNITE BELONGINGS</span>
        <h1>Report a Found Item</h1>
        <p>
          Found something that belongs to someone else?
          Share the details and help it find its owner.
        </p>
      </div>

      <div className="report-card">
        <form onSubmit={handleSubmit}>

          <div className="form-group">
            <label>Item Name</label>
            <input
              type="text"
              name="itemName"
              placeholder="e.g. Black Wireless Headphones"
              value={formData.itemName}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Category</label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              required
            >
              <option value="">Select a category</option>
              <option value="Electronics">Electronics</option>
              <option value="Personal Belongings">Personal Belongings</option>
              <option value="Documents">Documents</option>
              <option value="Accessories">Accessories</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              name="description"
              placeholder="Describe the item's colour, brand and identifying details..."
              value={formData.description}
              onChange={handleChange}
              rows="4"
              required
            />
          </div>

          <div className="form-group">
            <label>Found Location</label>
            <input
              type="text"
              name="location"
              placeholder="e.g. College Library"
              value={formData.location}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label>Date Found</label>
            <input
              type="date"
              name="dateFound"
              value={formData.dateFound}
              onChange={handleChange}
              max={new Date().toISOString().split('T')[0]}
              required
            />
          </div>

          <button
            type="submit"
            className="report-submit-btn"
            disabled={loading}
          >
            {loading ? 'Submitting...' : 'Submit Found Report →'}
          </button>

          {message && (
            <p className="success-message">{message}</p>
          )}

        </form>
      </div>
    </div>
  )
}

export default ReportFound


import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import './ItemDetails.css'

function ItemDetails() {
  const { id } = useParams()

  const [item, setItem] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')

  const [claimData, setClaimData] = useState({
    name: '',
    email: '',
    reason: ''
  })

  // Fetch selected item from MySQL
  useEffect(() => {
    const fetchItem = async () => {
      try {
        const response = await fetch(
          `http://localhost:5000/api/items/${id}`
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch item')
        }

        setItem(data)

      } catch (err) {
        console.log('Item details error:', err)
        setError(err.message || 'Unable to load item details.')
      } finally {
        setLoading(false)
      }
    }

    fetchItem()
  }, [id])

  // Handle form input changes
  function handleChange(e) {
    const { name, value } = e.target

    setClaimData({
      ...claimData,
      [name]: value
    })
  }

  // Submit claim to backend
  async function handleSubmit(e) {
    e.preventDefault()

    const loggedInUser = JSON.parse(
      localStorage.getItem('user')
    )

    if (!loggedInUser || !loggedInUser.id) {
      setMessage('Please login before submitting a claim.')
      return
    }

    if (!claimData.reason.trim()) {
      setMessage('Please enter a reason for claiming this item.')
      return
    }

    try {
      const response = await fetch(
        `http://localhost:5000/api/items/${id}/claims`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            userId: loggedInUser.id,
            reason: claimData.reason
          })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Claim submission failed')
      }

      setMessage(data.message)
      setShowForm(false)

      setClaimData({
        name: '',
        email: '',
        reason: ''
      })

    } catch (err) {
      console.log('Claim error:', err)
      setMessage(err.message || 'Unable to submit claim.')
    }
  }

  // Loading state
  if (loading) {
    return <div className="item-details-page">
      <p>Loading item details...</p>
    </div>
  }

  // Error state
  if (error) {
    return <div className="item-details-page">
      <p>{error}</p>
      <Link to="/items">Back to Browse Items</Link>
    </div>
  }

  // Item not found
  if (!item) {
    return <div className="item-details-page">
      <p>Item not found.</p>
      <Link to="/items">Back to Browse Items</Link>
    </div>
  }

  return (
    <div className="item-details-page">

      <div className="item-details-container">

        <Link to="/items" className="back-link">
          ← Back to Browse Items
        </Link>

        <div className="item-details-card">

          <div className="item-details-header">
            <span className={`item-badge ${item.status.toLowerCase()}`}>
              {item.status === 'Found' ? '🎒 Found Item' : '🔍 Lost Item'}
            </span>

            <h1>{item.name}</h1>

            <p>{item.description}</p>
          </div>

          <div className="item-details-info">

            <div>
              <strong>Category:</strong>
              <span>{item.category}</span>
            </div>

            <div>
              <strong>Location:</strong>
              <span>{item.location}</span>
            </div>

            <div>
              <strong>Date Reported:</strong>
              <span>
                {new Date(item.date).toLocaleDateString('en-IN')}
              </span>
            </div>

            <div>
              <strong>Item Status:</strong>
              <span>{item.item_status}</span>
            </div>

          </div>

          {message && (
            <p className="claim-message">{message}</p>
          )}

          {item.status === 'Found' &&
            item.item_status === 'Reported' && (

            <div className="claim-section">

              {!showForm ? (
                <button
                  type="button"
                  className="claim-button"
                  onClick={() => {
                    setMessage('')
                    setShowForm(true)
                  }}
                >
                  Claim This Item
                </button>
              ) : (

                <form onSubmit={handleSubmit} className="claim-form">

                  <h2>Claim This Item</h2>

                  <label>Your Name</label>
                  <input
                    type="text"
                    name="name"
                    value={claimData.name}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    required
                  />

                  <label>Your Email</label>
                  <input
                    type="email"
                    name="email"
                    value={claimData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                  />

                  <label>Why are you claiming this item?</label>
                  <textarea
                    name="reason"
                    value={claimData.reason}
                    onChange={handleChange}
                    placeholder="Describe the item and explain why it belongs to you"
                    required
                  />

                  <button type="submit" className="claim-button">
                    Submit Claim
                  </button>

                  <button
                    type="button"
                    className="cancel-button"
                    onClick={() => {
                      setShowForm(false)
                      setMessage('')
                    }}
                  >
                    Close Claim Form
                  </button>

                </form>
              )}

            </div>
          )}

          {item.status === 'Lost' && (
            <p>This item has been reported as lost.</p>
          )}

          {item.item_status !== 'Reported' && (
            <p>This item is no longer available for claims.</p>
          )}

        </div>
      </div>
    </div>
  )
}

export default ItemDetails

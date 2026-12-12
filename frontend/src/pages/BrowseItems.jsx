
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import './BrowseItems.css'

function BrowseItems() {
  console.log('BrowseItems component loaded')
  const [items, setItems] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [status, setStatus] = useState('All')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
 

  // Fetch items from MySQL through Express API
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/items')

        console.log('API response status:', response.status)

        const data = await response.json()

        console.log('Items received from backend:', data)
        console.log('Items count:', data.length)

        if (!response.ok) {
          throw new Error(data.message || 'Failed to fetch items')
        }

        if (!Array.isArray(data)) {
          throw new Error('Invalid data received from server')
        }

        setItems(data)

      } catch (err) {
        console.log('Fetch error:', err)
        setError('Unable to load items. Please try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchItems()
  }, [])

  // Search and filter items
  const filteredItems = items.filter((item) => {
    const matchesSearch =
      (item.name || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.location || '').toLowerCase().includes(search.toLowerCase()) ||
      (item.description || '').toLowerCase().includes(search.toLowerCase())

    const matchesCategory =
      category === 'All' || item.category === category

    const matchesStatus =
      status === 'All' || item.status === status

    return matchesSearch && matchesCategory && matchesStatus
  })

  return (
    <div className="browse-page">

      <div className="browse-heading">
        <span className="browse-tag">FIND YOUR BELONGINGS</span>
        <h1>Explore Lost & Found Items</h1>
        <p>Search through reported items and help belongings find their owners.</p>
      </div>

      <div className="browse-filters">

        <input
          type="text"
          placeholder="Search by item name or location..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Electronics">Electronics</option>
          <option value="Personal Belongings">Personal Belongings</option>
          <option value="Documents">Documents</option>
          <option value="Accessories">Accessories</option>
          <option value="Other">Other</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Lost">Lost Items</option>
          <option value="Found">Found Items</option>
        </select>

      </div>

      <div className="browse-results">

        <h2>Reported Items ({filteredItems.length})</h2>

        {loading ? (
          <p>Loading items...</p>
        ) : error ? (
          <p>{error}</p>
        ) : (
          <div className="items-grid">

            {filteredItems.length > 0 ? (
              filteredItems.map((item) => (
                <div className="item-card" key={item.id}>

                  <div className="item-image">
                    {item.category === 'Electronics' ? '🎧' :
                     item.category === 'Documents' ? '🪪' : '🎒'}
                  </div>

                  <div className="item-card-content">

                    <span className={`item-status ${item.status.toLowerCase()}`}>
                      {item.status}
                    </span>

                    <h3>{item.name}</h3>

                    <p>{item.description || 'No description available.'}</p>

                    <div className="item-info">
                      <span>📍 {item.location}</span>
                      <span>📅 {String(item.date).slice(0, 10)}</span>
                    </div>

                    <Link to={`/items/${item.id}`} className="details-btn">
                      View Details →
                    </Link>

                  </div>
                </div>
              ))
            ) : (
              <div className="no-items">
                <h3>No items found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            )}

          </div>
        )}

      </div>

    </div>
  )
}

export default BrowseItems

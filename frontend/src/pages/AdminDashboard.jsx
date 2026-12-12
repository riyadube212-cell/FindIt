
import './AdminDashboard.css'
import { useState, useEffect } from 'react'

function AdminDashboard() {
  const [claims, setClaims] = useState([])
  const [loading, setLoading] = useState(true)
  const [message, setMessage] = useState('')

  // Fetch all submitted claims
  async function fetchClaims() {
    try {
      const response = await fetch(
        'http://localhost:5000/api/items/admin/claims'
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to fetch claims')
      }

      setClaims(data)

    } catch (err) {
      console.log('Fetch claims error:', err)
      setMessage(err.message)

    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchClaims()
  }, [])

  // Approve or reject a claim
  async function updateClaim(claimId, claimStatus) {
    try {
      const response = await fetch(
        `http://localhost:5000/api/items/admin/claims/${claimId}`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({ claimStatus })
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update claim')
      }

      setMessage(data.message)

      await fetchClaims()

    } catch (err) {
      console.log('Update claim error:', err)
      setMessage(err.message)
    }
  }

  if (loading) {
    return (
      <div className="admin-dashboard">
        <h2>Loading claims...</h2>
      </div>
    )
  }

  return (
    <div className="admin-dashboard">

      <h1>Admin Dashboard</h1>

      <h2>Submitted Claims ({claims.length})</h2>

      {message && <p>{message}</p>}

      {claims.length === 0 ? (
        <p>No claims submitted yet.</p>
      ) : (

        <div className="admin-claims-list">

          {claims.map((claim) => (

            <div
              className="admin-claim-card"
              key={claim.claim_id}
            >

              <h3>{claim.item_name}</h3>

              <p>
                <strong>Claimant:</strong> {claim.claimant_name}
              </p>

              <p>
                <strong>Email:</strong> {claim.claimant_email}
              </p>

              <p>
                <strong>Location:</strong> {claim.location}
              </p>

              <p>
                <strong>Reason:</strong> {claim.claim_reason}
              </p>

              <p>
                <strong>Claim Status:</strong> {claim.claim_status}
              </p>

              {claim.claim_status === 'Pending' && (

                <div className="admin-claim-actions">

                  <button
                    onClick={() =>
                      updateClaim(claim.claim_id, 'Approved')
                    }
                  >
                    Approve
                  </button>

                  <button
                    onClick={() =>
                      updateClaim(claim.claim_id, 'Rejected')
                    }
                  >
                    Reject
                  </button>

                </div>
              )}

            </div>

          ))}

        </div>
      )}

    </div>
  )
}

export default AdminDashboard

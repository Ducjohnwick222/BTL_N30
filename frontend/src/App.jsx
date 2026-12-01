import { useState } from 'react'
import PortalDashboard from './components/PortalDashboard'
import { getApiErrorMessage, getStudentPortal } from './services/portalApi'
import './App.css'

export default function App() {
  const [query, setQuery] = useState('')
  const [portal, setPortal] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSearch(event) {
    event.preventDefault()
    const studentId = query.trim().toUpperCase()
    if (!studentId) { setError('Vui lòng nhập mã sinh viên để tra cứu.'); setPortal(null); return }
    setLoading(true); setError(''); setPortal(null)
    try { setPortal(await getStudentPortal(studentId)) } catch (requestError) { setError(getApiErrorMessage(requestError)) } finally { setLoading(false) }
  }

  return <PortalDashboard portal={portal} query={query} setQuery={setQuery} onSearch={handleSearch} loading={loading} error={error} />
}

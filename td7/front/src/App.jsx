import { useState } from 'react'
import './App.css'

function App() {
    const [token, setToken] = useState('')
    const [contacts, setContacts] = useState([])
    const [error, setError] = useState('')

    async function loadContacts(event) {
        event.preventDefault()
        setError('')

        try {
            const response = await fetch('/api/contacts', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            })

            if (!response.ok) {
                throw new Error(`Request failed: ${response.status}`)
            }

            const result = await response.json()
            setContacts(result.data)
        } catch (err) {
            setError(err.message)
        }
    }

    return (
        <div>
            <h1>Contacts</h1>

            <form onSubmit={loadContacts}>
                <input
                    type="password"
                    placeholder="Bearer token"
                    value={token}
                    onChange={(event) => setToken(event.target.value)}
                    required
                />
                <button type="submit">Load contacts</button>
            </form>

            {error && <p>{error}</p>}

            {contacts.map((contact) => (
                <p key={contact._id}>
                    {contact.name} - {contact.age}
                </p>
            ))}
        </div>
    )
}

export default App
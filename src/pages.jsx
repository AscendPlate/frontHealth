import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { api, errorText, localToday, money, productTerm, termYears } from './api.js'

function Notice({ error, success }) {
  if (!error && !success) return null
  return <div className={`notice ${error ? 'error' : 'success'}`} role="status">{error || success}</div>
}

function PageHead({ eyebrow, title, children }) { return <div className="page-head"><div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1></div>{children}</div> }

export function Products() {
  const [items, setItems] = useState([])
  const [busy, setBusy] = useState(true)
  const [error, setError] = useState('')
  useEffect(() => { api.get('/api/products').then(({ data }) => setItems(data)).catch(e => setError(errorText(e))).finally(() => setBusy(false)) }, [])
  return <>
    <PageHead eyebrow="THE CATALOG" title="Insurance products"><p>Explore available cover and compare the essentials.</p></PageHead>
    <Notice error={error} />
    {busy ? <div className="panel muted">Loading products…</div> : <ProductTable items={items} publicView />}
  </>
}

function ProductTable({ items, publicView = false, onRegister }) {
  if (!items?.length) return <div className="panel empty">No products to show.</div>
  return <div className="table-wrap"><table><thead><tr><th>Product</th><th>Type</th><th>Term</th><th>Coverage</th><th>Frequency</th><th>Premium</th>{!publicView && <th />}</tr></thead><tbody>{items.map((item, i) => <tr key={item.productId || item.recommendationId || i}>
    <td><strong>{item.policyName}</strong><small>{item.productCode}</small></td><td>{item.policyType}</td><td>{productTerm(item)}</td><td>{money(item.sumInsured)}</td><td>{item.premiumFrequency}</td><td>{money(item.premiumAmount)}</td>
    {!publicView && <td><button className="small-button" onClick={() => onRegister(item)}>Register</button></td>}
  </tr>)}</tbody></table></div>
}

export function Login({ onLogin }) {
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const submit = async event => {
    event.preventDefault(); setError(''); setBusy(true)
    try {
      const { data } = await api.post('/api/auth/login', form)
      const profile = { customerId: data.customerId, email: data.email, customerName: data.customerName }
      localStorage.setItem('token', data.token); localStorage.setItem('user', JSON.stringify(profile)); onLogin(profile); navigate('/dashboard')
    } catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }
  return <AuthPanel title="Welcome back" intro="Sign in with your email and shared password: password123." onSubmit={submit} error={error} busy={busy} submitText="Sign in">
    <Field label="Email" type="email" value={form.email} onChange={email => setForm({ ...form, email })} required autoComplete="email" />
    <Field label="Password" type="password" value={form.password} onChange={password => setForm({ ...form, password })} required autoComplete="current-password" />
    <p className="form-note">New to HealthDekho? <Link to="/signup">Create an account</Link></p>
  </AuthPanel>
}

export function Signup() {
  const [form, setForm] = useState({ customerName: '', email: '', password: '', dateOfBirth: '', phoneNumber: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(false)
  const navigate = useNavigate()
  const submit = async event => {
    event.preventDefault(); setError(''); setSuccess(''); setBusy(true)
    try { await api.post('/api/customers', form); setSuccess('Account created. You can now sign in.'); setTimeout(() => navigate('/login'), 700) }
    catch (e) { setError(errorText(e)) } finally { setBusy(false) }
  }
  return <AuthPanel title="Create an account" intro="Your details stay connected to your policies." onSubmit={submit} error={error} success={success} busy={busy} submitText="Create account">
    <Field label="Full name" value={form.customerName} onChange={customerName => setForm({ ...form, customerName })} required autoComplete="name" />
    <Field label="Email" type="email" value={form.email} onChange={email => setForm({ ...form, email })} required autoComplete="email" />
    <Field label="Password" type="password" value={form.password} onChange={password => setForm({ ...form, password })} required autoComplete="new-password" />
    <p className="form-note">All accounts use the shared password: password123.</p>
    <div className="form-grid">
      <Field label="Date of birth" type="date" value={form.dateOfBirth} onChange={dateOfBirth => setForm({ ...form, dateOfBirth })} required />
      <Field label="Phone" type="tel" value={form.phoneNumber} onChange={phoneNumber => setForm({ ...form, phoneNumber })} required autoComplete="tel" />
    </div>
    <p className="form-note">Already have an account? <Link to="/login">Sign in</Link></p>
  </AuthPanel>
}

function AuthPanel({ title, intro, onSubmit, error, success, busy, submitText, children }) {
  return <section className="auth panel"><div className="eyebrow">CUSTOMER ACCOUNT</div><h1>{title}</h1><p className="muted">{intro}</p><Notice error={error} success={success} /><form onSubmit={onSubmit}>{children}<button className="primary full" disabled={busy}>{busy ? 'Please wait…' : submitText}</button></form></section>
}

function Field({ label, type = 'text', value, onChange, ...props }) {
  return <label className="field"><span>{label}</span><input type={type} value={value} onChange={e => onChange(e.target.value)} {...props} /></label>
}

export function Dashboard() {
  const [policies, setPolicies] = useState([])
  const [products, setProducts] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(true)
  const navigate = useNavigate()
  useEffect(() => {
    Promise.all([api.get('/api/dashboard/policies'), api.get('/api/dashboard/available-products')])
      .then(([p, a]) => { setPolicies(p.data); setProducts(a.data) }).catch(e => setError(errorText(e))).finally(() => setBusy(false))
  }, [])
  const openRegistration = product => navigate('/register-policy', { state: { product } })
  return <>
    <PageHead eyebrow="YOUR ACCOUNT" title="Dashboard"><p>Your policies and the next options available to you.</p></PageHead>
    <Notice error={error} />
    <section className="section"><div className="section-title"><h2>Registered policies</h2><span>{policies.length} total</span></div>
      {busy ? <div className="panel muted">Loading your policies…</div> : policies.length ? <div className="table-wrap"><table><thead><tr><th>Policy</th><th>Type</th><th>Term</th><th>Start</th><th>Maturity</th><th>Frequency</th><th>Premium</th><th>Coverage</th><th>Status</th></tr></thead><tbody>{policies.map(p => <tr key={p.policyId}><td><strong>{p.policyName}</strong><small>{p.policyNumber}</small></td><td>{p.policyType}</td><td>{productTerm(p)}</td><td>{p.policyStartDate}</td><td>{p.policyMaturityDate}</td><td>{p.premiumFrequency}</td><td>{money(p.premiumAmount)}</td><td>{money(p.sumInsured)}</td><td><span className="badge">{p.policyStatus}</span></td></tr>)}</tbody></table></div> : <div className="panel empty">You have no registered policies yet.</div>}
    </section>
    <section className="section"><div className="section-title"><h2>Available products</h2><Link to="/recommendations">Get recommendations →</Link></div>
      {busy ? <div className="panel muted">Loading products…</div> : <ProductTable items={products} onRegister={openRegistration} />}
    </section>
  </>
}

export function Recommendations() {
  const [form, setForm] = useState({ dateOfBirth: '', insuranceGoals: '', preferredTermYears: '', preferredPolicyType: '' })
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [historyBusy, setHistoryBusy] = useState(true)
  const navigate = useNavigate()
  const loadHistory = () => api.get('/api/recommendations/history').then(({ data }) => setItems(data)).catch(e => setError(errorText(e))).finally(() => setHistoryBusy(false))
  useEffect(() => { loadHistory() }, [])
  const submit = async e => {
    e.preventDefault(); setError(''); setBusy(true)
    const body = Object.fromEntries(Object.entries(form).map(([key, value]) => [key, value || null]))
    if (body.preferredTermYears) body.preferredTermYears = Number(body.preferredTermYears)
    try { const { data } = await api.post('/api/recommendations', body); setItems(data) }
    catch (err) { setError(errorText(err)) } finally { setBusy(false) }
  }
  return <>
    <PageHead eyebrow="PERSONALIZED FOR YOU" title="Recommendations"><p>Share what matters to you to explore suitable products.</p></PageHead>
    <Notice error={error} />
    <form className="panel preference-form" onSubmit={submit}><div className="form-grid"><Field label="Date of birth" type="date" value={form.dateOfBirth} onChange={dateOfBirth => setForm({ ...form, dateOfBirth })} /><Field label="Preferred term (years)" type="number" min="1" value={form.preferredTermYears} onChange={preferredTermYears => setForm({ ...form, preferredTermYears })} /><label className="field"><span>Policy type</span><select value={form.preferredPolicyType} onChange={e => setForm({ ...form, preferredPolicyType: e.target.value })}><option value="">Any type</option><option>LIFE</option><option>HEALTH</option><option>MOTOR</option></select></label><Field label="Goals and preferences" value={form.insuranceGoals} onChange={insuranceGoals => setForm({ ...form, insuranceGoals })} placeholder="Family protection, health cover…" /></div><button className="primary" disabled={busy}>{busy ? 'Finding options…' : 'Generate recommendations'}</button></form>
    <section className="section"><div className="section-title"><h2>{busy ? 'Finding suitable products…' : 'Recommended products'}</h2><span>{items.length} results</span></div>
      {historyBusy ? <div className="panel muted">Loading recommendation history…</div> : items.length ? <RecommendationTable items={items} onRegister={item => navigate('/register-policy', { state: { product: item, recommendationItemId: item.recommendationId } })} /> : <div className="panel empty">No past recommendations yet. Add preferences above to get started.</div>}
    </section>
  </>
}

function RecommendationTable({ items, onRegister }) {
  return <div className="table-wrap"><table><thead><tr><th>Product</th><th>Type</th><th>Term</th><th>Coverage</th><th>Frequency</th><th>Premium</th><th>Why it fits</th><th>Suitability</th><th /></tr></thead><tbody>{items.map((item, i) => <tr key={item.recommendationId || i}><td><strong>{item.policyName}</strong><small>{item.productCode}</small></td><td>{item.policyType}</td><td>{productTerm(item)}</td><td>{money(item.sumInsured)}</td><td>{item.premiumFrequency}</td><td>{money(item.premiumAmount)}</td><td className="reason">{item.recommendationReason}</td><td>{item.suitabilityDescription}</td><td><button className="small-button" onClick={() => onRegister(item)}>Register</button></td></tr>)}</tbody></table></div>
}

export function RegisterPolicy() {
  const location = useLocation()
  const navigate = useNavigate()
  const product = location.state?.product
  const recommendationItemId = location.state?.recommendationItemId ?? null
  const [customer, setCustomer] = useState(null)
  const [startDate, setStartDate] = useState(localToday)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [busy, setBusy] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  useEffect(() => { api.get('/api/customers/me').then(({ data }) => setCustomer(data)).catch(e => setError(errorText(e))).finally(() => setBusy(false)) }, [])
  if (!product) return <section className="panel empty"><h1>Choose a product first</h1><Link to="/dashboard">Return to dashboard</Link></section>
  const years = termYears(product)
  const maturity = () => {
    if (!startDate || !years) return '—'
    const [y, m, d] = startDate.split('-').map(Number)
    const targetYear = y + years
    const targetDay = Math.min(d, new Date(targetYear, m, 0).getDate())
    const date = new Date(targetYear, m - 1, targetDay - 1)
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
  const installments = { MONTHLY: 12, QUARTERLY: 4, HALF_YEARLY: 2, 'HALF-YEARLY': 2, YEARLY: 1 }[product.premiumFrequency] || 1
  const total = Number(product.premiumAmount || 0) * years * installments
  const submit = async e => {
    e.preventDefault(); setError(''); setSuccess(''); setSubmitting(true)
    try {
      const { data } = await api.post('/api/policies/register', { productId: product.productId, policyStartDate: startDate, recommendationItemId })
      setSuccess(`${data.message} Policy number: ${data.policyNumber}`)
    } catch (err) { setError(errorText(err)) } finally { setSubmitting(false) }
  }
  return <>
    <PageHead eyebrow="POLICY ENROLLMENT" title="Review and register"><p>Check the details before submitting your application.</p></PageHead>
    <Notice error={error} success={success} />
    {busy ? <div className="panel muted">Loading your profile…</div> : <form className="registration panel" onSubmit={submit}>
      <div className="registration-grid"><ReadField label="Customer name" value={customer?.customerName} /><ReadField label="Date of birth" value={customer?.dateOfBirth} /><ReadField label="Contact information" value={customer?.phoneNumber} /><ReadField label="Policy type" value={product.policyType} /><ReadField label="Policy name" value={product.policyName} /><ReadField label="Policy term" value={productTerm(product)} /><ReadField label="Premium frequency" value={product.premiumFrequency} /><ReadField label="Premium amount" value={money(product.premiumAmount)} /><ReadField label="Sum insured" value={money(product.sumInsured)} />
        <Field label="Policy start date" type="date" value={startDate} onChange={setStartDate} required />
        <ReadField label="Policy maturity date" value={maturity()} /><ReadField label="Total premium payable" value={money(total)} />
      </div>
      <div className="actions"><button type="button" className="secondary" onClick={() => navigate(-1)}>Back</button><button className="primary" disabled={submitting}>{submitting ? 'Submitting…' : 'Register policy'}</button></div>
    </form>}
  </>
}

function ReadField({ label, value }) { return <div className="read-field"><span>{label}</span><strong>{value || '—'}</strong></div> }

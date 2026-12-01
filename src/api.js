import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080', headers: { 'Content-Type': 'application/json' } })

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

export const money = value => Number(value || 0).toLocaleString('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 })
export const termYears = product => Number(product?.policyTermYears ?? (Number(product?.termMonths || 0) / 12))
export const productTerm = product => product?.termMonths ? `${product.termMonths} months` : `${product?.policyTermYears ?? '—'} years`
export const localToday = () => { const date = new Date(); return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}` }
export const errorText = error => error.response?.data?.message || 'Something went wrong. Please try again.'

import React, { useRef, useState } from 'react'
import { GOOGLE_SCRIPT_URL } from './config'
import { createRoot } from 'react-dom/client'
import { CalendarDays, Clock3, Utensils, Heart, Check, ArrowRight, Sparkles } from 'lucide-react'
import './style.css'

const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const slots = ['Early morning · 6–9 AM', 'Late morning · 9 AM–12 PM', 'Afternoon · 12–3 PM', 'Late afternoon · 3–6 PM', 'Evening · 6–9 PM', 'Night · 9 PM onwards']
const foods = [
  { name: 'Mutton', emoji: '🍖' }, { name: 'Chicken', emoji: '🍗' }, { name: 'Fish', emoji: '🐟' },
  { name: 'Prawn', emoji: '🍤' }, { name: 'Egg', emoji: '🥚' }, { name: 'Rice', emoji: '🍚' },
  { name: 'Chapati', emoji: '🫓' }, { name: 'Tea', emoji: '☕' }, { name: 'Vegetarian', emoji: '🥗' },
  { name: 'Sweets / Dessert', emoji: '🍰' }, { name: 'Anything is fine', emoji: '✨' },
]

function App() {
  const [name, setName] = useState('')
  const [selectedDays, setSelectedDays] = useState([])
  const [selectedSlots, setSelectedSlots] = useState([])
  const [selectedFoods, setSelectedFoods] = useState([])
  const [special, setSpecial] = useState('')
  const [diet, setDiet] = useState('No restrictions')
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const iframeRef = useRef(null)
  const pendingSubmission = useRef(false)

  const toggle = (value, list, setter) => setter(list.includes(value) ? list.filter(x => x !== value) : [...list, value])
  const canSubmit = name.trim() && selectedDays.length && selectedSlots.length && selectedFoods.length

  function handleSubmit(e) {
    e.preventDefault()
    if (!canSubmit) {
      setError('Please add your name, choose at least one day, time slot and food preference.')
      return
    }
    if (!GOOGLE_SCRIPT_URL) {
      setError('The response system is not connected yet. Please configure the Google Sheets endpoint first.')
      return
    }
    const response = {
      name: name.trim(),
      days: selectedDays,
      times: selectedSlots,
      foods: selectedFoods,
      dietaryPreference: diet,
      specialRequest: special.trim(),
      submittedAt: new Date().toISOString(),
    }
    const postForm = document.createElement('form')
    postForm.method = 'POST'
    postForm.action = GOOGLE_SCRIPT_URL
    postForm.target = 'submissionFrame'
    postForm.style.display = 'none'
    const payload = document.createElement('input')
    payload.type = 'hidden'
    payload.name = 'payload'
    payload.value = JSON.stringify(response)
    postForm.appendChild(payload)
    document.body.appendChild(postForm)
    pendingSubmission.current = true
    setSending(true)
    setError('')
    postForm.submit()
    postForm.remove()
  }

  function handleFrameLoad() {
    if (!pendingSubmission.current) return
    pendingSubmission.current = false
    setSending(false)
    setSubmitted(true)
  }

  function resetForm() {
    setName(''); setSelectedDays([]); setSelectedSlots([]); setSelectedFoods([]); setSpecial(''); setDiet('No restrictions'); setSubmitted(false); setError('')
  }

  if (submitted) return <main className="page"><div className="success-card"><div className="success-icon"><Check size={30}/></div><p className="eyebrow">SUCCESSFULLY SENT</p><h1>Thanks, {name.trim()}!</h1><p className="success-copy">Your answers have been sent. Everything is set for planning. 🌷</p><button className="primary" onClick={resetForm}>Done <ArrowRight size={17}/></button></div></main>

  return (
    <main className="page">
      <header className="topbar"><div className="brand-mark"><Heart size={17} fill="currentColor"/></div><span>A LITTLE PLANNING</span><span className="topbar-note">A quick check-in</span></header>
      <section className="hero"><div className="hero-kicker"><Sparkles size={14}/> LET'S MAKE A PLAN</div><h1>When are you free<br/><em>and what sounds good?</em></h1><p>A few little details so we can plan a time and food you'll enjoy.</p><div className="hero-art" aria-hidden="true"><span>🥘</span><span>🌼</span><span>☕</span></div></section>

      <form className="form-card" onSubmit={handleSubmit}>
        <section className="form-section"><div className="section-heading"><div className="section-icon"><CalendarDays size={19}/></div><div><p className="step">01 — YOUR AVAILABILITY</p><h2>When will you be free?</h2><p className="hint">Choose all the weekdays that work for you.</p></div></div>
          <label className="field-label" htmlFor="name">Your name</label><input id="name" className="name-input" placeholder="Enter your name" value={name} onChange={e => setName(e.target.value)} />
          <div className="field-label spaced">Which days work for you?</div><div className="day-grid">{days.map(day => <button type="button" key={day} className={`day-chip ${selectedDays.includes(day) ? 'selected' : ''}`} onClick={() => toggle(day, selectedDays, setSelectedDays)}>{selectedDays.includes(day) && <Check size={13}/>} {day}</button>)}</div>
          <div className="field-label spaced"><Clock3 size={15}/> What time are you usually available?</div><p className="micro-hint">Select every time slot that suits you.</p><div className="slot-grid">{slots.map(slot => <button type="button" key={slot} className={`slot-chip ${selectedSlots.includes(slot) ? 'selected' : ''}`} onClick={() => toggle(slot, selectedSlots, setSelectedSlots)}>{slot}{selectedSlots.includes(slot) && <Check size={15}/>}</button>)}</div>
        </section>

        <div className="section-divider"/>
        <section className="form-section"><div className="section-heading"><div className="section-icon"><Utensils size={19}/></div><div><p className="step">02 — FOOD PREFERENCES</p><h2>What would you like to eat?</h2><p className="hint">Pick as many as you like. No pressure!</p></div></div>
          <div className="food-grid">{foods.map(food => <button type="button" key={food.name} className={`food-chip ${selectedFoods.includes(food.name) ? 'selected' : ''}`} onClick={() => toggle(food.name, selectedFoods, setSelectedFoods)}><span className="food-emoji">{food.emoji}</span><span>{food.name}</span>{selectedFoods.includes(food.name) && <Check className="food-check" size={14}/>}</button>)}</div>
          <div className="field-label spaced">Any dietary preference?</div><div className="diet-options">{['No restrictions', 'Vegetarian', 'No seafood', 'No meat', 'Other'].map(item => <button type="button" key={item} className={`diet-chip ${diet === item ? 'selected' : ''}`} onClick={() => setDiet(item)}>{item}</button>)}</div>
          <label className="field-label spaced" htmlFor="special">A special request? <span className="optional">OPTIONAL</span></label><textarea id="special" rows="4" value={special} onChange={e => setSpecial(e.target.value)} placeholder="Anything specific you'd love? A particular dish, spice level, allergy, or something else..."></textarea>
        </section>
        {error && <p className="error">{error}</p>}
        <button className="primary submit" type="submit" disabled={sending}>{sending ? 'Sending…' : 'Send my preferences'} <ArrowRight size={18}/></button>
        <p className="privacy-note">Your answers will be sent securely to the planner for this arrangement.</p>
      </form>
      <footer>MADE WITH A LITTLE CARE <span>✳</span></footer>
      <iframe ref={iframeRef} name="submissionFrame" title="submission response" onLoad={handleFrameLoad} style={{ display: 'none' }} />
    </main>
  )
}

createRoot(document.getElementById('root')).render(<App />)

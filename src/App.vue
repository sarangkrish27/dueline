<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'

import DeadlineCard from './DeadlineCard.vue'

const TZ = 'Asia/Kolkata'
const items = ref([])
const error = ref('')
const loaded = ref(false)
const now = ref(new Date())
const filter = ref('all')
const completed = ref(new Set())
const storageUnavailable = ref(false)
const progressPrefix = 'dueline:done:'
let timer

function readProgress() {
  try {
    completed.value = new Set(items.value.filter(d => localStorage.getItem(progressPrefix + d.id) === '1').map(d => d.id))
  } catch {
    storageUnavailable.value = true
  }
}

function saveFlag(key, enabled) {
  try {
    if (enabled) localStorage.setItem(key, '1')
    else localStorage.removeItem(key)
  } catch {
    storageUnavailable.value = true
  }
}

function setCompleted(id, checked) {
  if (checked) completed.value.add(id)
  else completed.value.delete(id)
  saveFlag(progressPrefix + id, checked)
}

function syncProgress(event) {
  if (!event.key || event.key.startsWith(progressPrefix)) readProgress()
}

const KINDS = { assignment: 'Graded assignment', project: 'Take-home project' }
const FILTERS = [
  ['all', 'All'],
  ['assignment', 'Assignments'],
  ['project', 'Projects'],
]

function parseXml(text) {
  const doc = new DOMParser().parseFromString(text, 'application/xml')
  if (doc.querySelector('parsererror')) throw new Error('XML parse error')
  return [...doc.querySelectorAll('deadline')].map((el) => {
    const pad = (n) => String(n).padStart(2, '0')
    const date = (el.getAttribute('date') || '').trim().split('-').map(pad).join('-')
    const time = (el.getAttribute('time') || '23:59').trim().split(':').map(pad).join(':')
    const title = el.getAttribute('title') || ''
    const part = el.getAttribute('part') || ''
    return {
      id: el.getAttribute('id')?.trim() || JSON.stringify([title, part, date, time]),
      date,
      time,
      due: new Date(`${date}T${time}:00+05:30`),
      kind: el.getAttribute('kind') || 'assignment',
      title,
      part,
      note: (el.getAttribute('note') || '').trim(),
      marks: el.getAttribute('marks') || '',
      url: /^https?:\/\//.test(el.getAttribute('url') || '') ? el.getAttribute('url') : '',
    }
  })
}
async function load(url) {
  const res = await fetch(url, { cache: 'no-cache' })
  if (!res.ok) throw new Error(res.status)
  return parseXml(await res.text())
}

onMounted(async () => {
  window.addEventListener('storage', syncProgress)
  timer = setInterval(() => (now.value = new Date()), 60_000)
  let list = []
  try {
    list = await load('/deadlines.xml')
  } catch (e) {
    error.value = 'Could not read deadlines.xml. Check the file for typos.'
  }
  const seen = new Set()
  items.value = list
    .filter((d) => {
      if (isNaN(d.due)) console.warn('Skipped deadline with invalid date/time:', d.title, d.part, d.date, d.time)
      return !isNaN(d.due)
    })
    .filter((d) => {
  const k = `${d.title}|${d.date}|${d.time}|${d.part}`
  return seen.has(k) ? false : (seen.add(k), true)
})
    .sort((a, b) => a.due - b.due)
  readProgress()
  loaded.value = true
})
onUnmounted(() => {
  clearInterval(timer)
  window.removeEventListener('storage', syncProgress)
})

const todayStr = computed(() => now.value.toLocaleDateString('en-CA', { timeZone: TZ }))
const dayDiff = (dateStr) =>
  Math.round((Date.parse(dateStr + 'T00:00:00Z') - Date.parse(todayStr.value + 'T00:00:00Z')) / 864e5)

const EXAM_DATE = '2027-01-10'
const EXAM_START = new Date(`${EXAM_DATE}T00:00:00+05:30`)
const lastDeadline = computed(() => (items.value.length ? items.value[items.value.length - 1] : null))

const termEnded = computed(() => loaded.value && !error.value && Boolean(lastDeadline.value) && now.value > lastDeadline.value.due)

const lastDeadlineLabel = computed(() => {
  if (!lastDeadline.value) return ''
  return lastDeadline.value.due.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: TZ })
})
const examBadge = computed(() => {
  const diffDays = dayDiff(EXAM_DATE)
  if (diffDays < 0) return ''
  if (diffDays === 0) return 'End-term exam · Today'
  const totalMins = Math.max(0, Math.floor((EXAM_START - now.value) / 60000))
  const days = Math.floor(totalMins / 1440)
  const hours = Math.floor((totalMins % 1440) / 60)
  const mins = totalMins % 60
  const parts = []
  if (days > 0) parts.push(`${days}d`)
  if (days > 0 || hours > 0) parts.push(`${hours}h`)
  parts.push(`${mins}m`)
  return `End-term exam · 10 Jan · ${parts.join(' ')} left`
})

const unfinished = computed(() => items.value.filter(d => !completed.value.has(d.id)))
const upcoming = computed(() => unfinished.value.filter(d => d.due >= now.value && (filter.value === 'all' || d.kind === filter.value)))
const earlier = computed(() => unfinished.value.filter(d => d.due < now.value).reverse())
const finished = computed(() => items.value.filter(d => completed.value.has(d.id)).reverse())

function rel(diff) {
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Tomorrow'
  return `In ${diff} days`
}
function clock(d) {
  return d.due.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit', timeZone: TZ }).toUpperCase()
}
const dayInMs = 24 * 60 * 60 * 1000
function withinDay(d) {
  return d.due - now.value <= dayInMs
}

function left(d) {
  if (!withinDay(d)) return rel(dayDiff(d.date))
  const mins = Math.round((d.due - now.value) / 60000)
  if (mins < 60) return `${mins} min left`
  return `${Math.floor(mins / 60)} h ${mins % 60} min left`
}

const prefersDark = () => window.matchMedia('(prefers-color-scheme: dark)').matches
const saved = document.documentElement.dataset.theme
const isDark = ref(saved ? saved === 'dark' : prefersDark())
function toggleTheme() {
  isDark.value = !isDark.value
  const t = isDark.value ? 'dark' : 'light'
  document.documentElement.dataset.theme = t
  try { localStorage.setItem('theme', t) } catch (e) {}
}
</script>

<template>
  <div class="shell">
    <header class="top">
      <a class="brand" href="/"><span class="logo"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-hourglass-split" viewBox="0 0 16 16">
  <path d="M2.5 15a.5.5 0 1 1 0-1h1v-1a4.5 4.5 0 0 1 2.557-4.06c.29-.139.443-.377.443-.59v-.7c0-.213-.154-.451-.443-.59A4.5 4.5 0 0 1 3.5 3V2h-1a.5.5 0 0 1 0-1h11a.5.5 0 0 1 0 1h-1v1a4.5 4.5 0 0 1-2.557 4.06c-.29.139-.443.377-.443.59v.7c0 .213.154.451.443.59A4.5 4.5 0 0 1 12.5 13v1h1a.5.5 0 0 1 0 1zm2-13v1c0 .537.12 1.045.337 1.5h6.326c.216-.455.337-.963.337-1.5V2zm3 6.35c0 .701-.478 1.236-1.011 1.492A3.5 3.5 0 0 0 4.5 13s.866-1.299 3-1.48zm1 0v3.17c2.134.181 3 1.48 3 1.48a3.5 3.5 0 0 0-1.989-3.158C8.978 9.586 8.5 9.052 8.5 8.351z"/>
</svg></span>Dueline</a>
      <div class="top-right">
        <span class="tz">All times IST</span>
        <button
  type="button"
  class="icon-btn"
  :aria-label="isDark ? 'Switch to light mode' : 'Switch to dark mode'"
  @click="toggleTheme"
>
  <!-- Sun icon: shown in dark mode -->
  <svg
    v-if="isDark"
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="currentColor"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path
      d="M8 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6m0 1a4 4 0 1 0 0-8 4 4 0 0 0 0 8M8 0a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 0m0 13a.5.5 0 0 1 .5.5v2a.5.5 0 0 1-1 0v-2A.5.5 0 0 1 8 13m8-5a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2a.5.5 0 0 1 .5.5M3 8a.5.5 0 0 1-.5.5h-2a.5.5 0 0 1 0-1h2A.5.5 0 0 1 3 8m10.657-5.657a.5.5 0 0 1 0 .707l-1.414 1.415a.5.5 0 1 1-.707-.708l1.414-1.414a.5.5 0 0 1 .707 0m-9.193 9.193a.5.5 0 0 1 0 .707L3.05 13.657a.5.5 0 0 1-.707-.707l1.414-1.414a.5.5 0 0 1 .707 0m9.193 2.121a.5.5 0 0 1-.707 0l-1.414-1.414a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .707M4.464 4.465a.5.5 0 0 1-.707 0L2.343 3.05a.5.5 0 1 1 .707-.707l1.414 1.414a.5.5 0 0 1 0 .708"
    />
  </svg>

  <!-- Moon icon: shown in light mode -->
  <svg
    v-else
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="currentColor"
    viewBox="0 0 16 16"
    aria-hidden="true"
  >
    <path
      d="M6 .278a.77.77 0 0 1 .08.858 7.2 7.2 0 0 0-.878 3.46c0 4.021 3.278 7.277 7.318 7.277q.792-.001 1.533-.16a.79.79 0 0 1 .81.316.73.73 0 0 1-.031.893A8.35 8.35 0 0 1 8.344 16C3.734 16 0 12.286 0 7.71 0 4.266 2.114 1.312 5.124.06A.75.75 0 0 1 6 .278"
    />
  </svg>
</button>
      </div>
    </header>

    <main>
      <header class="masthead">
        <p>Tools in Data Science <span> / </span> IIT Madras BS</p>
        <h1>{{ termEnded ? 'That’s a wrap.' : 'What’s due?' }}</h1>
      </header>

      <p v-if="error" class="empty">{{ error }}</p>
      <div v-else-if="loaded && termEnded" class="wrap-view">
        <div v-if="examBadge" class="wrap-top">
          <span class="exam-pill">{{ examBadge }}</span>
        </div>
        <section class="farewell" aria-labelledby="farewell-title">
          <h2 id="farewell-title">Thank you for being part of DueLine.</h2>
          <p>
            With the final deadline on <strong>{{ lastDeadlineLabel }}</strong> now behind us, all coursework deadlines for this term have officially come to an end.
          </p>
          <p>
            I started DueLine with a simple goal: to bring all TDS deadlines together in one place, so that no one had to worry about missing an important submission. I hope this little project made your semester a bit easier and saved you some last-minute stress.
          </p>
          <p>
            Whether you visited regularly, shared it with your friends, or simply found it useful once, thank you for being here and making this project worthwhile.
          </p>
          <p class="farewell-wish">
            <strong>Wishing everyone the very best for the TDS end-term exam on 10 January!</strong>
          </p>
          <p>Here’s to finishing the semester strong.</p>
          <p class="farewell-sign">— Sarang</p>
        </section>

        <div v-if="finished.length || earlier.length" class="archive">
          <details v-if="finished.length" class="earlier">
            <summary>Your completed deadlines <small>{{ finished.length }}</small></summary>
            <DeadlineCard v-for="r in finished" :key="r.id" :r="r" done
              :kind-label="KINDS[r.kind] || r.kind" :clock-label="clock(r)" @change="setCompleted(r.id, false)" />
          </details>
          <details v-if="earlier.length" class="earlier">
            <summary>Past deadlines <small>{{ earlier.length }}</small></summary>
            <DeadlineCard v-for="r in earlier" :key="r.id" :r="r" read-only
              :kind-label="KINDS[r.kind] || r.kind" :clock-label="clock(r)" />
          </details>
        </div>
      </div>
      <div v-else-if="loaded" class="board">
        <section class="schedule" aria-labelledby="upcoming-title">
          <div class="section-head">
            <h2 id="upcoming-title">Upcoming <small>{{ upcoming.length }}</small></h2>
            <div class="filters" role="group" aria-label="Filter upcoming deadlines">
              <button v-for="[key, text] in FILTERS" :key="key" type="button"
                :aria-pressed="filter === key" @click="filter = key">{{ text }}</button>
            </div>
          </div>
          <p v-if="!upcoming.length" class="empty">No upcoming {{ filter === 'all' ? 'deadlines' : filter + ' deadlines' }}.</p>
          <DeadlineCard v-for="(r, i) in upcoming" :key="r.id" :r="r"
            :kind-label="KINDS[r.kind] || r.kind" :clock-label="clock(r)"
            :urgent="withinDay(r)"
            :next-label="i === 0 || r.date === todayStr ? 'Next up · ' + left(r) : ''" @change="setCompleted(r.id, true)" />
        </section>

        <aside class="completed" aria-labelledby="completed-title">
          <h2 id="completed-title">Completed <small>{{ finished.length }}</small></h2>
          <p v-if="!finished.length" class="empty">Deadlines you mark done will appear here.</p>
          <DeadlineCard v-for="r in finished" :key="r.id" :r="r" done
            :kind-label="KINDS[r.kind] || r.kind" :clock-label="clock(r)" @change="setCompleted(r.id, false)" />
          <p class="storage-note">{{ storageUnavailable
            ? 'Browser storage is unavailable. Your changes last only in this tab.'
            : 'Progress stays in this browser on this device. Clearing site data resets it.' }}</p>
        </aside>

        <details v-if="earlier.length" class="earlier">
          <summary>Earlier deadlines <small>{{ earlier.length }}</small></summary>
          <DeadlineCard v-for="r in earlier" :key="r.id" :r="r" read-only
            :kind-label="KINDS[r.kind] || r.kind" :clock-label="clock(r)" />
        </details>
      </div>
    </main>

    <footer>
      <p class="made">Made by <a href="https://hi-sarang.vercel.app/" target="_blank" rel="noopener">Sarang</a></p>
      <p>This is not an official IIT Madras or TDS website. Always confirm deadlines on the course pages.</p>
      <p>Found an error? Send a gchat to 24f2005600@ds.study.iitm.ac.in</p>
    </footer>
  </div>
</template>
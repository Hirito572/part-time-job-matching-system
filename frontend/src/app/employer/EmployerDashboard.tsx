'use client'

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { useRouter } from 'next/navigation'
import { apiRequest, clearAuthSession, getAuthSession, ApiError } from '@/lib/api'

type Page = 'home' | 'jobs' | 'applications' | 'profile'
type JobKind = 'Ганцаараа хийх ажил' | 'Багаар хийх ажил'
type JobCoordinates = { lat: number; lng: number }
type JobPin = { x: number; y: number; coordinates: JobCoordinates }
type Job = {
  id: number
  createdAt: string
  title: string
  description: string
  company: string
  kind: JobKind
  salary: string
  schedule: string
  requiredPeople: number
  requirements: string
  locationArea: string
  location: string
  zipCode: string
  pin: JobPin
  active: boolean
}
type Application = {
  id: number
  name: string
  initials: string
  jobId: number
  submittedAt: string
  date: string
  phone: string
  experience: string
  participantCount: number
  teamName?: string
  jobSnapshot: {
    title: string
    kind: JobKind
    schedule: string
    locationArea: string
    location: string
    zipCode: string
    requiredPeople: number
  }
  status: 'Хүлээгдэж буй' | 'Зөвшөөрсөн' | 'Татгалзсан'
  color: string
}
type ProfileData = {
  name: string
  phone: string
  email: string
  company: string
  register: string
  address: string
}

const initialJobs: Job[] = [
  {
    id: 1,
    createdAt: '2025-05-20T09:00:00+08:00',
    title: 'Эвент зохион байгуулагч',
    description: 'Брэндийн нээлтийн эвентэд зочдыг угтаж, зохион байгуулалтын багт тусална.',
    company: 'Номад Студио ХХК',
    kind: 'Багаар хийх ажил',
    salary: '120,000₮ / өдөр',
    schedule: '5-р сарын 24 · 10:00–19:00',
    requiredPeople: 6,
    requirements: 'Харилцааны соёлтой, цаг баримталдаг, багаар ажиллах чадвартай байх.',
    locationArea: 'Сүхбаатар дүүрэг',
    location: 'Төв талбай',
    zipCode: '14200',
    pin: { x: 58, y: 42, coordinates: { lat: 47.9189, lng: 106.9176 } },
    active: true,
  },
  {
    id: 2,
    createdAt: '2025-05-19T14:30:00+08:00',
    title: 'Бүтээгдэхүүний зураг авалт',
    description: 'Онлайн дэлгүүрийн бүтээгдэхүүний цэвэр, минимал зураг авна.',
    company: 'Номад Студио ХХК',
    kind: 'Ганцаараа хийх ажил',
    salary: '250,000₮ / ажил',
    schedule: '5-р сарын 27 · 11:00–17:00',
    requiredPeople: 1,
    requirements: 'Бүтээгдэхүүний зураг авалтын туршлагатай, өөрийн камертай байх.',
    locationArea: 'Хан-Уул дүүрэг',
    location: 'Зайсангийн гудамж 12',
    zipCode: '17023',
    pin: { x: 65, y: 68, coordinates: { lat: 47.8865, lng: 106.909 } },
    active: true,
  },
  {
    id: 3,
    createdAt: '2025-05-18T11:15:00+08:00',
    title: 'Контент бичигч',
    description: 'Сошиал сувгийн богино нийтлэл, бүтээгдэхүүний тайлбар боловсруулна.',
    company: 'Номад Студио ХХК',
    kind: 'Ганцаараа хийх ажил',
    salary: '80,000₮ / өдөр',
    schedule: 'Даваа–Баасан · Уян хатан',
    requiredPeople: 1,
    requirements: 'Монгол хэлний найруулга сайтай, контент бичих туршлагатай байх.',
    locationArea: 'Сүхбаатар дүүрэг',
    location: 'Олимпын гудамж 8',
    zipCode: '14210',
    pin: { x: 38, y: 35, coordinates: { lat: 47.9138, lng: 106.9265 } },
    active: true,
  },
]

const initialApplications: Application[] = [
  { id: 1, name: 'Ану Наран', initials: 'АН', jobId: 1, submittedAt: '2025-05-21T10:42:00+08:00', date: 'Өнөөдөр, 10:42', phone: '9912 4587', experience: 'Эвент зохион байгуулалтаар 2 жил ажилласан', participantCount: 3, jobSnapshot: { title: 'Эвент зохион байгуулагч', kind: 'Багаар хийх ажил', schedule: '5-р сарын 24 · 10:00–19:00', locationArea: 'Сүхбаатар дүүрэг', location: 'Төв талбай', zipCode: '14200', requiredPeople: 6 }, status: 'Хүлээгдэж буй', color: '#DF9E68' },
  { id: 2, name: 'Төгөлдөр Бат', initials: 'ТБ', jobId: 2, submittedAt: '2025-05-20T18:20:00+08:00', date: 'Өчигдөр, 18:20', phone: '8810 3245', experience: 'Бүтээгдэхүүний зураг авалтын 14 төсөлтэй', participantCount: 1, jobSnapshot: { title: 'Бүтээгдэхүүний зураг авалт', kind: 'Ганцаараа хийх ажил', schedule: '5-р сарын 27 · 11:00–17:00', locationArea: 'Хан-Уул дүүрэг', location: 'Зайсангийн гудамж 12', zipCode: '17023', requiredPeople: 1 }, status: 'Хүлээгдэж буй', color: '#899A77' },
  { id: 3, name: 'Саруул Энх', initials: 'СЭ', jobId: 1, submittedAt: '2025-05-19T15:10:00+08:00', date: '5-р сарын 19', phone: '9904 1162', experience: 'Оюутны 6 арга хэмжээ зохион байгуулсан', participantCount: 5, jobSnapshot: { title: 'Эвент зохион байгуулагч', kind: 'Багаар хийх ажил', schedule: '5-р сарын 24 · 10:00–19:00', locationArea: 'Сүхбаатар дүүрэг', location: 'Төв талбай', zipCode: '14200', requiredPeople: 6 }, status: 'Зөвшөөрсөн', color: '#A37C65' },
  { id: 4, name: 'Мишээл Ариун', initials: 'МА', jobId: 3, submittedAt: '2025-05-18T12:40:00+08:00', date: '5-р сарын 18', phone: '8600 2971', experience: 'Копирайтер, редактороор 1.5 жил ажилласан', participantCount: 1, jobSnapshot: { title: 'Контент бичигч', kind: 'Ганцаараа хийх ажил', schedule: 'Даваа–Баасан · Уян хатан', locationArea: 'Сүхбаатар дүүрэг', location: 'Олимпын гудамж 8', zipCode: '14210', requiredPeople: 1 }, status: 'Татгалзсан', color: '#827D9B' },
  { id: 5, name: 'Билгүүн Зориг', initials: 'БЗ', jobId: 2, submittedAt: '2025-05-17T09:25:00+08:00', date: '5-р сарын 17', phone: '9501 8304', experience: 'Freelance гэрэл зурагчин', participantCount: 1, jobSnapshot: { title: 'Бүтээгдэхүүний зураг авалт', kind: 'Ганцаараа хийх ажил', schedule: '5-р сарын 27 · 11:00–17:00', locationArea: 'Хан-Уул дүүрэг', location: 'Зайсангийн гудамж 12', zipCode: '17023', requiredPeople: 1 }, status: 'Хүлээгдэж буй', color: '#78949C' },
]

const emptyJob: Omit<Job, 'id' | 'active' | 'createdAt'> = {
  title: '',
  description: '',
  company: 'Номад Студио ХХК',
  kind: 'Ганцаараа хийх ажил',
  salary: '',
  schedule: '',
  requiredPeople: 1,
  requirements: '',
  locationArea: '',
  location: '',
  zipCode: '',
  pin: { x: 54, y: 46, coordinates: { lat: 47.9172, lng: 106.9186 } },
}

function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18M10 12v2h4v-2" /></>,
    users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M17 11a4 4 0 0 0 0-8M22 21v-2a4 4 0 0 0-3-3.87" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    plus: <path d="M12 5v14M5 12h14" />,
    arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
    map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z" /><path d="M9 3v15m6-12v15" /></>,
    pin: <><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z" /><circle cx="12" cy="10" r="2.5" /></>,
    clock: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>,
    money: <><rect x="3" y="5" width="18" height="14" rx="2" /><circle cx="12" cy="12" r="3" /><path d="M7 9H6v1m11-1h1v1M7 15H6v-1m11 1h1v-1" /></>,
    edit: <><path d="m14 4 6 6L8 22H2v-6z" /><path d="m12 6 6 6" /></>,
    trash: <><path d="M4 7h16M9 7V4h6v3m3 0-1 14H7L6 7M10 11v6m4-6v6" /></>,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    check: <path d="m5 12 4 4L19 6" />,
    chevron: <path d="m9 18 6-6-6-6" />,
    building: <><path d="M4 21V5l8-3 8 3v16M8 9h1m6 0h1M8 13h1m6 0h1M9 21v-4h6v4" /></>,
    phone: <path d="M7 3H4a2 2 0 0 0-2 2c0 9.4 7.6 17 17 17a2 2 0 0 0 2-2v-3l-5-1-1.3 3a15 15 0 0 1-9.7-9.7L8 8z" />,
    menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Avatar({ initials, color, small = false }: { initials: string; color: string; small?: boolean }) {
  return <span className={`avatar ${small ? 'avatar-small' : ''}`} style={{ background: color }}>{initials}</span>
}

let modalIdSequence = 0
const openModalStack: number[] = []

function ModalShell({ children, className = '', onClose }: { children: ReactNode; className?: string; onClose: () => void }) {
  const modalRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef(onClose)
  const modalIdRef = useRef<number | null>(null)
  closeRef.current = onClose
  if (modalIdRef.current === null) modalIdRef.current = ++modalIdSequence

  useEffect(() => {
    const modalId = modalIdRef.current!
    const previouslyFocused = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    openModalStack.push(modalId)

    const handleKeyDown = (event: KeyboardEvent) => {
      if (openModalStack.at(-1) !== modalId) return
      if (event.key === 'Escape') {
        event.preventDefault()
        event.stopImmediatePropagation()
        closeRef.current()
        return
      }
      if (event.key !== 'Tab') return

      const focusable = Array.from(modalRef.current?.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      ) ?? []).filter((element) => element.offsetParent !== null)
      if (!focusable.length) {
        event.preventDefault()
        modalRef.current?.focus()
        return
      }
      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (!modalRef.current?.contains(document.activeElement)) {
        event.preventDefault()
        ;(event.shiftKey ? last : first).focus()
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    const focusTimer = window.setTimeout(() => {
      const firstFocusable = modalRef.current?.querySelector<HTMLElement>('button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [href]')
      ;(firstFocusable ?? modalRef.current)?.focus()
    }, 0)

    return () => {
      window.clearTimeout(focusTimer)
      window.removeEventListener('keydown', handleKeyDown)
      const stackIndex = openModalStack.lastIndexOf(modalId)
      if (stackIndex >= 0) openModalStack.splice(stackIndex, 1)
      document.body.style.overflow = previousOverflow
      if (previouslyFocused?.isConnected) previouslyFocused.focus()
    }
  }, [])

  return <div className="modal-layer" role="presentation" onMouseDown={() => {
    if (openModalStack.at(-1) === modalIdRef.current) closeRef.current()
  }}>
    <div ref={modalRef} className={`modal ${className}`} role="dialog" aria-modal="true" tabIndex={-1} onMouseDown={(event) => event.stopPropagation()}>{children}</div>
  </div>
}

function getProfileInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return 'АЖ'
  const first = Array.from(parts[0])[0] ?? ''
  const last = Array.from(parts.at(-1) ?? '')[0] ?? ''
  return `${first}${parts.length > 1 ? last : ''}`.toLocaleUpperCase('mn')
}

function App() {
  const router = useRouter()
  const [authReady, setAuthReady] = useState(false)
  const [page, setPage] = useState<Page>('home')
  const [jobs, setJobs] = useState<Job[]>([])
  const [applications, setApplications] = useState<Application[]>([])
  const [profile, setProfile] = useState<ProfileData>({ name: 'Бат-Эрдэнэ Наран', phone: '9911 2233', email: 'bat-erdene@nomadstudio.mn', company: 'Номад Студио ХХК', register: '6677889', address: 'СБД, 1-р хороо, Юнескогийн гудамж 28' })
  const [apiError, setApiError] = useState<string | null>(null)
  const [profileSaveSuccess, setProfileSaveSuccess] = useState(false)
  const [jobModal, setJobModal] = useState<Job | 'new' | null>(null)
  const [jobDetail, setJobDetail] = useState<Job | null>(null)
  const [applicationModal, setApplicationModal] = useState<Application | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<Job | null>(null)
  const [processTarget, setProcessTarget] = useState<{ application: Application; status: 'Зөвшөөрсөн' | 'Татгалзсан' } | null>(null)
  const [processSuccess, setProcessSuccess] = useState<{ id: number; message: string } | null>(null)
  const [mobileNav, setMobileNav] = useState(false)

  useEffect(() => {
    let mounted = true
    const session = getAuthSession()
    if (!session?.access || session.role !== 'employer') {
      clearAuthSession()
      router.replace('/login/employer')
      return () => { mounted = false }
    }
    apiRequest<{ role: string }>('/auth/me/').then((account) => {
      if (account.role !== 'employer') {
        clearAuthSession()
        router.replace('/login/employer')
        return null
      }
      setAuthReady(true)
      return Promise.all([
        apiRequest<Job[]>('/employer/jobs/'),
        apiRequest<Application[]>('/employer/applications/'),
        apiRequest<ProfileData>('/employer/profile/'),
      ])
    }).then((result) => {
      if (!mounted || !result) return
      const [nextJobs, nextApplications, nextProfile] = result
      setJobs(nextJobs)
      setApplications(nextApplications)
      setProfile(nextProfile)
      setApiError(null)
    }).catch((error: unknown) => {
      if (!mounted) return
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        clearAuthSession()
        router.replace('/login/employer')
        return
      }
      setAuthReady(true)
      setApiError(error instanceof Error ? error.message : 'Мэдээлэл ачаалж чадсангүй.')
    })
    return () => { mounted = false }
  }, [router])
  const pending = applications.filter((item) => item.status === 'Хүлээгдэж буй').length
  const profileInitials = getProfileInitials(profile.name)

  const navigate = (next: Page) => {
    setPage(next)
    setMobileNav(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const nav = [
    { id: 'home' as Page, label: 'Нүүр', caption: 'Товч мэдээлэл', icon: 'home' },
    { id: 'jobs' as Page, label: 'Ажлын зар удирдах', caption: 'Нийтэлсэн ажлын зарууд', icon: 'briefcase' },
    { id: 'applications' as Page, label: 'Ирсэн хүсэлтүүд', caption: 'Ажил хайгчдын хүсэлт', icon: 'users', count: pending },
    { id: 'profile' as Page, label: 'Профайл', caption: 'Хувийн болон байгууллага', icon: 'user' },
  ]
  const pageMeta: Record<Page, [string, string]> = {
    home: ['Нүүр хуудас', 'Ажил олгогчийн товч мэдээлэл'],
    jobs: ['Ажлын зар удирдах', 'Нийтэлсэн ажлын заруудаа удирдах'],
    applications: ['Ирсэн хүсэлтүүд', 'Ажил хайгчдын илгээсэн хүсэлтүүд'],
    profile: ['Миний профайл', 'Хувийн болон байгууллагын мэдээлэл'],
  }

  const updateStatus = async (id: number, status: Application['status']) => {
    try {
      setApiError(null)
      const updated = await apiRequest<Application>(`/employer/applications/${id}/`, {
        method: 'PATCH', body: JSON.stringify({ status }),
      })
      setApplications((items) => items.map((item) => item.id === id ? updated : item))
      setApplicationModal((item) => item?.id === id ? updated : item)
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Хүсэлтийн төлөв хадгалж чадсангүй.')
      return
    }
    setProcessSuccess({ id, message: status === 'Зөвшөөрсөн' ? 'Хүсэлтийг амжилттай зөвшөөрлөө.' : 'Хүсэлтийг амжилттай татгалзлаа.' })
  }

  if (!authReady) return <main className="auth-loading"><span>Нэвтрэлтийг шалгаж байна…</span></main>

  return (
    <div className="app-shell employer-root">
      <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
        <button className="brand" onClick={() => navigate('home')} aria-label="Нүүр хуудас">
          <span className="brand-icon"><Icon name="briefcase" size={21} /></span>
          <span className="brand-copy"><strong>АЖИЛ<b>+</b></strong><small>Цагийн ажил зуучлал</small></span>
        </button>
        <div className="side-intro"><b>Ажил олгогчийн систем</b><p>Доорх үндсэн үйлдлүүдээс сонгоно уу.</p></div>
        <nav>
          {nav.map((item, index) => (
            <button key={item.id} className={`nav-item ${page === item.id ? 'active' : ''}`} onClick={() => navigate(item.id)}>
              <i className="nav-index">{index + 1}</i>
              <Icon name={item.icon} />
              <span><b>{item.label}</b><small>{item.caption}</small></span>
              {!!item.count && <i className="nav-count">{item.count}</i>}
              <Icon name="chevron" size={15} />
            </button>
          ))}
        </nav>
        <a className="role-switch-link" href="/" onClick={(event) => { event.preventDefault(); clearAuthSession(); router.replace('/') }}>Гарах / хэрэглэгч солих</a>
        <div className="sidebar-note">
          <span className="note-mark">+</span>
          <p><strong>Зөв хүнээ,</strong><br />зөв цагт нь олоорой.</p>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setMobileNav((v) => !v)} aria-label="Цэс"><Icon name="menu" /></button>
          <div>
            <h2>{pageMeta[page][0]}</h2>
            <p>{pageMeta[page][1]}</p>
          </div>
          <button className="profile-avatar" onClick={() => navigate('profile')} aria-label="Профайл нээх">
            <Avatar initials={profileInitials} color="#5B3928" small />
          </button>
        </header>
        {apiError && <div className="api-error" role="alert">{apiError}</div>}

        {page === 'home' && <Home profile={profile} jobs={jobs} applications={applications} navigate={navigate} onJob={setJobDetail} onApplication={setApplicationModal} />}
        {page === 'jobs' && <Jobs jobs={jobs} applications={applications} onCreate={() => setJobModal('new')} onEdit={setJobModal} onView={setJobDetail} onDelete={setDeleteTarget} />}
        {page === 'applications' && <Applications applications={applications} jobs={jobs} successMessage={processSuccess?.message ?? null} onOpen={(application) => { setProcessSuccess(null); setApplicationModal(application) }} onRequestStatus={(application, status) => setProcessTarget({ application, status })} />}
        {page === 'profile' && <Profile profile={profile} initials={profileInitials} saveSuccess={profileSaveSuccess} onBeginEdit={() => setProfileSaveSuccess(false)} onSave={async (nextProfile) => {
          try {
            setApiError(null)
            const saved = await apiRequest<ProfileData>('/employer/profile/', { method: 'PATCH', body: JSON.stringify(nextProfile) })
            setProfile(saved)
            setProfileSaveSuccess(true)
          } catch (error) {
            setApiError(error instanceof Error ? error.message : 'Профайл хадгалж чадсангүй.')
            throw error
          }
        }} />}
      </main>

      {jobModal && <JobForm job={jobModal === 'new' ? null : jobModal} employerCompany={profile.company} onClose={() => setJobModal(null)} onSave={async (data) => {
        try {
          setApiError(null)
          const saved = await apiRequest<Job>(jobModal === 'new' ? '/employer/jobs/' : `/employer/jobs/${jobModal.id}/`, {
            method: jobModal === 'new' ? 'POST' : 'PATCH', body: JSON.stringify(data),
          })
          setJobs((items) => jobModal === 'new' ? [saved, ...items] : items.map((item) => item.id === saved.id ? saved : item))
          setJobModal(null)
        } catch (error) {
          setApiError(error instanceof Error ? error.message : 'Ажлын зар хадгалж чадсангүй.')
        }
      }} />}
      {jobDetail && <JobDetail job={jobs.find((item) => item.id === jobDetail.id) ?? jobDetail} applicationCount={applications.filter((item) => item.jobId === jobDetail.id).length} onClose={() => setJobDetail(null)} onEdit={(job) => { setJobDetail(null); setJobModal(job) }} onDelete={(job) => { setJobDetail(null); setDeleteTarget(job) }} />}
      {applicationModal && <ApplicationDetail application={applicationModal} job={jobs.find((j) => j.id === applicationModal.jobId)} successMessage={processSuccess?.id === applicationModal.id ? processSuccess.message : null} onClose={() => { setApplicationModal(null); setProcessSuccess(null); setProcessTarget(null) }} onRequestStatus={(status) => setProcessTarget({ application: applicationModal, status })} />}
      {deleteTarget && <DeleteJobDialog job={deleteTarget} onClose={() => setDeleteTarget(null)} onConfirm={async () => {
        try {
          setApiError(null)
          await apiRequest<void>(`/employer/jobs/${deleteTarget.id}/`, { method: 'DELETE' })
          setJobs((items) => items.filter((item) => item.id !== deleteTarget.id))
          setDeleteTarget(null)
        } catch (error) {
          setApiError(error instanceof Error ? error.message : 'Ажлын зар устгаж чадсангүй.')
        }
      }} />}
      {processTarget && <ApplicationProcessDialog application={processTarget.application} status={processTarget.status} onClose={() => setProcessTarget(null)} onConfirm={() => {
        void updateStatus(processTarget.application.id, processTarget.status)
        setProcessTarget(null)
      }} />}
      {mobileNav && <button className="nav-scrim" onClick={() => setMobileNav(false)} aria-label="Цэс хаах" />}
    </div>
  )
}

function Home({ profile, jobs, applications, navigate, onJob, onApplication }: { profile: ProfileData; jobs: Job[]; applications: Application[]; navigate: (p: Page) => void; onJob: (job: Job) => void; onApplication: (a: Application) => void }) {
  const pending = applications.filter((item) => item.status === 'Хүлээгдэж буй').length
  const recentJobs = useMemo(() => jobs.filter((job) => job.active).sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)).slice(0, 3), [jobs])
  const recentApplications = useMemo(() => [...applications].sort((a, b) => Date.parse(b.submittedAt) - Date.parse(a.submittedAt)).slice(0, 3), [applications])
  return <div className="page-content">
    <section className="welcome">
      <div>
        <p className="eyebrow">ӨГЛӨӨНИЙ МЭНД</p>
        <h1>Сайн байна уу, {profile.name || 'ажил олгогч'}!</h1>
        <p>Өнөөдөр таны ажлын заруудад {pending} шинэ хүсэлт хүлээгдэж байна.</p>
      </div>
      <button className="button primary" onClick={() => navigate('applications')}>Хүсэлтүүдийг харах <Icon name="arrow" size={16} /></button>
      <div className="welcome-art"><span><Icon name="briefcase" size={39} /></span><i>{pending}<small>шинэ хүсэлт</small></i></div>
    </section>

    <section className="stats-grid">
      <Stat icon="briefcase" label="Нийт ажлын зар" value={jobs.length} note={`${jobs.filter((j) => j.active).length} идэвхтэй зар`} tone="brown" />
      <Stat icon="users" label="Нийт ирсэн хүсэлт" value={applications.length} note="Бүх зарын нийлбэр" tone="sand" />
      <Stat icon="clock" label="Хүлээгдэж буй" value={pending} note="Шийдвэрлэх шаардлагатай" tone="yellow" />
    </section>

    <section className="two-columns">
      <div className="panel">
        <PanelHeader title="Миний ажлын зарууд" kicker="ИДЭВХТЭЙ ЗАРУУД" action="Бүгдийг харах" onClick={() => navigate('jobs')} />
        <div className="compact-list">
          {recentJobs.map((job) => <button className="compact-job" key={job.id} onClick={() => onJob(job)}>
            <span className="job-symbol"><Icon name="briefcase" size={19} /></span>
            <span className="compact-main"><strong>{job.title}</strong><small>{job.locationArea} · {job.schedule.split('·')[0]}</small></span>
            <span className="applicant-count"><b>{applications.filter((item) => item.jobId === job.id).length}</b><small>хүсэлт</small></span>
            <Icon name="chevron" size={17} />
          </button>)}
          {!recentJobs.length && <div className="compact-empty"><Icon name="briefcase" size={22} /><span><b>Ажлын зар алга</b><small>Шинэ ажлын зар нэмээд эхлээрэй.</small></span></div>}
        </div>
      </div>
      <div className="panel">
        <PanelHeader title="Сүүлийн хүсэлтүүд" kicker="ШИНЭЭР ИРСЭН" action="Бүгдийг харах" onClick={() => navigate('applications')} />
        <div className="compact-list">
          {recentApplications.map((item) => {
            const job = jobs.find((j) => j.id === item.jobId)
            return <button className="compact-person" key={item.id} onClick={() => onApplication(item)}>
              <Avatar initials={item.initials} color={item.color} />
              <span className="compact-main"><strong>{item.name}</strong><small>{job?.title ?? `${item.jobSnapshot.title} · Устгасан ажлын зар`}</small></span>
              <span className={`status ${statusClass(item.status)}`}>{item.status}</span>
            </button>
          })}
          {!recentApplications.length && <div className="compact-empty"><Icon name="users" size={22} /><span><b>Хүсэлт ирээгүй байна</b><small>Шинэ хүсэлтүүд энд харагдана.</small></span></div>}
        </div>
      </div>
    </section>
  </div>
}

function Stat({ icon, label, value, note, tone }: { icon: string; label: string; value: number; note: string; tone: string }) {
  return <article className={`stat-card ${tone}`}>
    <div className="stat-top"><span><Icon name={icon} /></span><small>{label}</small></div>
    <strong>{String(value).padStart(2, '0')}</strong>
    <p>{note}</p>
  </article>
}

function PanelHeader({ title, kicker, action, onClick }: { title: string; kicker: string; action: string; onClick: () => void }) {
  return <div className="panel-header">
    <div><p className="eyebrow">{kicker}</p><h3>{title}</h3></div>
    <button className="text-button" onClick={onClick}>{action} <Icon name="arrow" size={16} /></button>
  </div>
}

function Jobs({ jobs, applications, onCreate, onEdit, onView, onDelete }: { jobs: Job[]; applications: Application[]; onCreate: () => void; onEdit: (j: Job) => void; onView: (j: Job) => void; onDelete: (j: Job) => void }) {
  const [filter, setFilter] = useState<'all' | JobKind>('all')
  const [query, setQuery] = useState('')
  const normalizedQuery = query.trim().toLocaleLowerCase('mn')
  const shown = jobs.filter((job) => {
    const matchesType = filter === 'all' || job.kind === filter
    const searchable = `${job.title} ${job.company} ${job.locationArea} ${job.location}`.toLocaleLowerCase('mn')
    return matchesType && (!normalizedQuery || searchable.includes(normalizedQuery))
  })
  return <div className="page-content">
    <section className="page-heading">
      <div><p className="eyebrow">ТАНЫ НИЙТЭЛСЭН ЗАРУУД</p><h1>Ажлын зарууд</h1><p>Богино хугацааны ажилдаа тохирох хүнээ олоорой.</p></div>
      <button className="button primary" onClick={onCreate}><Icon name="plus" size={18} /> Шинэ зар нэмэх</button>
    </section>
    <div className="job-tools">
      <div className="filter-row">
        <button className={filter === 'all' ? 'selected' : ''} onClick={() => setFilter('all')}>Бүгд <span>{jobs.length}</span></button>
        <button className={filter === 'Ганцаараа хийх ажил' ? 'selected' : ''} onClick={() => setFilter('Ганцаараа хийх ажил')}>Ганцаараа хийх</button>
        <button className={filter === 'Багаар хийх ажил' ? 'selected' : ''} onClick={() => setFilter('Багаар хийх ажил')}>Багаар хийх</button>
      </div>
      <label className="job-search"><Icon name="search" size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Зар хайх..." /></label>
    </div>
    <div className="job-list">
      {shown.map((job) => <article className="job-card" key={job.id}>
        <div className="job-card-top">
          <button className="job-title-wrap" onClick={() => onView(job)}><span className="job-symbol large"><Icon name="briefcase" /></span><span><span className="tag-row"><span className="kind-tag">{job.kind}</span></span><h3>{job.title}</h3><span className="job-company"><Icon name="building" size={13} />{job.company}</span></span></button>
          <div className="card-actions">
            <button onClick={() => onEdit(job)} aria-label="Засах"><Icon name="edit" size={18} /></button>
            <button className="danger-icon" onClick={() => onDelete(job)} aria-label="Устгах"><Icon name="trash" size={18} /></button>
          </div>
        </div>
        <p className="job-description">{job.description}</p>
        <div className="job-meta">
          <span><Icon name="money" size={17} />{job.salary}</span>
          <span><Icon name="clock" size={17} />{job.schedule}</span>
          <span><Icon name="pin" size={17} />{job.locationArea}, {job.location}{job.zipCode && ` · ${job.zipCode}`}</span>
        </div>
        <div className="job-card-bottom"><span><b>{applications.filter((item) => item.jobId === job.id).length}</b> хүсэлт ирсэн{job.kind === 'Багаар хийх ажил' && <> · <b>{job.requiredPeople}</b> хүн шаардлагатай</>}</span><button className="text-button" onClick={() => onView(job)}>Дэлгэрэнгүй <Icon name="arrow" size={16} /></button></div>
      </article>)}
      {!shown.length && <div className="empty-state"><Icon name="briefcase" size={30} /><h3>Энэ төрөлд зар алга</h3><p>Шинэ ажлын зар нэмээд эхлээрэй.</p></div>}
    </div>
  </div>
}

function Applications({ applications, jobs, successMessage, onOpen, onRequestStatus }: { applications: Application[]; jobs: Job[]; successMessage: string | null; onOpen: (a: Application) => void; onRequestStatus: (application: Application, status: 'Зөвшөөрсөн' | 'Татгалзсан') => void }) {
  const [filter, setFilter] = useState<Application['status'] | 'Бүгд'>('Бүгд')
  const shown = applications.filter((a) => filter === 'Бүгд' || a.status === filter)
  return <div className="page-content">
    <section className="page-heading">
      <div><p className="eyebrow">АЖИЛ ХАЙГЧДЫН ХҮСЭЛТ</p><h1>Ирсэн хүсэлтүүд</h1><p>Нэр дэвшигчдийн мэдээллийг хянаж, шийдвэрээ гаргана уу.</p></div>
    </section>
    {successMessage && <div className="process-success list-success"><Icon name="check" size={16} />{successMessage}</div>}
    <div className="filter-row">
      {(['Бүгд', 'Хүлээгдэж буй', 'Зөвшөөрсөн', 'Татгалзсан'] as const).map((item) => <button key={item} className={filter === item ? 'selected' : ''} onClick={() => setFilter(item)}>{item}{item === 'Хүлээгдэж буй' && <span>{applications.filter((a) => a.status === item).length}</span>}</button>)}
    </div>
    <div className="application-table panel">
      <div className="table-head"><span>ХҮСЭЛТ ГАРГАГЧ</span><span>АЖЛЫН ЗАР</span><span>ИЛГЭЭСЭН ОГНОО</span><span>ТӨЛӨВ</span><span /></div>
      {shown.map((item) => {
        const job = jobs.find((j) => j.id === item.jobId)
        const relatedKind = job?.kind ?? item.jobSnapshot.kind
        const requiredPeople = job?.requiredPeople ?? item.jobSnapshot.requiredPeople
        return <div className="table-row" key={item.id}>
          <button className="person-cell" onClick={() => onOpen(item)}><Avatar initials={item.initials} color={item.color} /><span><strong>{item.name}</strong><small>{item.phone}</small>{item.teamName && <small>Баг: {item.teamName} · {item.participantCount} гишүүн</small>}</span></button>
          <span className="table-job">{job?.title ?? item.jobSnapshot.title}<small>{job ? relatedKind : 'Устгасан ажлын зар'}{relatedKind === 'Багаар хийх ажил' && ` · ${item.participantCount}/${requiredPeople} хүн`}</small></span>
          <span>{item.date}</span>
          <span><i className={`status ${statusClass(item.status)}`}>{item.status}</i></span>
          <span className="row-actions">
            {item.status === 'Хүлээгдэж буй' && <><button className="accept" onClick={() => onRequestStatus(item, 'Зөвшөөрсөн')} aria-label="Зөвшөөрөх"><Icon name="check" size={17} /></button><button onClick={() => onRequestStatus(item, 'Татгалзсан')} aria-label="Татгалзах"><Icon name="close" size={17} /></button></>}
            <button onClick={() => onOpen(item)} aria-label="Дэлгэрэнгүй"><Icon name="chevron" size={17} /></button>
          </span>
        </div>
      })}
      {!shown.length && <div className="table-empty"><Icon name="users" size={26} /><b>Хүсэлт олдсонгүй</b><p>Сонгосон төлөвт харгалзах хүсэлт одоогоор алга.</p></div>}
    </div>
  </div>
}

function Profile({ profile, initials, saveSuccess, onBeginEdit, onSave }: { profile: ProfileData; initials: string; saveSuccess: boolean; onBeginEdit: () => void; onSave: (profile: ProfileData) => Promise<void> }) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(profile)
  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const clean = Object.fromEntries(Object.entries(draft).map(([key, value]) => [key, value.trim()])) as typeof draft
    try {
      await onSave(clean)
      setDraft(clean)
      setEditing(false)
    } catch {
      // Keep the editor open so the user can retry after the API error is fixed.
    }
  }
  return <div className="page-content profile-page">
    <section className="profile-hero">
      <div className="profile-monogram">{initials}</div>
      <div><p className="eyebrow light">АЖИЛ ОЛГОГЧ</p><h1>{profile.name}</h1><p>{profile.company}</p></div>
      {!editing && <button className="button cream" onClick={() => { setDraft(profile); onBeginEdit(); setEditing(true) }}><Icon name="edit" size={17} /> Мэдээлэл засах</button>}
    </section>
    {saveSuccess && <div className="profile-success"><Icon name="check" size={17} /><div><b>Мэдээлэл хадгалагдлаа</b><span>Таны профайлын мэдээллийг амжилттай шинэчиллээ.</span></div></div>}
    <form className="profile-grid" onSubmit={submit} onInvalid={(event) => {
      const input = event.target as HTMLInputElement
      if (input.validity.valueMissing) input.setCustomValidity('Энэ талбарыг заавал бөглөнө үү.')
      else if (input.type === 'email') input.setCustomValidity('И-мэйл хаягаа зөв форматаар оруулна уу.')
      else if (input.name === 'phone') input.setCustomValidity('Утасны дугаар хамгийн багадаа 8 цифр агуулсан байна.')
    }} onInput={(event) => {
      const input = event.target as HTMLInputElement
      if (input.name === 'phone') {
        const hasValidCharacters = /^[0-9+() -]*$/.test(input.value)
        const digitCount = input.value.replace(/\D/g, '').length
        input.setCustomValidity(hasValidCharacters && digitCount >= 8 ? '' : 'Утасны дугаар хамгийн багадаа 8 цифр агуулсан байна.')
      } else {
        input.setCustomValidity('')
      }
    }}>
      <section className="panel profile-section">
        <div className="section-icon"><Icon name="user" /></div><div className="section-heading"><p className="eyebrow">ҮНДСЭН МЭДЭЭЛЭЛ</p><h3>Хувийн мэдээлэл</h3></div>
        <ProfileField label="Овог, нэр" name="name" value={editing ? draft.name : profile.name} editing={editing} onChange={(v) => setDraft({ ...draft, name: v })} />
        <ProfileField label="Утасны дугаар" name="phone" value={editing ? draft.phone : profile.phone} editing={editing} onChange={(v) => setDraft({ ...draft, phone: v })} />
        <ProfileField label="И-мэйл хаяг" name="email" value={editing ? draft.email : profile.email} editing={editing} onChange={(v) => setDraft({ ...draft, email: v })} />
      </section>
      <section className="panel profile-section">
        <div className="section-icon"><Icon name="building" /></div><div className="section-heading"><p className="eyebrow">БАЙГУУЛЛАГА</p><h3>Байгууллагын мэдээлэл</h3></div>
        <ProfileField label="Байгууллагын нэр" name="company" value={editing ? draft.company : profile.company} editing={editing} onChange={(v) => setDraft({ ...draft, company: v })} />
        <ProfileField label="Регистрийн дугаар" name="register" value={editing ? draft.register : profile.register} editing={editing} onChange={(v) => setDraft({ ...draft, register: v })} />
        <ProfileField label="Хаяг" name="address" value={editing ? draft.address : profile.address} editing={editing} onChange={(v) => setDraft({ ...draft, address: v })} />
      </section>
      {editing && <div className="profile-actions"><button type="button" className="button secondary" onClick={() => { setDraft(profile); setEditing(false) }}>Болих</button><button className="button primary" type="submit">Өөрчлөлт хадгалах</button></div>}
    </form>
  </div>
}

function ProfileField({ label, name, value, editing, onChange }: { label: string; name: keyof ProfileData; value: string; editing: boolean; onChange: (v: string) => void }) {
  return <label className="profile-field"><span>{label}</span>{editing ? <input name={name} type={name === 'email' ? 'email' : name === 'phone' ? 'tel' : 'text'} inputMode={name === 'phone' ? 'tel' : undefined} value={value} onChange={(e) => onChange(e.target.value)} maxLength={name === 'phone' ? 24 : undefined} required /> : <strong>{value}</strong>}</label>
}

function JobForm({ job, employerCompany, onClose, onSave }: { job: Job | null; employerCompany: string; onClose: () => void; onSave: (data: Omit<Job, 'id' | 'active' | 'createdAt'>) => void }) {
  const [data, setData] = useState(job ? { title: job.title, description: job.description, company: job.company, kind: job.kind, salary: job.salary, schedule: job.schedule, requiredPeople: job.requiredPeople, requirements: job.requirements, locationArea: job.locationArea, location: job.location, zipCode: job.zipCode, pin: job.pin } : { ...emptyJob, company: employerCompany })
  const [step, setStep] = useState<1 | 2>(1)
  const submit = (e: FormEvent) => { e.preventDefault(); if (step === 1) setStep(2); else onSave(data) }
  return <ModalShell className="job-form-modal" onClose={onClose}>
      <div className="modal-header"><div><p className="eyebrow">{job ? 'ЗАРЫН МЭДЭЭЛЭЛ ШИНЭЧЛЭХ' : 'ШИНЭ АЖЛЫН БОЛОМЖ'}</p><h2>{job ? 'Ажлын зар засах' : 'Шинэ зар нэмэх'}</h2></div><button className="icon-button" onClick={onClose} aria-label="Ажлын зарын форм хаах" autoFocus><Icon name="close" /></button></div>
      <div className="steps"><span className={step === 1 ? 'active' : 'done'}><b>1</b>Үндсэн мэдээлэл</span><i /><span className={step === 2 ? 'active' : ''}><b>2</b>Байршил</span></div>
      <form onSubmit={submit} onInvalid={(event) => {
        const input = event.target as HTMLInputElement
        if (input.validity.valueMissing) input.setCustomValidity('Энэ талбарыг заавал бөглөнө үү.')
        else if (input.validity.rangeUnderflow) input.setCustomValidity('Багийн хүний тоо 2-оос багагүй байна.')
        else if (input.validity.patternMismatch) input.setCustomValidity('Шуудангийн код оруулах бол 5 оронтой тоо байна.')
      }} onInput={(event) => (event.target as HTMLInputElement).setCustomValidity('')}>
        {step === 1 ? <div className="form-grid">
          <label className="field full"><span>Ажлын нэр *</span><input value={data.title} onChange={(e) => setData({ ...data, title: e.target.value })} placeholder="Жишээ: Эвент зохион байгуулагч" required /></label>
          <label className="field full"><span>Ажлын тайлбар *</span><textarea value={data.description} onChange={(e) => setData({ ...data, description: e.target.value })} placeholder="Гүйцэтгэх ажил, тавигдах шаардлагыг товч бичнэ үү..." required /></label>
          <label className="field full"><span>Байгууллагын нэр *</span><input value={data.company} onChange={(e) => setData({ ...data, company: e.target.value })} required /></label>
          <fieldset className="field full"><legend>Ажлын төрөл *</legend><div className="type-options">
            {(['Ганцаараа хийх ажил', 'Багаар хийх ажил'] as JobKind[]).map((kind) => <button type="button" key={kind} className={data.kind === kind ? 'selected' : ''} onClick={() => setData({ ...data, kind, requiredPeople: kind === 'Ганцаараа хийх ажил' ? 1 : Math.max(2, data.requiredPeople) })}><Icon name={kind.startsWith('Ганцаараа') ? 'user' : 'users'} /> <span><strong>{kind}</strong><small>{kind.startsWith('Ганцаараа') ? 'Нэг хүн гүйцэтгэнэ' : 'Баг бүрдүүлж гүйцэтгэнэ'}</small></span></button>)}
          </div></fieldset>
          <label className="field"><span>Цалин *</span><input value={data.salary} onChange={(e) => setData({ ...data, salary: e.target.value })} placeholder="120,000₮ / өдөр" required /></label>
          <label className="field"><span>Ажлын өдөр, цаг *</span><input value={data.schedule} onChange={(e) => setData({ ...data, schedule: e.target.value })} placeholder="5-р сарын 24 · 10:00–19:00" required /></label>
          {data.kind === 'Багаар хийх ажил' && <label className="field"><span>Шаардлагатай хүний тоо *</span><input type="number" min={2} value={data.requiredPeople} onChange={(e) => setData({ ...data, requiredPeople: Math.max(2, Number(e.target.value)) })} required /></label>}
          <label className="field full"><span>Ажилд тавигдах шаардлага <em>сонголтоор</em></span><textarea value={data.requirements} onChange={(e) => setData({ ...data, requirements: e.target.value })} placeholder="Ур чадвар, туршлага болон бусад шаардлага..." /></label>
        </div> : <div className="location-step">
          <div className="location-fields">
            <label className="field"><span>Ажлын байршил *</span><input value={data.locationArea} onChange={(e) => setData({ ...data, locationArea: e.target.value })} placeholder="Жишээ: Сүхбаатар дүүрэг" required /></label>
            <label className="field"><span>Ажлын хаяг *</span><div className="input-icon"><Icon name="pin" size={18} /><input value={data.location} onChange={(e) => setData({ ...data, location: e.target.value })} placeholder="Хороо, гудамж, байр..." required /></div></label>
            <label className="field zip-field"><span>Шуудангийн код <em>сонголтоор</em></span><input value={data.zipCode} onChange={(e) => setData({ ...data, zipCode: e.target.value.replace(/\D/g, '').slice(0, 5) })} placeholder="14200" inputMode="numeric" pattern="([0-9]{5})?" maxLength={5} title="Оруулах бол 5 оронтой тоо байна." /></label>
          </div>
          <p className="map-instruction"><Icon name="map" size={18} /> Прототип байршил сонгогч — газрын зураг дээр дарж координат тэмдэглэнэ үү.</p>
          <MapPicker pin={data.pin} onChange={(pin) => setData({ ...data, pin })} />
          <div className="location-summary">
            <span><Icon name="check" size={15} /></span>
            <div><b>Сонгосон ажлын байршил</b><p>{data.locationArea || 'Байршлаа оруулна уу'} · {data.location || 'Хаягаа оруулна уу'}{data.zipCode && ` · ${data.zipCode}`}</p></div>
            <code>{data.pin.coordinates.lat.toFixed(5)}, {data.pin.coordinates.lng.toFixed(5)}</code>
          </div>
        </div>}
        <div className="modal-footer">
          <button className="button secondary" type="button" onClick={step === 1 ? onClose : () => setStep(1)}>{step === 1 ? 'Болих' : 'Буцах'}</button>
          <button className="button primary" type="submit">{step === 1 ? <>Үргэлжлүүлэх <Icon name="arrow" size={17} /></> : <>{job ? 'Өөрчлөлт хадгалах' : 'Зар нийтлэх'} <Icon name="check" size={17} /></>}</button>
        </div>
      </form>
  </ModalShell>
}

function MapPicker({ pin, onChange }: { pin: JobPin; onChange: (p: JobPin) => void }) {
  return <button type="button" className="map" onClick={(e) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100
    onChange({
      x,
      y,
      coordinates: {
        lat: Number((48 - (y / 100) * 0.18).toFixed(6)),
        lng: Number((106.8 + (x / 100) * 0.25).toFixed(6)),
      },
    })
  }}>
    <span className="prototype-map-label">ГАЗРЫН ЗУРГИЙН ПРОТОТИП</span>
    <div className="river" /><div className="road r1" /><div className="road r2" /><div className="road r3" /><div className="road r4" />
    <span className="map-label l1">СҮХБААТАР</span><span className="map-label l2">БАЯНЗҮРХ</span><span className="map-label l3">ХАН-УУЛ</span>
    <span className="map-pin" style={{ left: `${pin.x}%`, top: `${pin.y}%` }}><Icon name="pin" size={27} /></span>
  </button>
}

function JobDetail({ job, applicationCount, onClose, onEdit, onDelete }: { job: Job; applicationCount: number; onClose: () => void; onEdit: (job: Job) => void; onDelete: (job: Job) => void }) {
  return <ModalShell className="job-detail-modal" onClose={onClose}>
      <div className="modal-header"><div><p className="eyebrow">АЖЛЫН ЗАРЫН ДЭЛГЭРЭНГҮЙ</p><h2>{job.title}</h2></div><button className="icon-button" onClick={onClose} aria-label="Хаах" autoFocus><Icon name="close" /></button></div>
      <div className="job-detail-body">
        <div className="detail-company-row"><span className="job-symbol large"><Icon name="briefcase" /></span><div><span className="kind-tag">{job.kind}</span><h3>{job.company}</h3><p>{job.description}</p></div></div>
        <div className="job-detail-facts">
          <div><span>Цалин</span><strong><Icon name="money" size={16} />{job.salary}</strong></div>
          <div><span>Ажиллах өдөр, цаг</span><strong><Icon name="clock" size={16} />{job.schedule}</strong></div>
          <div><span>Ирсэн хүсэлт</span><strong><Icon name="users" size={16} />{applicationCount} хүсэлт</strong></div>
          {job.kind === 'Багаар хийх ажил' && <div><span>Шаардлагатай хүн</span><strong><Icon name="users" size={16} />{job.requiredPeople} хүн</strong></div>}
        </div>
        {job.requirements && <section className="job-detail-section"><span>Ажилд тавигдах шаардлага</span><p>{job.requirements}</p></section>}
        <section className="job-detail-section location-detail"><span>Ажлын байршил</span><strong><Icon name="pin" size={16} />{job.locationArea}, {job.location}{job.zipCode && ` · ${job.zipCode}`}</strong><code>{job.pin.coordinates.lat.toFixed(5)}, {job.pin.coordinates.lng.toFixed(5)}</code></section>
      </div>
      <div className="modal-footer"><button className="button secondary delete-detail-button" onClick={() => onDelete(job)}><Icon name="trash" size={15} /> Устгах</button><button className="button primary" onClick={() => onEdit(job)}><Icon name="edit" size={15} /> Зар засах</button></div>
  </ModalShell>
}

function ApplicationDetail({ application, job, successMessage, onClose, onRequestStatus }: { application: Application; job?: Job; successMessage: string | null; onClose: () => void; onRequestStatus: (status: 'Зөвшөөрсөн' | 'Татгалзсан') => void }) {
  const related = job ?? application.jobSnapshot
  const isTeamJob = related.kind === 'Багаар хийх ажил'
  return <ModalShell className="application-modal" onClose={onClose}>
      <div className="modal-header"><div><p className="eyebrow">ХҮСЭЛТИЙН ДЭЛГЭРЭНГҮЙ</p><h2>Нэр дэвшигч</h2></div><button className="icon-button" onClick={onClose} aria-label="Хүсэлтийн дэлгэрэнгүй хаах" autoFocus><Icon name="close" /></button></div>
      <div className="candidate">
        <Avatar initials={application.initials} color={application.color} />
        <div><h3>{application.name}</h3><span className={`status ${statusClass(application.status)}`}>{application.status}</span></div>
      </div>
      {successMessage && <div className="process-success"><Icon name="check" size={16} />{successMessage}</div>}
      <div className="detail-grid">
        <div><span>Холбогдох утас</span><strong><Icon name="phone" size={16} />{application.phone}</strong></div>
        <div><span>Хүсэлт илгээсэн</span><strong><Icon name="clock" size={16} />{application.date}</strong></div>
        {isTeamJob && <div className="team-capacity full-detail"><span>Багийн бүрдэлт</span><strong><Icon name="users" size={16} />{application.participantCount} оролцогч / {related.requiredPeople} шаардлагатай хүн</strong><i><b style={{ width: `${Math.min(100, application.participantCount / related.requiredPeople * 100)}%` }} /></i></div>}
        <div className="full-detail"><span>Туршлага, товч мэдээлэл</span><strong>{application.experience}</strong></div>
      </div>
      <div className="related-job"><span className="job-symbol"><Icon name="briefcase" size={18} /></span><div><small>{job ? 'ХҮСЭЛТ ГАРГАСАН АЖИЛ' : 'УСТГАСАН АЖЛЫН ЗАР'}</small><strong>{related.title}</strong><span>{related.schedule}</span><span>{related.locationArea}, {related.location}{related.zipCode && ` · ${related.zipCode}`}</span></div></div>
      <div className="modal-footer">
        {application.status === 'Хүлээгдэж буй' ? <><button className="button secondary reject" onClick={() => onRequestStatus('Татгалзсан')}>Татгалзах</button><button className="button primary" onClick={() => onRequestStatus('Зөвшөөрсөн')}><Icon name="check" size={17} /> Зөвшөөрөх</button></> : <button className="button secondary" onClick={onClose}>Хаах</button>}
      </div>
  </ModalShell>
}

function DeleteJobDialog({ job, onClose, onConfirm }: { job: Job; onClose: () => void; onConfirm: () => void }) {
  return <ModalShell className="confirm-modal" onClose={onClose}><button className="confirm-close" onClick={onClose} aria-label="Устгах цонх хаах" autoFocus><Icon name="close" size={17} /></button><span className="confirm-icon"><Icon name="trash" /></span><h2>Ажлын зарыг устгах уу?</h2><p>“{job.title}” зар жагсаалтаас устна. Ирсэн хүсэлтүүдийн түүх хадгалагдана. Энэ үйлдлийг буцаах боломжгүй.</p><div className="modal-footer"><button className="button secondary" onClick={onClose}>Болих</button><button className="button destructive" onClick={onConfirm}>Тийм, устгах</button></div></ModalShell>
}

function ApplicationProcessDialog({ application, status, onClose, onConfirm }: { application: Application; status: 'Зөвшөөрсөн' | 'Татгалзсан'; onClose: () => void; onConfirm: () => void }) {
  const accepting = status === 'Зөвшөөрсөн'
  return <ModalShell className="confirm-modal process-confirm-modal" onClose={onClose}><button className="confirm-close" onClick={onClose} aria-label="Баталгаажуулах цонх хаах" autoFocus><Icon name="close" size={17} /></button><span className={`confirm-icon ${accepting ? 'accept-confirm' : ''}`}><Icon name={accepting ? 'check' : 'close'} /></span><h2>{accepting ? 'Хүсэлтийг зөвшөөрөх үү?' : 'Хүсэлтийг татгалзах уу?'}</h2><p>“{application.name}”-ийн хүсэлтийн төлөв <b>{status}</b> болж шинэчлэгдэнэ.</p><div className="modal-footer"><button className="button secondary" onClick={onClose}>Болих</button><button className={`button ${accepting ? 'primary' : 'destructive'}`} onClick={onConfirm}>Тийм, {accepting ? 'зөвшөөрөх' : 'татгалзах'}</button></div></ModalShell>
}

function statusClass(status: Application['status']) {
  return status === 'Хүлээгдэж буй' ? 'waiting' : status === 'Зөвшөөрсөн' ? 'approved' : 'rejected'
}

export default App

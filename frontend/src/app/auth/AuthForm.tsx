'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState, type FormEvent } from 'react'
import { apiRequest, getAuthSession, saveAuthSession, type AccountRole, type AuthSession } from '@/lib/api'

type AuthFormProps = { role: AccountRole; mode: 'login' | 'register' }
const copy = {
  employer: { title: 'Ажил олгогч', subtitle: 'Ажлын зараа нийтэлж, хүсэлтүүдээ нэг дор удирдаарай.', login: '/login/employer', register: '/register/employer', other: 'Ажил хайгч' },
  'job-seeker': { title: 'Ажил хайгч', subtitle: 'Танд тохирох цагийн ажлыг олоод хүсэлтээ илгээгээрэй.', login: '/login/job-seeker', register: '/register/job-seeker', other: 'Ажил олгогч' },
} as const

export default function AuthForm({ role, mode }: AuthFormProps) {
  const router = useRouter()
  const labels = copy[role]
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [company, setCompany] = useState('')
  const [registerNumber, setRegisterNumber] = useState('')
  const [address, setAddress] = useState('')
  const [location, setLocation] = useState('Улаанбаатар хот')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const session = getAuthSession()
    if (session?.access && session.role === role) router.replace(role === 'employer' ? '/employer' : '/job-seeker')
  }, [role, router])

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const payload = mode === 'login'
        ? { role, email: email.trim(), password }
        : {
            role, name: name.trim(), phone: phone.trim(), email: email.trim(), password,
            company: company.trim(), register: registerNumber.trim(), address: address.trim(), location: location.trim(),
          }
      const session = await apiRequest<AuthSession>(`/auth/${mode === 'login' ? 'login' : 'register'}/`, {
        method: 'POST',
        headers: { Authorization: '' },
        body: JSON.stringify(payload),
      })
      saveAuthSession(session)
      router.replace(role === 'employer' ? '/employer' : '/job-seeker')
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Нэвтрэх үед алдаа гарлаа.')
    } finally {
      setBusy(false)
    }
  }

  const isRegister = mode === 'register'
  return (
    <main className={`auth-page ${role === 'employer' ? 'auth-employer' : 'auth-seeker'}`}>
      <section className="auth-story">
        <Link className="auth-brand" href="/" aria-label="Ажил нэмэх нүүр хуудас"><span>А+</span><b>АЖИЛ<span>+</span></b></Link>
        <div className="auth-story-copy">
          <p className="auth-eyebrow">ЦАГИЙН АЖЛЫН НЭГДСЭН СИСТЕМ</p>
          <h1>{role === 'employer' ? <>Зөв хүнээ<br /><em>зөв цагт нь.</em></> : <>Өөрт тохирох<br /><em>ажлаа олоорой.</em></>}</h1>
          <p>{labels.subtitle}</p>
        </div>
        <div className="auth-story-note"><span>01 / 02</span><span>Хоёр талд нэг боломж</span></div>
        <div className="auth-decoration" aria-hidden="true"><i /><i /><b>А+</b></div>
      </section>

      <section className="auth-panel">
        <Link href="/" className="auth-back">← Нүүр хуудас</Link>
        <div className="auth-card">
          <span className="auth-role-tag">{labels.title.toLocaleUpperCase('mn')}ИЙН БҮРТГЭЛ</span>
          <h2>{isRegister ? 'Бүртгэл үүсгэх' : 'Тавтай морилно уу'}</h2>
          <p className="auth-intro">{isRegister ? 'Мэдээллээ бөглөөд системд нэгдээрэй.' : 'И-мэйл болон нууц үгээрээ нэвтэрнэ үү.'}</p>

          <form onSubmit={submit} className="auth-form">
            {isRegister && <>
              <label>Овог, нэр<input autoComplete="name" required maxLength={160} value={name} onChange={event => setName(event.target.value)} placeholder="Нэрээ оруулна уу" /></label>
              <label>Утасны дугаар<input autoComplete="tel" required maxLength={32} value={phone} onChange={event => setPhone(event.target.value)} placeholder="9900 0000" /></label>
              {role === 'employer' ? <>
                <label>Байгууллагын нэр<input required maxLength={180} value={company} onChange={event => setCompany(event.target.value)} placeholder="Байгууллагын нэр" /></label>
                <div className="auth-field-row"><label>Регистрийн дугаар<input maxLength={32} value={registerNumber} onChange={event => setRegisterNumber(event.target.value)} placeholder="Регистр" /></label><label>Хаяг<input maxLength={240} value={address} onChange={event => setAddress(event.target.value)} placeholder="Дүүрэг, хороо" /></label></div>
              </> : <label>Байршил<input maxLength={180} value={location} onChange={event => setLocation(event.target.value)} /></label>}
            </>}
            <label>И-мэйл хаяг<input type="email" autoComplete="email" required maxLength={254} value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" /></label>
            <label>Нууц үг<input type="password" autoComplete={isRegister ? 'new-password' : 'current-password'} required minLength={isRegister ? 8 : 1} value={password} onChange={event => setPassword(event.target.value)} placeholder={isRegister ? 'Дор хаяж 8 тэмдэгт' : 'Нууц үгээ оруулна уу'} /></label>
            {error && <p className="auth-error" role="alert">{error}</p>}
            <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Түр хүлээнэ үү…' : isRegister ? 'Бүртгэл үүсгэх' : 'Нэвтрэх'}<span aria-hidden="true">→</span></button>
          </form>

          {!isRegister && <p className="auth-demo"><b>Туршилтын эрх</b><span>{role === 'employer' ? 'employer.demo@example.com' : 'seeker.demo@example.com'}</span><span>DemoPass123!</span></p>}

          <p className="auth-switch">{isRegister ? 'Бүртгэлтэй юу?' : 'Шинэ хэрэглэгч үү?'} <Link href={isRegister ? labels.login : labels.register}>{isRegister ? 'Нэвтрэх' : 'Бүртгэл үүсгэх'}</Link></p>
          <div className="auth-divider"><span>эсвэл</span></div>
          <Link className="auth-other-role" href={role === 'employer' ? '/login/job-seeker' : '/login/employer'}>← {labels.other} {isRegister ? 'систем рүү' : 'бүртгэлээр нэвтрэх'}</Link>
        </div>
        <p className="auth-footnote">Таны мэдээлэл зөвхөн ажлын зуучлалын системд ашиглагдана.</p>
      </section>
    </main>
  )
}

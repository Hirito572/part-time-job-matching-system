'use client';

import { useMemo, useState, type ReactNode } from 'react';

type Screen = 'home' | 'search' | 'location' | 'profile' | 'applications' | 'apply';
type IconName = 'home' | 'file' | 'search' | 'pin' | 'users' | 'send' | 'briefcase' | 'clock' | 'wallet' | 'building' | 'arrow' | 'check' | 'navigation' | 'calendar' | 'filter' | 'user';

const iconPaths: Record<IconName, ReactNode> = {
  home: <><path d="m3 11 9-8 9 8"/><path d="M5 10v10h14V10M9 20v-6h6v6"/></>,
  file: <><path d="M6 2h9l4 4v16H6zM14 2v5h5M9 12h6M9 16h6"/></>,
  search: <><circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/></>,
  pin: <><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
  users: <><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></>,
  send: <><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></>,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18"/></>,
  clock: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,
  wallet: <><path d="M3 6h16v14H3z"/><path d="M3 10h18v6h-5a3 3 0 0 1 0-6M16 13h.01"/></>,
  building: <><path d="M4 21V5l8-3 8 3v16M8 8h2M14 8h2M8 12h2M14 12h2M2 21h20"/></>,
  arrow: <path d="m9 18 6-6-6-6"/>,
  check: <path d="m5 12 4 4L19 6"/>,
  navigation: <path d="m3 11 18-8-8 18-2-8Z"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
  filter: <path d="M4 5h16l-6 7v6l-4 2v-8Z"/>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 22a8 8 0 0 1 16 0"/></>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}

type Job = {
  id: number; title: string; company: string; category: string; salary: string;
  location: string; distance: number; hours: string; logo: string; tone: string;
};

const jobs: Job[] = [
  { id: 1, title: 'Кофе шопын бариста', company: 'Ulaanbaatar Coffee', category: 'Үйлчилгээ', salary: '12,000₮ / цаг', location: 'СБД, 1-р хороо', distance: 0.8, hours: '18:00–23:00', logo: 'UC', tone: 'cocoa' },
  { id: 2, title: 'Худалдааны зөвлөх', company: 'Nomin Holding', category: 'Худалдаа', salary: '10,500₮ / цаг', location: 'ЧД, 4-р хороо', distance: 1.4, hours: '17:00–22:00', logo: 'N', tone: 'olive' },
  { id: 3, title: 'Сошиал медиа туслах', company: 'M Studio Agency', category: 'Маркетинг', salary: '1,200,000₮ / сар', location: 'ХУД, Зайсан', distance: 4.2, hours: 'Уян хатан, 4 цаг', logo: 'M', tone: 'sand' },
  { id: 4, title: 'Агуулахын туслах', company: 'Shoppy.mn', category: 'Ложистик', salary: '13,000₮ / цаг', location: 'БГД, 20-р хороо', distance: 2.1, hours: 'Бямба, Ням 09:00–18:00', logo: 'S', tone: 'caramel' },
  { id: 5, title: 'Оройн ээлжийн касс', company: 'CU Mongolia', category: 'Үйлчилгээ', salary: '11,000₮ / цаг', location: 'СБД, 8-р хороо', distance: 1.8, hours: '19:00–00:00', logo: 'CU', tone: 'sage' },
];

const teamJobs = [
  { id: 101, title: 'Эвент угсралтын баг', company: 'Event Mongolia', date: '6-р сарын 22–23', salary: '180,000₮ / өдөр', people: 8, registered: 5, requirements: ['Багаар ажиллах', 'Хариуцлагатай'] },
  { id: 102, title: 'Бараа тооллогын баг', company: 'Market Research LLC', date: '6-р сарын 28', salary: '120,000₮ / өдөр', people: 12, registered: 7, requirements: ['Нягт нямбай', '18+ нас'] },
  { id: 103, title: 'Наадмын үйлчилгээний баг', company: 'Nomad Catering', date: '7-р сарын 10–13', salary: '150,000₮ / өдөр', people: 20, registered: 14, requirements: ['Харилцаа сайтай', 'Туршлага шаардахгүй'] },
];

const menu: { id: Screen; label: string; caption: string; icon: IconName }[] = [
  { id: 'home', label: 'Нүүр', caption: 'Товч мэдээлэл', icon: 'home' },
  { id: 'search', label: 'Ажил хайх', caption: 'Нээлттэй ажлын зарууд', icon: 'search' },
  { id: 'location', label: 'Ойролцоох ажил', caption: 'Байршлаар ажил олох', icon: 'pin' },
  { id: 'applications', label: 'Миний хүсэлтүүд', caption: 'Илгээсэн хүсэлтүүд', icon: 'file' },
  { id: 'profile', label: 'Профайл', caption: 'Хувийн мэдээлэл, цаг', icon: 'user' },
];

const titles: Record<Screen, [string, string]> = {
  home: ['Нүүр хуудас', 'Танд тохирох цагийн ажлын боломжууд'],
  search: ['Ажил хайх', 'Өөрийн боломжид тохирсон цагийн ажлаа олоорой'],
  location: ['Ойролцоох ажлын байр', 'Танд ойр байгаа ажлуудыг байршлаар харах'],
  applications: ['Миний хүсэлтүүд', 'Илгээсэн ажлын хүсэлтүүдийн төлөв'],
  profile: ['Миний профайл', 'Хувийн мэдээлэл болон боломжит ажлын цаг'],
  apply: ['Ажилд хүсэлт илгээх', 'Сонгосон ажлын байранд мэдээллээ илгээх'],
};

function CompanyLogo({ job }: { job: Job }) {
  return <span className={`company-logo ${job.tone}`}>{job.logo}</span>;
}

function StepMark({ number, label, active, complete }: { number: number; label: string; active?: boolean; complete?: boolean }) {
  return <div className={`step ${active ? 'active' : ''} ${complete ? 'complete' : ''}`}><span>{complete ? <Icon name="check" size={14}/> : number}</span><b>{label}</b></div>;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [workType, setWorkType] = useState<'solo' | 'team'>('solo');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Бүх ангилал');
  const [schedule, setSchedule] = useState('Бүх цаг');
  const [radius, setRadius] = useState(2);
  const [locationShared, setLocationShared] = useState(false);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [savedProfile, setSavedProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [applicationSent, setApplicationSent] = useState(false);
  const [applications, setApplications] = useState<Job[]>([jobs[1]]);

  const results = useMemo(() => jobs.filter(job => {
    const matchesQuery = `${job.title} ${job.company}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'Бүх ангилал' || job.category === category;
    const matchesSchedule = schedule === 'Бүх цаг' || (schedule === 'Орой' ? /17:|18:|19:/.test(job.hours) : job.hours.includes('Бямба'));
    return matchesQuery && matchesCategory && matchesSchedule;
  }), [query, category, schedule]);

  const goTo = (next: Screen) => {
    setScreen(next);
    setApplicationSent(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chooseJob = (job: Job) => {
    setSelectedJob(job);
    setApplicationSent(false);
    setScreen('apply');
  };

  const teamToJob = (team: typeof teamJobs[number]): Job => ({
    id: team.id, title: team.title, company: team.company, category: 'Багийн ажил',
    salary: team.salary, location: 'Улаанбаатар хот', distance: 0,
    hours: team.date, logo: 'БАГ', tone: 'caramel',
  });

  const chooseTeamJob = (team: typeof teamJobs[number]) => chooseJob(teamToJob(team));

  const sendApplication = () => {
    if (selectedJob && !applications.some(item => item.id === selectedJob.id)) setApplications([selectedJob, ...applications]);
    setApplicationSent(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="app-shell seeker-root">
      <aside className="sidebar">
        <div className="brand"><span><Icon name="briefcase" size={22}/></span><div><strong>АЖИЛ<span>+</span></strong><small>Цагийн ажил зуучлал</small></div></div>
        <div className="side-intro"><b>Ажил хайгчийн систем</b><p>Доорх үндсэн үйлдлүүдээс сонгоно уу.</p></div>
        <nav>
          {menu.map((item, index) => (
            <button key={item.id} className={screen === item.id || (screen === 'apply' && item.id === 'search') ? 'active' : ''} onClick={() => goTo(item.id)}>
              <i>{index + 1}</i><Icon name={item.icon}/><span><b>{item.label}</b><small>{item.caption}</small></span><Icon name="arrow" size={15}/>
            </button>
          ))}
        </nav>
        <a className="role-switch-link" href="/">Хэрэглэгчийн төрлөө солих</a>
      </aside>

      <main>
        <header>
          <div><h1>{titles[screen][0]}</h1><p>{titles[screen][1]}</p></div>
          <button className="header-avatar" onClick={() => goTo('profile')} aria-label="Профайл нээх">БЭ</button>
        </header>

        <div className="content">
          {screen === 'home' && (
            <>
              <section className="home-hero">
                <div><span>ӨГЛӨӨНИЙ МЭНД</span><h2>Сайн байна уу, Бат-Эрдэнэ!</h2><p>Таны боломжит цагт тохирох <b>12 шинэ ажлын байр</b> нэмэгдлээ.</p><button className="primary" onClick={() => goTo('search')}>Ажил хайх <Icon name="arrow" size={16}/></button></div>
                <div className="home-art"><span><Icon name="briefcase" size={40}/></span><i>96%<small>тохирол</small></i></div>
              </section>
              <div className="home-stats">
                <button onClick={() => goTo('search')}><span><Icon name="briefcase"/></span><div><b>{jobs.length}</b><small>Ганцаарчилсан ажил</small></div><Icon name="arrow" size={16}/></button>
                <button onClick={() => { setWorkType('team'); goTo('search'); }}><span><Icon name="users"/></span><div><b>{teamJobs.length}</b><small>Багийн ажил</small></div><Icon name="arrow" size={16}/></button>
                <button onClick={() => goTo('location')}><span><Icon name="pin"/></span><div><b>4</b><small>Таны ойролцоо</small></div><Icon name="arrow" size={16}/></button>
                <button onClick={() => goTo('applications')}><span><Icon name="file"/></span><div><b>{applications.length}</b><small>Миний хүсэлт</small></div><Icon name="arrow" size={16}/></button>
              </div>
              <div className="home-columns">
                <section><div className="home-title"><div><h2>Танд санал болгох</h2><p>Таны ур чадвар, боломжит цагт үндэслэв</p></div><button onClick={() => goTo('search')}>Бүгдийг харах <Icon name="arrow" size={14}/></button></div><div className="job-list">{jobs.slice(0, 3).map(job => <article className="job-card" key={job.id}><CompanyLogo job={job}/><div className="job-body"><div className="job-heading"><div><h3>{job.title}</h3><p><Icon name="building" size={14}/>{job.company}</p></div><span>{job.category}</span></div><div className="job-meta"><span><Icon name="wallet" size={16}/><b>{job.salary}</b></span><span><Icon name="clock" size={16}/>{job.hours}</span><span><Icon name="pin" size={16}/>{job.distance} км</span></div><div className="job-footer"><small>{job.location}</small><button className="detail-button" onClick={() => setDetailJob(job)}>Дэлгэрэнгүй</button><button className="primary" onClick={() => chooseJob(job)}>Хүсэлт илгээх</button></div></div></article>)}</div></section>
                <aside className="home-near"><div className="home-title"><div><h2>Ойролцоох ажил</h2><p>5 км радиус дотор</p></div><button onClick={() => goTo('location')}>Газрын зураг <Icon name="arrow" size={14}/></button></div><div className="mini-map"><div className="river"/><div className="road r1"/><div className="road r2"/><div className="radius-ring"/><div className="current-location"><i/></div><button className="map-marker m1" onClick={() => goTo('location')}><Icon name="briefcase" size={14}/></button><button className="map-marker m2" onClick={() => goTo('location')}><Icon name="briefcase" size={14}/></button><button className="map-marker m4" onClick={() => goTo('location')}><Icon name="briefcase" size={14}/></button></div><button className="near-cta" onClick={() => goTo('location')}><Icon name="pin" size={17}/><span><b>4 ажлын байр</b><small>Таны байршлын ойролцоо</small></span><Icon name="arrow" size={15}/></button></aside>
              </div>
            </>
          )}

          {screen === 'search' && (
            <>
              <section className="search-hero">
                <span>ЦАГИЙН АЖЛЫН НЭГДСЭН САН</span>
                <h2>Танд тохирох ажлаа хайж олоорой</h2>
                <p>Улаанбаатар хотын баталгаажсан байгууллагуудын бодит ажлын зарууд.</p>
                <div className="search-box">
                  <label><Icon name="search" size={20}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Ажлын нэр, байгууллагаар хайх"/></label>
                  <button onClick={() => goTo('location')} className={locationShared ? 'shared' : ''}><Icon name={locationShared ? 'check' : 'pin'} size={18}/>{locationShared ? 'Байршил хуваалцсан' : 'Байршил хуваалцах'}</button>
                  <button className="primary">Хайх</button>
                </div>
              </section>

              <div className="work-tabs">
                <button className={workType === 'solo' ? 'active' : ''} onClick={() => setWorkType('solo')}><Icon name="user" size={18}/><span><b>Ганцаарчилсан ажил</b><small>Бие даан ажиллах ажлын зарууд</small></span></button>
                <button className={workType === 'team' ? 'active' : ''} onClick={() => setWorkType('team')}><Icon name="users" size={18}/><span><b>Багийн ажил</b><small>Багаар гүйцэтгэх ажлын зарууд</small></span></button>
              </div>

              {workType === 'solo' && <>
              <section className="filters">
                <div><Icon name="filter" size={17}/><b>Шүүлтүүр</b></div>
                <label>Ангилал<select value={category} onChange={e => setCategory(e.target.value)}><option>Бүх ангилал</option><option>Үйлчилгээ</option><option>Худалдаа</option><option>Маркетинг</option><option>Ложистик</option></select></label>
                <label>Боломжит цаг<select value={schedule} onChange={e => setSchedule(e.target.value)}><option>Бүх цаг</option><option>Орой</option><option>Амралтын өдөр</option></select></label>
                <button onClick={() => { setCategory('Бүх ангилал'); setSchedule('Бүх цаг'); setQuery(''); }}>Цэвэрлэх</button>
              </section>

              <div className="result-title"><div><h2>Нээлттэй ажлын зарууд</h2><p><b>{results.length}</b> ажлын байр олдлоо</p></div><span>Шинээр нэмэгдсэн</span></div>
              <div className="jobs-layout">
                <div className="job-list">
                  {results.map(job => (
                    <article className="job-card" key={job.id}>
                      <CompanyLogo job={job}/>
                      <div className="job-body">
                        <div className="job-heading"><div><h3>{job.title}</h3><p><Icon name="building" size={14}/>{job.company}</p></div><span>{job.category}</span></div>
                        <div className="job-meta"><span><Icon name="wallet" size={16}/><b>{job.salary}</b></span><span><Icon name="clock" size={16}/>{job.hours}</span><span><Icon name="pin" size={16}/>{job.location} · {job.distance} км</span></div>
                        <div className="job-footer"><small>Хагас цагийн ажил</small><button className="detail-button" onClick={() => setDetailJob(job)}>Дэлгэрэнгүй</button><button className="primary" onClick={() => chooseJob(job)}>Хүсэлт илгээх <Icon name="arrow" size={15}/></button></div>
                      </div>
                    </article>
                  ))}
                  {results.length === 0 && <div className="empty"><Icon name="search" size={28}/><b>Тохирох ажлын зар олдсонгүй</b><p>Хайлтын үг эсвэл шүүлтүүрээ өөрчилнө үү.</p></div>}
                </div>
                <aside className="search-side">
                  <div className="location-prompt"><span><Icon name="navigation"/></span><h3>Ойр ажлыг хурдан олох</h3><p>Байршлаа хуваалцсанаар өөрт хамгийн ойр ажлын заруудыг зайгаар нь эрэмбэлнэ.</p><button className="secondary" onClick={() => goTo('location')}>{locationShared ? 'Байршил харах' : 'Байршил хуваалцах'}</button></div>
                  <div className="skill-prompt"><span><Icon name="calendar" size={16}/></span><div><b>6 өдөр боломжтой</b><p>Ажиллах боломжит өдрүүд, цагаа харах эсвэл засах.</p></div><button onClick={() => goTo('profile')}><Icon name="arrow" size={15}/></button></div>
                </aside>
              </div>
              </>}

              {workType === 'team' && <>
                <div className="section-heading"><div><h2>Нээлттэй багийн ажлууд</h2><p>{teamJobs.length} ажлын зар</p></div></div>
                <div className="team-grid">
                  {teamJobs.map(team => <article className="team-card" key={team.id}>
                    <div className="team-card-head"><span><Icon name="users"/></span><em>{team.people - team.registered} сул байр</em></div>
                    <h3>{team.title}</h3><p className="company"><Icon name="building" size={14}/>{team.company}</p>
                    <div className="team-facts"><div><span>Ажиллах өдөр</span><b><Icon name="calendar" size={15}/>{team.date}</b></div><div><span>Цалин</span><b><Icon name="wallet" size={15}/>{team.salary}</b></div></div>
                    <div className="requirements"><span>Шаардлага</span><p>{team.requirements.map(item => <b key={item}>{item}</b>)}</p></div>
                    <div className="capacity"><p><span>Багийн бүрдэлт</span><b>{team.registered}/{team.people} хүн</b></p><i><span style={{ width: `${team.registered / team.people * 100}%` }}/></i></div>
                    <div className="team-actions"><button className="secondary" onClick={() => setDetailJob(teamToJob(team))}>Дэлгэрэнгүй</button><button className="primary" onClick={() => chooseTeamJob(team)}><Icon name="users" size={17}/>Багийн хүсэлт гаргах</button></div>
                  </article>)}
                </div>
              </>}
            </>
          )}

          {screen === 'location' && (
            <>
              <div className={`permission ${locationShared ? 'success' : ''}`}>
                <span><Icon name={locationShared ? 'check' : 'navigation'} size={22}/></span>
                <div><b>{locationShared ? 'Байршил амжилттай хуваалцлаа' : 'Одоогийн байршлаа хуваалцах'}</b><p>{locationShared ? 'Таны байршил: Сүхбаатар дүүрэг, 8-р хороо' : 'Байршлын мэдээллийг зөвхөн ойролцоох ажлын байр харуулахад ашиглана.'}</p></div>
                {!locationShared && <button className="primary" onClick={() => setLocationShared(true)}>Байршил хуваалцах</button>}
              </div>
              <section className="location-layout">
                <div className="map">
                  <div className="river"/><div className="road r1"/><div className="road r2"/><div className="road r3"/>
                  <span className="district d1">СҮХБААТАР</span><span className="district d2">ЧИНГЭЛТЭЙ</span><span className="district d3">БАЯНГОЛ</span>
                  <div className="radius-ring" style={{ width: 120 + radius * 55, height: 120 + radius * 55 }}/>
                  <div className="current-location"><i/></div>
                  {jobs.map((job, i) => <button key={job.id} className={`map-marker m${i + 1}`} onClick={() => setDetailJob(job)}><Icon name="briefcase" size={15}/><b>{job.distance} км</b></button>)}
                  <div className="map-note"><i/>Таны байршил <i/>Ажлын байр</div>
                </div>
                <aside className="nearby-panel">
                  <div className="nearby-head"><h2>Ойролцоох ажлууд</h2><p>{jobs.filter(j => j.distance <= radius).length} ажлын байр</p></div>
                  <div className="radius-select"><p>Хайлтын радиус <b>{radius} км</b></p><div>{[1, 2, 5].map(r => <button className={radius === r ? 'active' : ''} onClick={() => setRadius(r)} key={r}>{r} км</button>)}</div></div>
                  <div className="nearby-list">
                    {jobs.filter(j => j.distance <= radius).map(job => <button key={job.id} onClick={() => setDetailJob(job)}><CompanyLogo job={job}/><div><b>{job.title}</b><span>{job.company}</span><small><Icon name="pin" size={12}/>{job.distance} км · {job.salary}</small></div><Icon name="arrow" size={15}/></button>)}
                  </div>
                  <button className="back-search" onClick={() => goTo('search')}><Icon name="search" size={16}/>Ажил хайх хэсэг рүү буцах</button>
                </aside>
              </section>
            </>
          )}

          {screen === 'profile' && (
            <section className="form-page">
              <div className="profile-overview">
                <div className="profile-avatar">БЭ</div>
                <div><h2>Түмэнбаяр Бат-Эрдэнэ</h2><p>Цагийн ажил хайгч · Улаанбаатар хот</p><span>Профайл бүрдэлт <b>90%</b></span></div>
                <button className="secondary" onClick={() => setEditingProfile(!editingProfile)}>{editingProfile ? 'Хадгалах' : 'Хувийн мэдээлэл засах'}</button>
              </div>
              {savedProfile && <div className="saved-message"><Icon name="check" size={18}/><div><b>Мэдээлэл хадгалагдлаа</b><span>Таны ур чадвар, боломжит цаг амжилттай шинэчлэгдлээ.</span></div></div>}
              <div className="form-section">
                <div className="form-title"><span>1</span><div><h3>Хувийн мэдээлэл</h3><p>Бүртгэлтэй үндсэн мэдээлэл</p></div></div>
                <div className="profile-fields">
                  <label>Овог, нэр<input disabled={!editingProfile} defaultValue="Түмэнбаяр Бат-Эрдэнэ"/></label>
                  <label>Утасны дугаар<input disabled={!editingProfile} defaultValue="+976 9912 3456"/></label>
                  <label>И-мэйл хаяг<input disabled={!editingProfile} defaultValue="baterdene.t@gmail.com"/></label>
                  <label>Байршил<input disabled={!editingProfile} defaultValue="СБД, 8-р хороо"/></label>
                </div>
              </div>
              <div className="form-section">
                <div className="form-title"><span>2</span><div><h3>Боломжит өдрүүд, цаг</h3><p>Ажиллах боломжтой хуваариа бүртгэж, засна уу.</p></div></div>
                <div className="schedule-table">
                  {['Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба', 'Ням'].map((day, i) => <div key={day}><label><input type="checkbox" defaultChecked={i !== 2}/><span/><b>{day}</b></label><input type="time" defaultValue={i > 4 ? '09:00' : '18:00'} disabled={i === 2}/><em>—</em><input type="time" defaultValue={i > 4 ? '18:00' : '23:00'} disabled={i === 2}/></div>)}
                </div>
              </div>
              <div className="form-actions"><button className="primary" onClick={() => { setSavedProfile(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}><Icon name="check" size={17}/>Мэдээлэл хадгалах</button></div>
            </section>
          )}

          {screen === 'applications' && (
            <>
              <div className="application-stats">
                <div><span><Icon name="file"/></span><p><b>{applications.length}</b><small>Нийт хүсэлт</small></p></div>
                <div><span><Icon name="clock"/></span><p><b>{applications.length}</b><small>Хянагдаж буй</small></p></div>
                <div><span><Icon name="users"/></span><p><b>0</b><small>Ярилцлагад</small></p></div>
              </div>
              <section className="applications-list">
                <div className="applications-head"><div><h2>Илгээсэн хүсэлтүүд</h2><p>Таны ганцаарчилсан болон багийн ажлын хүсэлтүүд</p></div><button className="secondary" onClick={() => goTo('search')}>+ Шинэ ажил хайх</button></div>
                {applications.length === 0 ? <div className="empty"><Icon name="file" size={28}/><b>Хүсэлт илгээгээгүй байна</b><p>Ажил хайх хэсгээс сонирхсон ажлаа сонгоно уу.</p></div> :
                  applications.map((job, index) => <article className="application-row" key={job.id}><CompanyLogo job={job}/><div><h3>{job.title}</h3><p>{job.company} · {job.category}</p><small>Илгээсэн: 2025.06.{16 - index}</small></div><span className="review-status">Хянагдаж буй</span><button onClick={() => setDetailJob(job)}>Мэдээлэл харах <Icon name="arrow" size={14}/></button></article>)}
              </section>
            </>
          )}

          {screen === 'apply' && (
            <section className="application-page">
              <div className="application-steps"><StepMark number={1} label="Ажил сонгох" complete={!!selectedJob}/><i/><StepMark number={2} label="Мэдээлэл шалгах" active={!!selectedJob && !applicationSent}/><i/><StepMark number={3} label="Хүсэлт илгээх" complete={applicationSent}/></div>
              {!selectedJob ? (
                <div className="select-job-empty"><span><Icon name="briefcase" size={30}/></span><h2>Ажлын байр сонгоогүй байна</h2><p>Ажил хайх хэсгээс сонирхсон зарынхаа “Хүсэлт илгээх” товчийг дарна уу.</p><button className="primary" onClick={() => goTo('search')}><Icon name="search" size={17}/>Ажлын зар харах</button></div>
              ) : applicationSent ? (
                <div className="success-screen"><span><Icon name="check" size={32}/></span><h2>Хүсэлт амжилттай илгээгдлээ</h2><p><b>{selectedJob.title}</b> ажлын байранд таны мэдээллийг илгээлээ.</p><div className="success-actions"><button className="secondary" onClick={() => { setSelectedJob(null); goTo('search'); }}>Өөр ажил хайх</button><button className="primary" onClick={() => { setSelectedJob(null); goTo('applications'); }}>Миний хүсэлтүүд</button></div></div>
              ) : (
                <div className="apply-layout">
                  <div className="apply-form">
                    <div className="selected-job"><CompanyLogo job={selectedJob}/><div><span>СОНГОСОН АЖЛЫН БАЙР</span><h2>{selectedJob.title}</h2><p>{selectedJob.company} · {selectedJob.salary}</p></div><button onClick={() => goTo('search')}>Солих</button></div>
                    <div className="apply-section"><div className="apply-title"><span>1</span><div><h3>Холбоо барих мэдээлэл</h3><p>Ажил олгогч тантай холбогдох мэдээлэл</p></div></div><div className="field-grid"><label>Овог, нэр<input defaultValue="Түмэнбаяр Бат-Эрдэнэ"/></label><label>Утасны дугаар<input defaultValue="+976 9912 3456"/></label><label>И-мэйл хаяг<input defaultValue="baterdene.t@gmail.com"/></label><label>Нас<input defaultValue="21"/></label></div></div>
                    <div className="apply-section"><div className="apply-title"><span>2</span><div><h3>Товч танилцуулга</h3><p>Тус ажилд яагаад тохирохоо товч бичнэ үү.</p></div></div><textarea defaultValue="Сайн байна уу. Тус ажлын байрыг сонирхож байна. Миний боломжит цаг ажлын хуваарьтай тохирч байгаа бөгөөд хариуцлагатай, хурдан суралцах чадвартай."/></div>
                    <button className="primary submit" onClick={sendApplication}><Icon name="send" size={17}/>Хүсэлт илгээх</button>
                  </div>
                  <aside className="apply-summary"><h3>Илгээх мэдээлэл</h3><div><span><Icon name="user" size={17}/></span><p><b>Хувийн мэдээлэл</b><small>Бүрэн оруулсан</small></p><Icon name="check" size={16}/></div><div><span><Icon name="calendar" size={17}/></span><p><b>Боломжит цаг</b><small>6 өдөр сонгосон</small></p><Icon name="check" size={16}/></div><p className="privacy">Эдгээр мэдээллийг зөвхөн сонгосон ажил олгогчид илгээнэ.</p></aside>
                </div>
              )}
            </section>
          )}
        </div>
      </main>
      {detailJob && <div className="detail-backdrop" onMouseDown={() => setDetailJob(null)}>
        <aside className="detail-drawer" onMouseDown={event => event.stopPropagation()}>
          <button className="detail-close" onClick={() => setDetailJob(null)}>×</button>
          <div className="detail-company"><CompanyLogo job={detailJob}/><div><span>{detailJob.category}</span><h2>{detailJob.title}</h2><p><Icon name="building" size={14}/>{detailJob.company}</p></div></div>
          <div className="detail-facts"><div><Icon name="wallet"/><span>Цалин<b>{detailJob.salary}</b></span></div><div><Icon name="clock"/><span>Ажлын цаг<b>{detailJob.hours}</b></span></div><div><Icon name="pin"/><span>Байршил<b>{detailJob.location}{detailJob.distance ? ` · ${detailJob.distance} км` : ''}</b></span></div></div>
          <section><h3>Ажлын тухай</h3><p>{detailJob.category === 'Багийн ажил' ? 'Тодорхой хугацаанд багаараа хамтран ажиллах, зохион байгуулалттай, хариуцлагатай оролцох ажил.' : 'Үйлчлүүлэгчид чанартай үйлчилгээ үзүүлж, байгууллагын өдөр тутмын үйл ажиллагаанд дэмжлэг үзүүлэн ажиллана.'}</p></section>
          <section><h3>Тавигдах шаардлага</h3><ul><li>18 нас хүрсэн, хариуцлагатай байх</li><li>Цаг баримталдаг, харилцааны соёлтой байх</li><li>{detailJob.category === 'Багийн ажил' ? 'Бусадтай багаар ажиллах чадвартай байх' : 'Тогтвор суурьшилтай ажиллах боломжтой байх'}</li></ul></section>
          <div className="detail-actions"><button className="secondary" onClick={() => setDetailJob(null)}>Хаах</button><button className="primary" onClick={() => { const job = detailJob; setDetailJob(null); chooseJob(job); }}>{detailJob.category === 'Багийн ажил' ? 'Багийн хүсэлт гаргах' : 'Хүсэлт илгээх'}</button></div>
        </aside>
      </div>}
    </div>
  );
}

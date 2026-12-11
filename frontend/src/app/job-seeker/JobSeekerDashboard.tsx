'use client';

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { apiQuery, apiRequest, clearAuthSession, getAuthSession, ApiError } from '@/lib/api';

type Screen = 'home' | 'search' | 'location' | 'profile' | 'applications' | 'apply';
type IconName = 'home' | 'file' | 'search' | 'pin' | 'users' | 'send' | 'briefcase' | 'clock' | 'wallet' | 'building' | 'arrow' | 'check' | 'navigation' | 'calendar' | 'filter' | 'user' | 'plus' | 'close';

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
  plus: <path d="M12 5v14M5 12h14"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
};

function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{iconPaths[name]}</svg>;
}

type Job = {
  id: number; title: string; company: string; category: string; salary: string;
  location: string; distance: number; hours: string; logo: string; tone: string;
  description: string; requirements: string | string[]; kind: 'solo' | 'team';
  requiredPeople: number; registered: number;
};
type TeamJob = Job & { date: string; people: number; requirements: string[] };
type AppliedJob = Job & { applicationId: number; status: string; submittedAt: string; date: string; teamName?: string; participantCount?: number };
type Availability = { day: string; enabled: boolean; start: string; end: string };
type SeekerProfile = { name: string; phone: string; email: string; location: string; availability: Availability[] };
type TeamSummary = {
  id: number; teamName: string; leaderName: string; memberCount: number;
  membershipStatus: '' | 'pending' | 'accepted' | 'rejected'; isLeader: boolean;
  pendingRequests: { id: number; name: string; email: string }[];
};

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
  const router = useRouter();
  const [authReady, setAuthReady] = useState(false);
  const [screen, setScreen] = useState<Screen>('home');
  const [workType, setWorkType] = useState<'solo' | 'team'>('solo');
  const [jobs, setJobs] = useState<Job[]>([]);
  const [teamJobs, setTeamJobs] = useState<TeamJob[]>([]);
  const [teams, setTeams] = useState<TeamSummary[]>([]);
  const [teamNameDraft, setTeamNameDraft] = useState('');
  const [selectedTeamId, setSelectedTeamId] = useState('');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('Бүх ангилал');
  const [schedule, setSchedule] = useState('Бүх цаг');
  const [radius, setRadius] = useState(2);
  const [locationShared, setLocationShared] = useState(false);
  const [coordinates, setCoordinates] = useState<{ lat: number; lng: number } | null>(null);
  const [selectedJob, setSelectedJob] = useState<Job | null>(null);
  const [detailJob, setDetailJob] = useState<Job | null>(null);
  const [savedProfile, setSavedProfile] = useState(false);
  const [editingProfile, setEditingProfile] = useState(false);
  const [applicationSent, setApplicationSent] = useState(false);
  const [applications, setApplications] = useState<AppliedJob[]>([]);
  const [apiError, setApiError] = useState<string | null>(null);
  const [profile, setProfile] = useState<SeekerProfile>({ name: '', phone: '', email: '', location: '', availability: [] });
  const [profileDraft, setProfileDraft] = useState<SeekerProfile>({ name: '', phone: '', email: '', location: '', availability: [] });
  const [contact, setContact] = useState({ name: '', phone: '', email: '', age: '21' });
  const [experience, setExperience] = useState('Сайн байна уу. Тус ажлын байрыг сонирхож байна. Миний боломжит цаг ажлын хуваарьтай тохирч байгаа бөгөөд хариуцлагатай, хурдан суралцах чадвартай.');

  useEffect(() => {
    let mounted = true;
    const session = getAuthSession();
    if (!session?.access || session.role !== 'job-seeker') {
      clearAuthSession();
      router.replace('/login/job-seeker');
      return () => { mounted = false; };
    }
    apiRequest<{ role: string }>('/auth/me/').then((account) => {
      if (account.role !== 'job-seeker') {
        clearAuthSession();
        router.replace('/login/job-seeker');
        return null;
      }
      setAuthReady(true);
      return Promise.all([
        apiRequest<Job[]>('/jobs/?kind=solo'),
        apiRequest<Job[]>('/jobs/?kind=team'),
        apiRequest<AppliedJob[]>('/job-seeker/applications/'),
        apiRequest<SeekerProfile>('/job-seeker/profile/'),
        apiRequest<TeamSummary[]>('/job-seeker/teams/'),
      ]);
    }).then((result) => {
      if (!mounted || !result) return;
      const [soloJobs, rawTeamJobs, nextApplications, nextProfile, nextTeams] = result;
      setJobs(soloJobs);
      setTeamJobs(rawTeamJobs.map(job => ({
        ...job,
        date: job.hours,
        people: job.requiredPeople,
        requirements: Array.isArray(job.requirements) ? job.requirements : job.requirements.split(';').map(item => item.trim()).filter(Boolean),
      })));
      setApplications(nextApplications);
      setProfile(nextProfile);
      setProfileDraft(nextProfile);
      setTeams(nextTeams);
      setContact({ name: nextProfile.name, phone: nextProfile.phone, email: nextProfile.email, age: '21' });
      setApiError(null);
    }).catch((error: unknown) => {
      if (!mounted) return;
      if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
        clearAuthSession();
        router.replace('/login/job-seeker');
        return;
      }
      setAuthReady(true);
      setApiError(error instanceof Error ? error.message : 'Мэдээлэл ачаалж чадсангүй.');
    });
    return () => { mounted = false; };
  }, [router]);

  const results = useMemo(() => jobs.filter(job => {
    const matchesQuery = `${job.title} ${job.company}`.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = category === 'Бүх ангилал' || job.category === category;
    const matchesSchedule = schedule === 'Бүх цаг' || (schedule === 'Орой' ? /17:|18:|19:/.test(job.hours) : job.hours.includes('Бямба'));
    return matchesQuery && matchesCategory && matchesSchedule;
  }), [jobs, query, category, schedule]);

  const goTo = (next: Screen) => {
    setScreen(next);
    setApplicationSent(false);
    setApiError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const chooseJob = (job: Job) => {
    if (applications.some(application => application.id === job.id)) {
      setApiError('Энэ ажлын байранд таны хүсэлт өмнө нь илгээгдсэн байна.');
      return;
    }
    setSelectedJob(job);
    setApplicationSent(false);
    setScreen('apply');
  };

  const chooseTeamJob = (job: Job) => {
    setSelectedTeamId('');
    chooseJob(job);
  };
  const isApplied = (jobId: number) => applications.some(application => application.id === jobId);

  const refreshTeams = async () => {
    const nextTeams = await apiRequest<TeamSummary[]>('/job-seeker/teams/');
    setTeams(nextTeams);
  };

  const createTeam = async () => {
    if (!teamNameDraft.trim()) return;
    try {
      setApiError(null);
      const created = await apiRequest<TeamSummary>('/job-seeker/teams/', {
        method: 'POST', body: JSON.stringify({ team_name: teamNameDraft.trim() }),
      });
      setTeams(current => [...current.filter(item => item.id !== created.id), created]);
      setTeamNameDraft('');
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Баг үүсгэж чадсангүй.');
    }
  };

  const requestTeamMembership = async (teamId: number) => {
    try {
      setApiError(null);
      await apiRequest<TeamSummary>(`/job-seeker/teams/${teamId}/membership/`, { method: 'POST' });
      await refreshTeams();
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Багт нэгдэх хүсэлт илгээж чадсангүй.');
    }
  };

  const decideTeamMembership = async (memberId: number, memberStatus: 'accepted' | 'rejected') => {
    try {
      setApiError(null);
      await apiRequest<TeamSummary>(`/job-seeker/team-members/${memberId}/`, {
        method: 'PATCH', body: JSON.stringify({ member_status: memberStatus }),
      });
      await refreshTeams();
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Гишүүний хүсэлтийг шийдвэрлэж чадсангүй.');
    }
  };

  const sendApplication = async () => {
    if (!selectedJob) return;
    if (selectedJob.kind === 'team' && !selectedTeamId) {
      setApiError('Багийн хүсэлт илгээхийн тулд ахлагч нь таны багийг сонгоно уу.');
      return;
    }
    try {
      setApiError(null);
      const created = await apiRequest<AppliedJob>('/job-seeker/applications/', {
        method: 'POST',
        body: JSON.stringify({
          job_id: selectedJob.id,
          ...(selectedJob.kind === 'team' ? { team_id: Number(selectedTeamId) } : {}),
          name: contact.name,
          phone: contact.phone,
          email: contact.email,
          age: contact.age ? Number(contact.age) : undefined,
          experience,
          participant_count: 1,
        }),
      });
      setApplications(items => [created, ...items]);
      setApplicationSent(true);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Хүсэлт илгээж чадсангүй.');
    }
  };

  const shareLocation = () => {
    if (!navigator.geolocation) {
      setApiError('Таны хөтөч байршил авах боломжгүй байна.');
      return;
    }
    navigator.geolocation.getCurrentPosition(async position => {
      const nextCoordinates = { lat: position.coords.latitude, lng: position.coords.longitude };
      try {
        const [soloJobs, rawTeamJobs] = await Promise.all([
          apiRequest<Job[]>(`/jobs/${apiQuery({ kind: 'solo', ...nextCoordinates })}`),
          apiRequest<Job[]>(`/jobs/${apiQuery({ kind: 'team', ...nextCoordinates })}`),
        ]);
        setJobs(soloJobs);
        setTeamJobs(rawTeamJobs.map(job => ({
          ...job,
          date: job.hours,
          people: job.requiredPeople,
          requirements: Array.isArray(job.requirements) ? job.requirements : job.requirements.split(';').map(item => item.trim()).filter(Boolean),
        })));
        setCoordinates(nextCoordinates);
        setLocationShared(true);
        setApiError(null);
      } catch (error) {
        setApiError(error instanceof Error ? error.message : 'Ойролцоох ажлыг ачаалж чадсангүй.');
      }
    }, () => setApiError('Байршлаа зөвшөөрвөл ойролцоох ажлуудын зайг тооцно.'));
  };

  const saveProfile = async () => {
    try {
      setApiError(null);
      const saved = await apiRequest<SeekerProfile>('/job-seeker/profile/', {
        method: 'PATCH', body: JSON.stringify(profileDraft),
      });
      setProfile(saved);
      setProfileDraft(saved);
      setContact(current => ({ ...current, name: saved.name, phone: saved.phone, email: saved.email }));
      setSavedProfile(true);
      setEditingProfile(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'Профайл хадгалж чадсангүй.');
    }
  };

  const updateAvailability = (day: string, changes: Partial<Availability>) => {
    setProfileDraft(current => {
      const existing = current.availability.find(item => item.day === day) ?? { day, enabled: false, start: '18:00', end: '23:00' };
      return {
        ...current,
        availability: [
          ...current.availability.filter(item => item.day !== day),
          { ...existing, ...changes },
        ],
      };
    });
  };

  if (!authReady) return <main className="auth-loading"><span>Нэвтрэлтийг шалгаж байна…</span></main>;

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
        <a className="role-switch-link" href="/" onClick={(event) => { event.preventDefault(); clearAuthSession(); router.replace('/'); }}>Гарах / хэрэглэгч солих</a>
      </aside>

      <main>
        <header>
          <div><h1>{titles[screen][0]}</h1><p>{titles[screen][1]}</p></div>
          <button className="header-avatar" onClick={() => goTo('profile')} aria-label="Профайл нээх">{profile.name ? profile.name.trim().split(/\s+/).slice(-2).map(part => part[0]).join('').toLocaleUpperCase('mn') : 'АЖ'}</button>
        </header>
        {apiError && <div className="api-error" role="alert">{apiError}</div>}

        <div className="content">
          {screen === 'home' && (
            <>
              <section className="home-hero">
                <div><span>ӨГЛӨӨНИЙ МЭНД</span><h2>Сайн байна уу, {profile.name || 'ажил хайгч'}!</h2><p>Танд тохирох цагийн ажлын боломжуудыг нэг дороос хараарай.</p><button className="primary" onClick={() => goTo('search')}>Ажил хайх <Icon name="arrow" size={16}/></button></div>
                <div className="home-art"><span><Icon name="briefcase" size={40}/></span><i>96%<small>тохирол</small></i></div>
              </section>
              <div className="home-stats">
                <button onClick={() => goTo('search')}><span><Icon name="briefcase"/></span><div><b>{jobs.length}</b><small>Ганцаарчилсан ажил</small></div><Icon name="arrow" size={16}/></button>
                <button onClick={() => { setWorkType('team'); goTo('search'); }}><span><Icon name="users"/></span><div><b>{teamJobs.length}</b><small>Багийн ажил</small></div><Icon name="arrow" size={16}/></button>
                <button onClick={() => goTo('location')}><span><Icon name="pin"/></span><div><b>{jobs.filter(job => job.distance <= 5).length}</b><small>Таны ойролцоо</small></div><Icon name="arrow" size={16}/></button>
                <button onClick={() => goTo('applications')}><span><Icon name="file"/></span><div><b>{applications.length}</b><small>Миний хүсэлт</small></div><Icon name="arrow" size={16}/></button>
              </div>
              <div className="home-columns">
                <section><div className="home-title"><div><h2>Танд санал болгох</h2><p>Таны ур чадвар, боломжит цагт үндэслэв</p></div><button onClick={() => goTo('search')}>Бүгдийг харах <Icon name="arrow" size={14}/></button></div><div className="job-list">{jobs.slice(0, 3).map(job => <article className="job-card" key={job.id}><CompanyLogo job={job}/><div className="job-body"><div className="job-heading"><div><h3>{job.title}</h3><p><Icon name="building" size={14}/>{job.company}</p></div><span>{job.category}</span></div><div className="job-meta"><span><Icon name="wallet" size={16}/><b>{job.salary}</b></span><span><Icon name="clock" size={16}/>{job.hours}</span><span><Icon name="pin" size={16}/>{job.distance} км</span></div><div className="job-footer"><small>{job.location}</small><button className="detail-button" onClick={() => setDetailJob(job)}>Дэлгэрэнгүй</button><button className="primary" onClick={() => chooseJob(job)} disabled={isApplied(job.id)}>{isApplied(job.id) ? 'Хүсэлт илгээсэн' : 'Хүсэлт илгээх'}</button></div></div></article>)}</div></section>
                <aside className="home-near"><div className="home-title"><div><h2>Ойролцоох ажил</h2><p>5 км радиус дотор</p></div><button onClick={() => goTo('location')}>Газрын зураг <Icon name="arrow" size={14}/></button></div><div className="mini-map"><div className="river"/><div className="road r1"/><div className="road r2"/><div className="radius-ring"/><div className="current-location"><i/></div><button className="map-marker m1" onClick={() => goTo('location')}><Icon name="briefcase" size={14}/></button><button className="map-marker m2" onClick={() => goTo('location')}><Icon name="briefcase" size={14}/></button><button className="map-marker m4" onClick={() => goTo('location')}><Icon name="briefcase" size={14}/></button></div><button className="near-cta" onClick={() => goTo('location')}><Icon name="pin" size={17}/><span><b>{jobs.filter(job => job.distance <= 5).length} ажлын байр</b><small>Таны байршлын ойролцоо</small></span><Icon name="arrow" size={15}/></button></aside>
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
                  <button onClick={shareLocation} className={locationShared ? 'shared' : ''}><Icon name={locationShared ? 'check' : 'pin'} size={18}/>{locationShared ? 'Байршил хуваалсан' : 'Байршил хуваалцах'}</button>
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
                        <div className="job-footer"><small>Хагас цагийн ажил</small><button className="detail-button" onClick={() => setDetailJob(job)}>Дэлгэрэнгүй</button><button className="primary" onClick={() => chooseJob(job)} disabled={isApplied(job.id)}>{isApplied(job.id) ? 'Хүсэлт илгээсэн' : <>Хүсэлт илгээх <Icon name="arrow" size={15}/></>}</button></div>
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
                <section className="team-management">
                  <div className="team-management-head"><div><span>БАГИЙН НЭГДЭЛ</span><h2>Багаа бүрдүүлэх</h2><p>Баг үүсгэх эсвэл элсэх хүсэлт явуулж, ахлагчийн зөвшөөрлөөр гишүүн болоорой.</p></div>
                    <div className="team-create"><input value={teamNameDraft} onChange={event => setTeamNameDraft(event.target.value)} placeholder="Шинэ багийн нэр" maxLength={120}/><button className="primary" onClick={() => void createTeam()} disabled={!teamNameDraft.trim()}><Icon name="plus" size={16}/>Баг үүсгэх</button></div>
                  </div>
                  <div className="team-directory">
                    {teams.map(team => <article className="team-directory-card" key={team.id}>
                      <div className="team-directory-title"><span><Icon name="users" size={17}/></span><div><b>{team.teamName}</b><small>Ахлагч: {team.leaderName || 'тодорхойгүй'} · {team.memberCount} гишүүн</small></div></div>
                      {team.isLeader ? <div className="team-requests">
                        <b>Ирсэн элсэх хүсэлт</b>
                        {team.pendingRequests.length ? team.pendingRequests.map(request => <div className="team-request" key={request.id}><span>{request.name}<small>{request.email}</small></span><button aria-label={`${request.name} элсүүлэх`} onClick={() => void decideTeamMembership(request.id, 'accepted')}><Icon name="check" size={15}/></button><button aria-label={`${request.name} хүсэлтийг татгалзах`} onClick={() => void decideTeamMembership(request.id, 'rejected')}><Icon name="close" size={15}/></button></div>) : <small>Хүлээгдэж буй хүсэлт алга.</small>}
                      </div> : team.membershipStatus === 'accepted' ? <span className="team-membership accepted">Багийн гишүүн</span> : team.membershipStatus === 'pending' ? <span className="team-membership pending">Зөвшөөрөл хүлээж байна</span> : <button className="secondary team-join" onClick={() => void requestTeamMembership(team.id)}>Элсэх хүсэлт илгээх</button>}
                    </article>)}
                    {teams.length === 0 && <p className="team-directory-empty">Одоогоор баг алга. Нэр өгч баг үүсгээрэй.</p>}
                  </div>
                </section>
                <div className="section-heading"><div><h2>Нээлттэй багийн ажлууд</h2><p>{teamJobs.length} ажлын зар</p></div></div>
                <div className="team-grid">
                  {teamJobs.map(team => <article className="team-card" key={team.id}>
                    <div className="team-card-head"><span><Icon name="users"/></span><em>{team.people - team.registered} сул байр</em></div>
                    <h3>{team.title}</h3><p className="company"><Icon name="building" size={14}/>{team.company}</p>
                    <div className="team-facts"><div><span>Ажиллах өдөр</span><b><Icon name="calendar" size={15}/>{team.date}</b></div><div><span>Цалин</span><b><Icon name="wallet" size={15}/>{team.salary}</b></div></div>
                    <div className="requirements"><span>Шаардлага</span><p>{team.requirements.map(item => <b key={item}>{item}</b>)}</p></div>
                    <div className="capacity"><p><span>Багийн бүрдэлт</span><b>{team.registered}/{team.people} хүн</b></p><i><span style={{ width: `${team.registered / team.people * 100}%` }}/></i></div>
                    <div className="team-actions"><button className="secondary" onClick={() => setDetailJob(team)}>Дэлгэрэнгүй</button><button className="primary" onClick={() => chooseTeamJob(team)} disabled={isApplied(team.id)}><Icon name="users" size={17}/>{isApplied(team.id) ? 'Хүсэлт илгээсэн' : 'Багийн хүсэлт гаргах'}</button></div>
                  </article>)}
                </div>
              </>}
            </>
          )}

          {screen === 'location' && (
            <>
              <div className={`permission ${locationShared ? 'success' : ''}`}>
                <span><Icon name={locationShared ? 'check' : 'navigation'} size={22}/></span>
                <div><b>{locationShared ? 'Байршил амжилттай хуваалцлаа' : 'Одоогийн байршлаа хуваалцах'}</b><p>{locationShared && coordinates ? `Таны байршил: ${coordinates.lat.toFixed(3)}, ${coordinates.lng.toFixed(3)}` : 'Байршлын мэдээллийг зөвхөн ойролцоох ажлын байр харуулахад ашиглана.'}</p></div>
                {!locationShared && <button className="primary" onClick={shareLocation}>Байршил хуваалцах</button>}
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
                <div><h2>{profileDraft.name || profile.name || 'Ажил хайгч'}</h2><p>Цагийн ажил хайгч · {profileDraft.location || profile.location || 'Улаанбаатар хот'}</p><span>Профайл бүрдэлт <b>90%</b></span></div>
                <button className="secondary" onClick={() => editingProfile ? void saveProfile() : setEditingProfile(true)}>{editingProfile ? 'Хадгалах' : 'Хувийн мэдээлэл засах'}</button>
              </div>
              {savedProfile && <div className="saved-message"><Icon name="check" size={18}/><div><b>Мэдээлэл хадгалагдлаа</b><span>Таны ур чадвар, боломжит цаг амжилттай шинэчлэгдлээ.</span></div></div>}
              <div className="form-section">
                <div className="form-title"><span>1</span><div><h3>Хувийн мэдээлэл</h3><p>Бүртгэлтэй үндсэн мэдээлэл</p></div></div>
                <div className="profile-fields">
                  <label>Овог, нэр<input disabled={!editingProfile} value={profileDraft.name} onChange={event => setProfileDraft({ ...profileDraft, name: event.target.value })}/></label>
                  <label>Утасны дугаар<input disabled={!editingProfile} value={profileDraft.phone} onChange={event => setProfileDraft({ ...profileDraft, phone: event.target.value })}/></label>
                  <label>И-мэйл хаяг<input disabled={!editingProfile} value={profileDraft.email} onChange={event => setProfileDraft({ ...profileDraft, email: event.target.value })}/></label>
                  <label>Байршил<input disabled={!editingProfile} value={profileDraft.location} onChange={event => setProfileDraft({ ...profileDraft, location: event.target.value })}/></label>
                </div>
              </div>
              <div className="form-section">
                <div className="form-title"><span>2</span><div><h3>Боломжит өдрүүд, цаг</h3><p>Ажиллах боломжтой хуваариа бүртгэж, засна уу.</p></div></div>
                <div className="schedule-table">
                  {['Даваа', 'Мягмар', 'Лхагва', 'Пүрэв', 'Баасан', 'Бямба', 'Ням'].map((day, index) => {
                    const item = profileDraft.availability.find(entry => entry.day === day) ?? { day, enabled: index !== 2, start: index > 4 ? '09:00' : '18:00', end: index > 4 ? '18:00' : '23:00' };
                    return <div key={day}><label><input type="checkbox" checked={item.enabled} disabled={!editingProfile} onChange={event => updateAvailability(day, { enabled: event.target.checked })}/><span/><b>{day}</b></label><input type="time" value={item.start} disabled={!editingProfile || !item.enabled} onChange={event => updateAvailability(day, { start: event.target.value })}/><em>—</em><input type="time" value={item.end} disabled={!editingProfile || !item.enabled} onChange={event => updateAvailability(day, { end: event.target.value })}/></div>;
                  })}
                </div>
              </div>
              <div className="form-actions"><button className="primary" onClick={() => void saveProfile()}><Icon name="check" size={17}/>Мэдээлэл хадгалах</button></div>
            </section>
          )}

          {screen === 'applications' && (
            <>
              <div className="application-stats">
                <div><span><Icon name="file"/></span><p><b>{applications.length}</b><small>Нийт хүсэлт</small></p></div>
                <div><span><Icon name="clock"/></span><p><b>{applications.filter(item => item.status === 'Хүлээгдэж буй').length}</b><small>Хянагдаж буй</small></p></div>
                <div><span><Icon name="users"/></span><p><b>{applications.filter(item => item.status === 'Зөвшөөрсөн').length}</b><small>Зөвшөөрсөн</small></p></div>
              </div>
              <section className="applications-list">
                <div className="applications-head"><div><h2>Илгээсэн хүсэлтүүд</h2><p>Таны ганцаарчилсан болон багийн ажлын хүсэлтүүд</p></div><button className="secondary" onClick={() => goTo('search')}>+ Шинэ ажил хайх</button></div>
                {applications.length === 0 ? <div className="empty"><Icon name="file" size={28}/><b>Хүсэлт илгээгээгүй байна</b><p>Ажил хайх хэсгээс сонирхсон ажлаа сонгоно уу.</p></div> :
                  applications.map(job => <article className="application-row" key={job.applicationId}><CompanyLogo job={job}/><div><h3>{job.title}</h3><p>{job.company} · {job.category}{job.teamName ? ` · ${job.teamName} (${job.participantCount} гишүүн)` : ''}</p><small>Илгээсэн: {job.date}</small></div><span className={`review-status ${job.status === 'Зөвшөөрсөн' ? 'approved' : job.status === 'Татгалзсан' ? 'rejected' : ''}`}>{job.status}</span><button onClick={() => setDetailJob(job)}>Мэдээлэл харах <Icon name="arrow" size={14}/></button></article>)}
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
                    {selectedJob.kind === 'team' && <div className="apply-section team-select-section"><div className="apply-title"><span><Icon name="users" size={15}/></span><div><h3>Багаа сонгох</h3><p>Хүсэлтийг зөвхөн ахлагч илгээнэ. Ахлагч, зөвшөөрсөн гишүүдийн тоо ажлын сул орон тоонд багтах ёстой.</p></div></div><select value={selectedTeamId} onChange={event => setSelectedTeamId(event.target.value)}><option value="">Багаа сонгоно уу</option>{teams.filter(team => team.isLeader && team.membershipStatus === 'accepted' && team.memberCount >= 2).map(team => <option key={team.id} value={team.id}>{team.teamName} · {team.memberCount} гишүүн</option>)}</select>{!teams.some(team => team.isLeader && team.membershipStatus === 'accepted' && team.memberCount >= 2) && <button className="secondary" onClick={() => { setSelectedJob(null); setWorkType('team'); goTo('search'); }}>Эхлээд баг үүсгэх эсвэл гишүүдийн хүсэлтийг шийдэх</button>}</div>}
                    <div className="apply-section"><div className="apply-title"><span>1</span><div><h3>Холбоо барих мэдээлэл</h3><p>Ажил олгогч тантай холбогдох мэдээлэл</p></div></div><div className="field-grid"><label>Овог, нэр<input value={contact.name} onChange={event => setContact({ ...contact, name: event.target.value })} required/></label><label>Утасны дугаар<input value={contact.phone} onChange={event => setContact({ ...contact, phone: event.target.value })} required/></label><label>И-мэйл хаяг<input type="email" value={contact.email} onChange={event => setContact({ ...contact, email: event.target.value })}/></label><label>Нас<input type="number" min="14" max="100" value={contact.age} onChange={event => setContact({ ...contact, age: event.target.value })}/></label></div></div>
                    <div className="apply-section"><div className="apply-title"><span>2</span><div><h3>Товч танилцуулга</h3><p>Тус ажилд яагаад тохирохоо товч бичнэ үү.</p></div></div><textarea value={experience} onChange={event => setExperience(event.target.value)}/></div>
                    <button className="primary submit" onClick={() => void sendApplication()}><Icon name="send" size={17}/>Хүсэлт илгээх</button>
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
          <section><h3>Ажлын тухай</h3><p>{detailJob.description}</p></section>
          <section><h3>Тавигдах шаардлага</h3><ul>{(Array.isArray(detailJob.requirements) ? detailJob.requirements : detailJob.requirements.split(';').map(item => item.trim()).filter(Boolean)).map((item, index) => <li key={`${detailJob.id}-${index}`}>{item}</li>)}</ul></section>
          <div className="detail-actions"><button className="secondary" onClick={() => setDetailJob(null)}>Хаах</button><button className="primary" disabled={isApplied(detailJob.id)} onClick={() => { const job = detailJob; setDetailJob(null); job.kind === 'team' ? chooseTeamJob(job) : chooseJob(job); }}>{isApplied(detailJob.id) ? 'Хүсэлт илгээсэн' : detailJob.kind === 'team' ? 'Багийн хүсэлт гаргах' : 'Хүсэлт илгээх'}</button></div>
        </aside>
      </div>}
    </div>
  );
}

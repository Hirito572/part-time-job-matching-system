# Цагийн ажил зуучлалын систем

## Веб интерфэйс

- `/` — хэрэглэгчийн төрлөө сонгох нүүр хуудас.
- `/login/job-seeker`, `/login/employer` — хоёр төрлийн email/password нэвтрэх хуудас.
- `/register/job-seeker`, `/register/employer` — тус тусын шинэ бүртгэлийн хуудас.
- `/job-seeker`, `/employer` — нэвтэрсэн хэрэглэгчид зориулсан тусдаа dashboard.

Хоёр dashboard Django REST API-аар нэг өгөгдлийн сантай холбогдоно. Email болон нууц үгээр бүртгүүлж, тухайн хэрэглэгчийн төрөлд тохирсон dashboard-д нэвтэрнэ. Dashboard болон хувийн мэдээлэлд хандахад JWT эрхийн шалгалт хийнэ. Ажил хайгч зар хайж хүсэлт илгээх, ажил олгогч өөрийн зар нэмэх/засах/архивлах, ирсэн хүсэлтийг зөвшөөрөх/татгалзах боломжтой.

Локал орчинд репогийн root хавтсанд `docker compose up --build` ажиллуулаад `http://localhost:3000` нээнэ. Backend container эхлэхдээ `migrate` ажиллуулж SQLite өгөгдлийн санг бэлдэнэ.

Локал орчинд migration хийгдсэний дараа нэвтрэх дэлгэц дээр туршилтын бүртгэлүүд харагдана. Бүртгэлийн мэдээлэл:

- Ажил олгогч: `employer.demo@example.com` / `DemoPass123!`
- Ажил хайгч: `seeker.demo@example.com` / `DemoPass123!`

Үндсэн endpoint-ууд:

- `POST /api/auth/register/` — ажил хайгч эсвэл ажил олгогчийн бүртгэл үүсгээд JWT буцаана.
- `POST /api/auth/login/` — email, нууц үг, хэрэглэгчийн төрлөөр нэвтрүүлнэ.
- `GET /api/auth/me/` — нэвтэрсэн хэрэглэгчийн төрөл, профайлыг буцаана.
- `POST /api/auth/token/refresh/` — хугацаа дууссан access token-ийг шинэчилнэ.

- `GET /api/jobs/` — ажил хайгчийн ганцаарчилсан болон багийн ажлын зар; `kind`, `q`, `category`, `schedule`, `lat`, `lng`, `radius` шүүлтүүртэй.
- `/api/employer/jobs/` — ажил олгогчийн зарууд; `POST` үүсгэнэ.
- `/api/employer/jobs/<id>/` — зар шинэчлэх (`PATCH`) эсвэл архивлах (`DELETE`).
- `/api/employer/applications/` болон `/api/employer/applications/<id>/` — ирсэн хүсэлтүүд ба төлөвийн шийдвэр.
- `/api/employer/profile/`, `/api/job-seeker/profile/` — профайл унших, шинэчлэх.
- `/api/job-seeker/applications/` — ажил хайгчийн хүсэлтүүдийг харах (`GET`) болон шинээр илгээх (`POST`).

---

## Лабораторийн ажил №1

### Багийн мэдээлэл

| № | Нэр | Оюутны код | Scrum үүрэг |

|---|---|---|---|

| 1 | Э. Мөнх-Очир  | B232270022 | Development Team, PO |

| 2 | Т. Оюунжаргал | B232270149 | Development Team  |

| 3 | Б. Азтүшиг    | B232270014 | Development Team, SM |

### Scrum Roles

- ****Product Owner (PO):**** Э. Мөнх-Очир

- ****Scrum Master (SM):**** Б. Азтүшиг

- ****Development Team:**** Бүх багийн гишүүд

> PO болон SM-ийн үүргийг багийн гишүүдтэй ярилцаж тохирсны дараа шинэчилнэ.

### Төслийн нэр

****Цагийн ажил зуучлалын систем****

****English:**** Part-Time Job Matching System

### Төслийн зорилго

Ажил хайгч болон ажил олгогчийг хялбар холбож, ажил хайгчид өөрийн ур чадвар, боломжит цаг, байршил болон ажлын сонирхолд тохирсон цагийн ажлыг олох боломжийг бүрдүүлэх.

### Лабораторийн зорилго

Энэхүү лабораторийн ажлаар:

- Scrum багийн үүргүүдийг тодорхойлох

- Git ашиглан хувилбарын удирдлага хийх

- GitHub repository ашиглах

- README файл үүсгэх

- Commit болон Push хийх

- Багаар хамтран ажиллах Git workflow-той танилцах

### Ашигласан технологи

- Git

- GitHub

- Visual Studio Code

- Markdown

### Repository

GitHub repository:

`https://github.com/Hirito572/part-time-job-matching-system`

### Төлөв

- [x] Git суулгасан

- [x] Git тохиргоо хийсэн

- [x] GitHub repository үүсгэсэн

- [x] Repository-г local орчинд clone хийсэн

- [x] README.md үүсгэсэн

- [x] README шинэчлэх

- [x] Commit хийх

- [x] GitHub руу Push хийх


---

## Лаборатори 2 — User Story ба Product Backlog

### Зорилго

Цагийн ажил зуучлалын системийн хэрэглэгчдийн хэрэгцээг тодорхойлж, User Story хэлбэрээр баримтжуулан, хөгжүүлэлтийн ажлын дарааллыг Product Backlog болгон зохион байгуулах.

### Хийгдсэн ажил

- Төслийн зорилго, шийдвэрлэх асуудал болон үндсэн функцуудыг тодорхойлсон.

- Ажил хайгч болон ажил олгогчийн хэрэгцээнд тулгуурлан 15 User Story боловсруулсан.

- User Story бүрд Priority болон шаардлагатай тэмдэглэлүүдийг тодорхойлсон.

- INVEST зарчмаар User Story-нуудыг үнэлсэн.

- GitHub Issues дээр User Story-нуудыг бүртгэсэн.

- GitHub Projects дээр Product Backlog үүсгэж, ажлуудыг эрэмбэлсэн.

### Үр дүн

Системийн үндсэн шаардлагуудыг User Story хэлбэрээр тодорхойлж, цаашдын Sprint төлөвлөлтөд ашиглах Product Backlog бүрдүүлсэн.

### Ашигласан хэрэгсэл

- GitHub Issues

- GitHub Projects

- Markdown


---

## Лабораторийн ажил №3 — Story Point ба Sprint Planning

### 1. Төслийн мэдээлэл

| Үзүүлэлт | Мэдээлэл |

|---|---|

| Төслийн нэр | Цагийн ажил зуучлалын систем |

| Англи нэр | Part-Time Job Matching System |

| Хичээл | Программ хангамжийн инженерчлэлийн төсөл |

| Арга зүй | Scrum |

| Лабораторийн ажил | №3 — Story Point ба Sprint Planning |

| GitHub Repository | [part-time-job-matching-system](https://github.com/Hirito572/part-time-job-matching-system) |

### 2. Багийн бүрэлдэхүүн ба үүрэг

| № | Овог, нэр | Оюутны код | Scrum үүрэг |

|---|---|---|---|

| 1 | Э. Мөнх-Очир | B232270022 | Product Owner (PO) |

| 2 | Б. Азтүшиг | B232270014 | Scrum Master (SM) |

| 3 | Т. Оюунжаргал | B232270149 | Development Team |

### 3. Лабораторийн ажлын зорилго

Story Point ашиглан User Story-уудын ажлын хэмжээг үнэлэх, багийн хүчин чадлыг тооцоолох, эхний Sprint-д хэрэгжүүлэх ажлуудыг сонгох, Sprint Goal тодорхойлох болон сонгосон User Story-уудыг техникийн Task болгон задлах зорилготой.

### 4. Төслийн товч танилцуулга

Цагийн ажил зуучлалын систем нь ажил хайгч болон ажил олгогчийг холбож, ажил хайгчдад байршил, ур чадвар, боломжит ажиллах цаг болон ажлын нөхцөлдөө тохирсон ажил хайх боломж олгоно.

Системийн үндсэн боломжууд:

- Ажил хайгч бүртгэл үүсгэх.

- Профайл болон ур чадварын мэдээлэл удирдах.

- Боломжит ажиллах цагаа бүртгэх.

- Байршил болон ажлын нөхцөлөөр ажил хайх.

- Ажлын зарын дэлгэрэнгүй мэдээлэл харах.

- Ажилд хүсэлт илгээх.

- Ажил олгогч ажлын зар үүсгэх, ирсэн хүсэлтүүдийг боловсруулах.

### 5. Story Point үнэлгээ

#### 5.1. Story Point-ийн тухай

Story Point нь User Story-г хэрэгжүүлэх ажлын харьцангуй хэмжээ, төвөгшил болон эрсдэлийг илэрхийлнэ. Энэ нь шууд хугацааны нэгж биш.

Үнэлгээнд Fibonacci дарааллыг ашиглав:

`0, 1, 2, 3, 5, 8, 13, 20, 40, 100`

#### 5.2. Planning Poker

Багийн гишүүд Planning Poker аргыг ашиглан User Story бүрийн төвөгшил, ажлын хэмжээ болон эрсдэлийг харгалзан Story Point үнэлгээ хийсэн. Fibonacci дарааллыг ашиглан үнэлгээг харьцуулж, User Story бүрийн анхны Story Point утгыг тогтоосон.

Үнэлгээний үр дүнг GitHub Projects-ийн `Story Points` талбарт бүртгэж, Sprint Planning-д ашигласан.

#### 5.3. User Story-уудын үнэлгээ

| ID | User Story | Priority | Story Points |

|---|---|---|---:|

| US-01 | Ажил хайгч шинэ бүртгэл үүсгэх | High | 1 |

| US-02 | Ажил хайгч профайлын мэдээллээ удирдах | High | 2 |

| US-03 | Ажил хайгч ур чадвараа бүртгэх | High | 2 |

| US-04 | Ажил хайгч боломжит ажиллах цагаа бүртгэх | High | 2 |

| US-05 | Ажил хайгч хайлтын байршил болон радиусаа сонгох | High | 3 |

| US-06 | Ажил хайгч ажлыг нөхцөлөөр хайх | High | 3 |

| US-07 | Ажил хайгч ажлын зарын дэлгэрэнгүй мэдээллийг харах | High | 1 |

| US-08 | Ажил хайгч тохирох ажилд хүсэлт илгээх | High | 2 |

| US-09 | Ажил хайгч илгээсэн хүсэлтийн төлөвөө харах | Medium | 1 |

| US-10 | Ажил хайгч өөрт тохирох ажлын санал авах | Medium | 5 |

| US-11 | Ажил хайгч тохирох шинэ ажлын мэдэгдэл авах | Medium | 3 |

| US-12 | Ажил хайгч баг үүсгэж, гишүүд урих | Medium | 5 |

| US-13 | Ажил хайгч багаараа ажилд хүсэлт гаргах | Medium | 5 |

| US-14 | Ажил олгогч ажил зарлах | High | 3 |

| US-15 | Ажил олгогч ирсэн хүсэлтүүдийг боловсруулах | High | 3 |

| | ****Нийт**** | | ****41 SP**** |

### 6. Багийн хүчин чадал

#### 6.1. Тооцоололд ашигласан үзүүлэлт

| Үзүүлэлт | Утга |

|---|---:|

| Багийн гишүүдийн тоо | 3 |

| Нэг гишүүний өдөрт ажиллах боломжит хугацаа | 2 цаг |

| Sprint-ийн ажлын өдөр | 5 өдөр |

| Үр ашигтай ажиллах коэффициент | 0.6 |

#### 6.2. Хүчин чадлын тооцоо

****Томьёо:****

`Capacity = Гишүүдийн тоо × Өдөрт ажиллах цаг × Ажлын өдөр × Коэффициент`

`Capacity = 3 × 2 × 5 × 0.6 = 18 SP`

Иймээс багийн эхний Sprint-ийн тооцоолсон хүчин чадал ****18 SP**** байна.

### 7. Sprint 1 Backlog

Багийн хүчин чадал болон User Story-уудын ач холбогдлыг харгалзан Sprint 1-д дараах 8 User Story-г сонгов.

| ID | User Story | Story Points |

|---|---|---:|

| US-01 | Ажил хайгч шинэ бүртгэл үүсгэх | 1 |

| US-02 | Ажил хайгч профайлын мэдээллээ удирдах | 2 |

| US-03 | Ажил хайгч ур чадвараа бүртгэх | 2 |

| US-04 | Ажил хайгч боломжит ажиллах цагаа бүртгэх | 2 |

| US-06 | Ажил хайгч ажлыг нөхцөлөөр хайх | 3 |

| US-07 | Ажил хайгч ажлын зарын дэлгэрэнгүй мэдээллийг харах | 1 |

| US-08 | Ажил хайгч тохирох ажилд хүсэлт илгээх | 2 |

| US-14 | Ажил олгогч ажил зарлах | 3 |

| | ****Нийт**** | ****16 SP**** |

#### 7.1. Sprint-ийн хүчин чадлын харьцуулалт

| Үзүүлэлт | Утга |

|---|---:|

| Багийн хүчин чадал | 18 SP |

| Sprint 1-ийн төлөвлөсөн ачаалал | 16 SP |

| Үлдсэн хүчин чадал | 2 SP |

`18 SP − 16 SP = 2 SP`

Sprint 1-д сонгосон ажлын хэмжээ багийн тооцоолсон хүчин чадлаас хэтрээгүй.

### 8. Sprint Goal

****Sprint Goal:****

Ажил хайгч бүртгэл үүсгэж, профайл болон ур чадвараа бүрдүүлэн ажил хайж, сонгосон ажилдаа хүсэлт гаргах; ажил олгогч ажил зарлаж, ирсэн хүсэлтийг боловсруулах үндсэн боломжийг бий болгох.

#### Хүлээгдэж буй үр дүн

- Ажил хайгч бүртгэл үүсгэх.

- Профайл болон ур чадварын мэдээллээ бүртгэх.

- Боломжит ажиллах цагаа бүртгэх.

- Ажлын зар хайж, дэлгэрэнгүй мэдээлэл харах.

- Ажилд хүсэлт илгээх.

- Ажил олгогч ажлын зар үүсгэх.

### 9. Sprint 1-ийн техникийн Task-ууд

Сонгосон User Story бүрийг хэрэгжүүлэхэд шаардлагатай жижиг техникийн Task болгон задалсан. Task-уудыг GitHub Projects дээр холбогдох User Story-ийн `Sub-issues` хэсэгт бүртгэсэн.

| User Story | Task ID | Task-ийн нэр |

|---|---|---|

| US-01 | T-01 | Бүртгэлийн форм боловсруулах |

| US-01 | T-02 | Бүртгэлийн өгөгдөл шалгах |

| US-01 | T-03 | Бүртгэлийн хүсэлт боловсруулах |

| US-02 | T-04 | Профайлын мэдээллийн талбар тодорхойлох |

| US-02 | T-05 | Профайл засварлах форм боловсруулах |

| US-02 | T-06 | Профайлын мэдээлэл хадгалах |

| US-03 | T-07 | Ур чадварын мэдээллийн талбар тодорхойлох |

| US-03 | T-08 | Ур чадвар нэмэх, засах интерфейс боловсруулах |

| US-03 | T-09 | Ур чадварыг хадгалж профайлтай холбох |

| US-04 | T-10 | Боломжит өдөр, цагийн өгөгдлийн бүтэц тодорхойлох |

| US-04 | T-11 | Боломжит өдөр, цаг сонгох интерфейс боловсруулах |

| US-04 | T-12 | Боломжит цагийг хадгалж шинэчлэх |

| US-06 | T-13 | Ажил хайх шүүлтүүрүүд тодорхойлох |

| US-06 | T-14 | Ажил хайх интерфейс боловсруулах |

| US-06 | T-15 | Хайлтын үр дүнг харуулах |

| US-07 | T-16 | Ажлын дэлгэрэнгүй мэдээллийн талбар тодорхойлох |

| US-07 | T-17 | Ажлын дэлгэрэнгүй хуудас боловсруулах |

| US-07 | T-18 | Сонгосон ажлын мэдээллийг харуулах |

| US-08 | T-19 | Ажилд хүсэлт илгээх интерфейс боловсруулах |

| US-08 | T-20 | Ажилд орох хүсэлтийн мэдээлэл тодорхойлох |

| US-08 | T-21 | Хүсэлт илгээж хадгалах |

| US-14 | T-22 | Ажлын зарын мэдээллийн талбар тодорхойлох |

| US-14 | T-23 | Ажил зарлах форм боловсруулах |

| US-14 | T-24 | Ажлын зарыг шалгаж хадгалах |

Нийт ****24 техникийн Task**** тодорхойлсон. Task бүрийн хариуцагч болон төлөвийг GitHub Projects дээр удирдаж байна.

### 10. GitHub Projects-ийн зохион байгуулалт

GitHub Projects ашиглан Product Backlog болон Sprint 1-ийн ажлуудыг удирдсан.

Төслийн самбарт дараах мэдээллийг бүртгэсэн:

- User Story болон Task-ийн нэр, дугаар.

- Priority.

- Story Points.

- Sprint.

- Assignee буюу хариуцсан гишүүн.

- Status буюу ажлын төлөв.

- User Story болон Sub-issues-ийн холбоос.

Ажлын төлөвийг `Todo`, `In Progress`, `Review`, `Done` гэсэн төлөвүүдээр удирдах боломжтой.

### 11. Sprint-ийн амжилтын шалгуур

Sprint Goal-д хүрсэн эсэхийг дараах шалгуураар үнэлнэ.

1. Ажил хайгч бүртгэл үүсгэх боломжтой байх.

2. Профайл болон ур чадварын мэдээлэл бүртгэх боломжтой байх.

3. Боломжит ажиллах цагаа бүртгэх боломжтой байх.

4. Ажил хайж, ажлын дэлгэрэнгүй мэдээлэл харах боломжтой байх.

5. Ажилд хүсэлт илгээх боломжтой байх.

6. Ажил олгогч ажлын зар үүсгэх боломжтой байх.

7. Сонгосон User Story-уудын хүлээн авах шалгуурыг хангах.

Эдгээр нь Sprint Goal-ийн амжилтыг үнэлэх шалгуур юм.

### 12. Дүгнэлт

Энэхүү лабораторийн ажлын хүрээнд төслийн 15 User Story-д Story Point үнэлгээ өгч, нийт ажлын хэмжээг 41 SP гэж тооцов. Гурван гишүүнтэй багийн хүчин чадлыг өдөрт хоёр цаг, таван ажлын өдөр, 0.6 коэффициент ашиглан 18 SP гэж тооцсон.

Үүний үндсэн дээр Sprint 1-д 8 User Story сонгож, нийт 16 SP-ийн ачаалал төлөвлөсөн. Сонгосон User Story-уудыг 24 техникийн Task болгон задалж, GitHub Projects дээр бүртгэн хариуцагч болон төлөвийг удирдах боломж бүрдүүлсэн.

Энэ төлөвлөлт нь эхний Sprint-ийн ажлын хүрээг тодорхойлж, багийн хүчин чадалд нийцсэн ажлын төлөвлөгөө гаргахад тусалсан.


---

## Лаборатори 4 — Kanban ба Lean зарчим

### 1. Зорилго

Энэхүү лабораторийн ажлын зорилго нь Kanban аргыг ашиглан хөгжүүлэлтийн ажлын урсгалыг зохион байгуулах, Work In Progress (WIP) хязгаар тогтоох, Lead Time болон Cycle Time-ийг ойлгон тооцоолох, Lean-ийн үрэлгэн зардлуудыг тодорхойлоход оршино.

### 2. Ашигласан хэрэгсэл

- GitHub Issues

- GitHub Projects

- GitHub Markdown

- Visual Studio Code

### 3. Kanban самбар

Төслийн ажлын урсгалыг GitHub Projects дээр Kanban Board хэлбэрээр зохион байгуулсан.

****Kanban самбарын нэр:**** `Lab 4 - Kanban Board`

#### 3.1. Ажлын төлөвүүд

| Төлөв | Тайлбар |

|---|---|

| Todo | Эхлээгүй, хийхээр төлөвлөсөн ажил |

| In Progress | Одоогоор гүйцэтгэж буй ажил |

| Review | Дууссан ажлыг шалгаж, хянах үе шат |

| Done | Бүрэн дууссан ажил |

Ажлын урсгал:

`Todo → In Progress → Review → Done`

#### 3.2. Kanban самбарын зохион байгуулалт

GitHub Projects дээр өмнө нь үүсгэсэн 15 User Story-г Kanban Board-д байршуулсан.

- Эхлээгүй ажлууд `Todo` төлөвт байна.

- Ажил бодитоор эхлэхэд `In Progress` төлөвт шилжүүлнэ.

- Шалгах шаардлагатай ажил `Review` төлөвт шилжинэ.

- Шалгаж дууссан ажлыг `Done` төлөвт шилжүүлнэ.

### 4. WIP хязгаарлалт

#### 4.1. WIP гэж юу вэ?

WIP (**Work In Progress**) нь нэгэн зэрэг гүйцэтгэж болох ажлын дээд хэмжээг илэрхийлнэ. WIP хязгаарлалт нь олон ажлыг зэрэг эхлүүлэхээс сэргийлж, эхэлсэн ажлаа дуусгахад анхаарахад тусална.

#### 4.2. Тогтоосон WIP хязгаар

| Kanban багана | WIP хязгаар | Тайлбар |

|---|---:|---|

| Todo | Хязгааргүй | Хийхээр төлөвлөсөн ажлууд |

| In Progress | 3 | Нэгэн зэрэг хамгийн ихдээ 3 ажил |

| Review | 2 | Нэгэн зэрэг хамгийн ихдээ 2 ажил |

| Done | Хязгааргүй | Дууссан ажлууд |

#### 4.3. WIP хязгаарын дүрэм

1. `In Progress` баганад 3-аас олон ажил зэрэг байршуулахгүй.

2. `Review` баганад 2-оос олон ажил зэрэг байршуулахгүй.

3. WIP хязгаарт хүрсэн үед шинэ ажил эхлүүлэхээс өмнө өмнөх ажлыг дуусгах эсвэл дараагийн шатанд шилжүүлэхэд анхаарна.

4. Ажлын төлөвийг бодит гүйцэтгэлд үндэслэн шинэчилнэ.

GitHub Projects дээр `In Progress` баганын хязгаарыг 3, `Review` баганын хязгаарыг 2 болгон тохируулсан.

### 5. Lead Time ба Cycle Time

#### 5.1. Lead Time

****Lead Time**** гэдэг нь ажил үүссэнээс эхлээд бүрэн дуусах хүртэлх нийт хугацаа юм.

#### 5.2. Cycle Time

****Cycle Time**** гэдэг нь ажил бодитоор хийгдэж эхэлснээс бүрэн дуусах хүртэлх хугацаа юм.

#### 5.3. Хоорондын хамаарал

`Lead Time = Хүлээх хугацаа + Cycle Time`

Lead Time нь хүлээсэн хугацааг багтаадаг бол Cycle Time нь ажил эхэлснээс хойших хугацааг илэрхийлнэ.

#### 5.4. Жишээ тооцоолол

Доорх огноонууд нь зөвхөн тайлбарлах зориулалттай жишээ бөгөөд төслийн бодит хэмжилт биш.

| Үйл явдал | Огноо |

|---|---|

| US-01 ажил үүссэн | 10-р сарын 1 |

| US-01 ажил эхэлсэн | 10-р сарын 3 |

| US-01 ажил дууссан | 10-р сарын 6 |

****Lead Time:****

10-р сарын 1-ээс 10-р сарын 6 хүртэл = 5 хоног.

****Cycle Time:****

10-р сарын 3-аас 10-р сарын 6 хүртэл = 3 хоног.

****Хүлээх хугацаа:****

10-р сарын 1-ээс 10-р сарын 3 хүртэл = 2 хоног.

Иймээс:

`Lead Time = 2 + 3 = 5 хоног`

Бодит хэмжилт хийхийн тулд ажил үүссэн, ажиллаж эхэлсэн болон дууссан огноог бүртгэх шаардлагатай.

### 6. Lean-ийн 7 үрэлгэн зардал

Lean зарчим нь хэрэглэгчид үнэ цэн өгөхгүй үйл ажиллагааг багасгаж, ажлын урсгалыг сайжруулахад чиглэнэ.

| № | Үрэлгэн зардал | Манай төсөл дээрх жишээ |

|---:|---|---|

| 1 | Илүүдэл үйлдвэрлэл | Хэрэглэгчийн шаардлагагүй функцийг урьдчилан хөгжүүлэх |

| 2 | Хүлээлт | Шаардлага тодруулах, шийдвэр гаргах эсвэл хариу авахыг хүлээх |

| 3 | Илүү боловсруулалт | Шаардлагагүй нарийн тохиргоо болон нэмэлт функц хийх |

| 4 | Согог | Алдаатай шаардлага эсвэл кодын улмаас ажлыг дахин хийх |

| 5 | Шаардлагагүй тээвэрлэлт | Ижил мэдээллийг олон газар давхар дамжуулах |

| 6 | Илүүдэл нөөц | Хэт олон эхэлсэн боловч дуусаагүй ажил хуримтлуулах |

| 7 | Шаардлагагүй хөдөлгөөн | Хэрэгтэй мэдээллийг олохын тулд олон файл, хуудас хооронд шилжих |

#### 6.1. Үрэлгэн зардлыг бууруулах арга

- User Story-г хөгжүүлж эхлэхээс өмнө шаардлагыг тодорхой болгох.

- WIP хязгаар мөрдөж, дуусаагүй ажлын тоог хянах.

- Хэрэглэгчид үнэ цэн өгөх үндсэн функцүүдийг түрүүлж хөгжүүлэх.

- Алдааг эрт илрүүлж, дахин ажиллах шаардлагыг багасгах.

- GitHub Issues болон Projects ашиглан ажлын мэдээллийг нэг дор зохион байгуулах.

### 7. Дүгнэлт

Энэхүү лабораторийн ажлаар Цагийн ажил зуучлалын системийн GitHub Projects дээр Kanban Board үүсгэж, ажлын урсгалыг `Todo`, `In Progress`, `Review`, `Done` гэсэн дөрвөн төлөвөөр зохион байгуулсан. Мөн `In Progress` баганад 3, `Review` баганад 2 гэсэн WIP хязгаарлалт тохируулсан.

Lead Time болон Cycle Time-ийн ялгаа, тэдгээрийн тооцооллыг жишээгээр тайлбарлаж, Lean-ийн 7 үрэлгэн зардлыг төслийн нөхцөлтэй холбон тодорхойлсон.

Бодит Lead Time болон Cycle Time-ийг ажил эхэлж, дууссан огноонууд бүртгэгдсэний дараа хэмжиж, цаашдын хөгжүүлэлтийн явцад ажлын урсгалыг сайжруулахад ашиглана.

### 8. Repository

[Цагийн ажил зуучлалын систем — GitHub Repository](https://github.com/Hirito572/part-time-job-matching-system)


---

## Лабораторийн ажил №6 — Git хамтын ажиллагаа

Энэ хэсэгт feature branch үүсгэх болон багийн хамтын хөгжүүлэлтийг харуулсан.

Feature: Мэндчилгээний мессеж

Feature: Тавтай морил мессеж

## Лабораторийн ажил №7: GitHub Actions ашиглан CI Pipeline байгуулах

Цагийн ажил зуучлалын системийн репозиторт GitHub Actions ашиглан CI pipeline байгуулсан. Workflow нь `push` болон `pull_request` үйлдлээр автоматаар ажиллаж, Node.js орчныг тохируулан тестүүдийг ажиллуулдаг.

Эхний ажиллуулалтаар хоёр тест амжилттай болж, workflow ногоон төлөвтэй дууссан. Дараа нь нэг тестийн хүлээгдэж буй утгыг зориудаар буруу болгосноор `AssertionError` үүсэж, workflow амжилтгүй болсон. Алдааны логийг шалгасны дараа тестийн утгыг буцаан засаж, гурав дахь ажиллуулалтаар CI дахин амжилттай болсон.

****Дүгнэлт:**** GitHub Actions нь кодын өөрчлөлт бүрийн дараа тестийг автоматаар ажиллуулж, алдааг эрт илрүүлэх боломж олгодог.

**---**

---


---

## Лабораторийн ажил №8 — Dockerfile бичих, Image бүтээх, ажиллуулах

### 1. Лабораторийн зорилго

Цагийн ажил зуучлалын системийн frontend болон backend хэсгийг Docker ашиглан контейнержуулж, Docker Compose-оор зэрэг ажиллуулах, Docker Layer Caching-ийн зарчмыг турших.

### 2. Ашигласан технологи

- Docker Desktop

- Docker Compose

- Next.js 16.4.6

- Node.js 22 Alpine

- Python 3.14

- Django 5.2.19

### 3. Dockerfile

Төслийн frontend болон backend хэсэгт тус тус Dockerfile үүсгэсэн.

****Frontend:**** `frontend/Dockerfile`

```dockerfile

FROM node:22-alpine

WORKDIR /app

COPY package*.json ./

RUN npm ci

COPY . .

RUN npm run build

EXPOSE 3000

CMD ["npm", "start"]

```

****Backend:**** `backend/Dockerfile`

```dockerfile

FROM python:3.14-slim

WORKDIR /app

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]

```

Dependency файлуудыг эхэлж хуулж суулгаснаар эх код өөрчлөгдөх үед dependency суулгах layer-үүдийг дахин ажиллуулахгүй байх боломж бүрдүүлсэн.

### 4. Docker Compose

Төслийн үндсэн хавтсанд `docker-compose.yml` үүсгэж, frontend болон backend сервисүүдийг хамтад нь ажиллуулсан.

| Сервис | Хаяг |

|---|---|

| Frontend | http://localhost:3000 |

| Backend | http://localhost:8000 |

| Backend API | http://localhost:8000/api/health/ |

Контейнеруудыг ажиллуулах:

```bash

docker compose up --build -d

```

Контейнеруудын төлөв шалгах:

```bash

docker compose ps

```

### 5. Backend API холболтын шалгалт

Backend API-г дараах командаар шалгасан:

```bash

curl http://localhost:8000/api/health/

```

Амжилттай хариу:

```json

{

&#x20; "status": "ok",

&#x20; "message": "Part-Time Job Matching API is running"

}

```

Frontend дээр backend API-ийн холболтын төлөвийг амжилттай харуулсан.

### 6. Docker Layer Caching туршилт

Frontend-ийн `src/app/page.tsx` файлд дараах текстийг нэмсэн:

```tsx

\<p>Docker Layer Caching Test\</p>

```

Дараа нь Docker image-үүдийг дахин build хийсэн:

```bash

docker compose --progress=plain build

```

Build-ийн үр дүнд:

- Backend-ийн `requirements.txt` болон `pip install` layer-үүд `CACHED` төлөвтэй байсан.

- Frontend-ийн `npm ci` layer `CACHED` төлөвтэй байсан.

- Frontend-ийн `COPY . .` layer дахин ажилласан.

- Frontend-ийн `RUN npm run build` дахин ажиллаж, production build амжилттай болсон.

Ингэснээр өөрчлөгдөөгүй dependency layer-үүд cache ашиглаж, өөрчлөгдсөн эх кодын layer дахин ажиллаж байгааг баталгаажуулсан.

### 7. Screenshot болон нотолгоо

| № | Файлын нэр | Тайлбар |

|---|---|---|

| 1 | `screenshots/docker-frontend-api.png` | Frontend болон Backend API холболт |

| 2 | `screenshots/docker-layer-cache.png` | Browser дээрх Docker Layer Caching Test |

| 3 | `screenshots/docker-build-output.png` | Docker image build болон layer caching-ийн Terminal output |

### 8. Дүгнэлт

Энэхүү лабораторийн ажлаар Цагийн ажил зуучлалын системийн frontend болон backend хэсгийг Docker ашиглан контейнержуулж, Docker Compose-оор зэрэг ажиллуулсан. Backend API-ийн health endpoint болон frontend-ийн холболтыг шалгаж, Docker image build амжилттай болсныг баталгаажуулсан.

Мөн эх кодод жижиг өөрчлөлт оруулж дахин build хийхэд dependency layer-үүд cache ашиглаж, өөрчлөгдсөн эх кодын layer болон production build дахин ажиллаж байгааг ажигласан. Ингэснээр Docker Layer Caching-ийн зарчимтай танилцсан.


---

## Lab 9 — Minikube Kubernetes Deployment and Service

### Objective

Deploy the Part-Time Job Matching System backend to a local Kubernetes cluster using Minikube.

### Environment

- Kubernetes: Minikube

- Driver: Docker

- Backend Docker image: `part-time-backend:1.0`

### Deployment

- Created `k8s/deployment.yaml`.

- Configured 3 replicas for the backend.

- Applied the Deployment using `kubectl apply`.

- Verified that all 3 Pods were running.

### Service

- Created `k8s/service.yaml`.

- Configured a NodePort Service on port `30080`.

- Verified the backend health endpoint:

&#x20; `GET /api/health/`

- Received a successful response:

&#x20; `{"status": "ok", "message": "Part-Time Job Matching API is running"}`

### Self-Healing Test

Deleted one running Pod manually using `kubectl delete pod`.

Kubernetes automatically created a replacement Pod, maintaining 3 running replicas.

### Evidence

- `screenshots/lab09-deployment-running.png`

- `screenshots/lab09-self-healing.png`

### Kubernetes Configuration

- `k8s/deployment.yaml`

- `k8s/service.yaml`

---

## Лабораторийн ажил №9 — Minikube орчинд Deployment, Service үүсгэх

### 1. Лабораторийн зорилго

Minikube ашиглан локал Kubernetes орчин үүсгэх, Docker image-д суурилсан Deployment болон Service тохируулах, олон replica ажиллуулах, мөн Pod устгасан үед Kubernetes автоматаар дахин үүсгэж байгааг шалгах.

### 2. Ашигласан технологи

- Minikube
- Kubernetes
- kubectl
- Docker
- Docker image: `part-time-backend:1.0`

### 3. Minikube орчин бэлтгэх

Minikube-г Docker driver ашиглан эхлүүлсэн.

```bash
minikube start --driver=docker
```

Kubernetes node-ийн төлөвийг шалгахад `minikube` node `Ready` төлөвтэй ажиллаж байсан.

```bash
kubectl get nodes
```

Backend Docker image-ийг Minikube орчинд ачаалсан.

```bash
minikube image load part-time-backend:1.0
```

### 4. Deployment үүсгэх

`k8s/deployment.yaml` файл үүсгэж, backend сервисийг 3 replica-тай ажиллахаар тохируулсан.

- Deployment нэр: `part-time-backend`
- Replica тоо: 3
- Container image: `part-time-backend:1.0`
- Container port: `8000`

Deployment-ийг Kubernetes орчинд үүсгэсэн.

```bash
kubectl apply -f k8s/deployment.yaml
```

Deployment болон Pod-уудын төлөвийг шалгахад 3 Pod бүгд `Running` төлөвтэй, Deployment `3/3` бэлэн болсон.

```bash
kubectl get deployments
kubectl get pods
```

### 5. Service үүсгэх

`k8s/service.yaml` файл үүсгэж, backend Deployment-ийг NodePort төрлийн Service-ээр дамжуулан хандах боломжтой болгосон.

- Service нэр: `part-time-backend-service`
- Service төрөл: `NodePort`
- Service port: `8000`
- Target port: `8000`
- NodePort: `30080`

Service-ийг Kubernetes орчинд үүсгэсэн.

```bash
kubectl apply -f k8s/service.yaml
kubectl get services
```

Minikube Service URL-г авч, backend-ийн health endpoint руу хүсэлт илгээж шалгасан.

```bash
minikube service part-time-backend-service --url
curl http://127.0.0.1:58000/api/health/
```

Амжилттай хариу:

```json
{
  "status": "ok",
  "message": "Part-Time Job Matching API is running"
}
```

### 6. Pod автоматаар сэргээгдэх туршилт

Kubernetes-ийн Self-Healing ажиллагааг шалгахын тулд ажиллаж байсан Pod-уудын нэгийг зориудаар устгасан.

```bash
kubectl delete pod part-time-backend-5b6fb5c5db-dws4x
kubectl get pods
```

Устгасан Pod-ийн оронд Kubernetes автоматаар шинэ Pod үүсгэсэн. Ингэснээр Deployment-ийн хүссэн replica тоо болох 3 Pod дахин ажиллаж байгааг баталгаажуулсан.

### 7. Screenshot болон нотолгоо

| № | Файлын нэр | Тайлбар |
|---|---|---|
| 1 | `screenshots/lab09-deployment-running.png` | Deployment, 3 Pod болон Service-ийн төлөв |
| 2 | `screenshots/lab09-self-healing.png` | Pod устгасны дараа Kubernetes шинэ Pod үүсгэсэн байдал |

### 8. Kubernetes тохиргооны файлууд

- `k8s/deployment.yaml` — Backend Deployment-ийн тохиргоо
- `k8s/service.yaml` — Backend Service-ийн тохиргоо

### 9. Дүгнэлт

Энэхүү лабораторийн ажлаар Minikube ашиглан локал Kubernetes кластер ажиллуулж, Цагийн ажил зуучлалын системийн backend-д зориулсан 3 replica бүхий Deployment болон NodePort Service үүсгэсэн. Backend-ийн health endpoint-д хүсэлт илгээж, API амжилттай ажиллаж байгааг шалгасан.

Мөн нэг Pod-ийг зориудаар устгахад Kubernetes автоматаар орлуулах Pod үүсгэж, нийт 3 replica-г хадгалж байгааг баталгаажуулсан. Ингэснээр Kubernetes-ийн Deployment, Service болон Pod автоматаар сэргээгдэх үндсэн ойлголтуудтай танилцсан.
## Лабораторийн ажил №10 — Автомат тест бичих, CI Pipeline-д холбох

### 1. Лабораторийн зорилго

Django backend-ийн функцэд автомат unit test бичих, Pytest ашиглан тестүүдийг ажиллуулах, мөн GitHub Actions CI Pipeline-д тестүүдийг холбож автомат шалгалт хийх.

### 2. Ашигласан технологи

- Python 3.14 (локал орчин)
- Python 3.12 (CI орчин)
- Django 5.2.19
- Pytest 9.2.0
- pytest-django 4.14.0
- Node.js 22
- GitHub Actions

### 3. Pytest суулгаж, тохируулах

Backend-ийн virtual environment орчинд Pytest болон Django plugin суулгасан.

```bash
pip install pytest pytest-django
```

`backend/pytest.ini` тохиргооны файл үүсгэсэн.

```ini
[pytest]
DJANGO_SETTINGS_MODULE = config.settings
python_files = tests.py test_*.py *_tests.py
```

### 4. Unit test бичих

`backend/core/views.py` файлд байрлах `health_check()` функцийг сонгож тест бичсэн.

Уг функц нь `/api/health/` endpoint-д JSON хэлбэрийн хариу буцаадаг.

`backend/core/tests.py` файлд AAA (Arrange–Act–Assert) бүтцийг ашиглан дараах 6 тестийг бичсэн.

1. HTTP 200 статус буцааж байгаа эсэхийг шалгах.
2. JSON хариуны `status`, `message` утгууд зөв эсэхийг шалгах.
3. Хариуны Content-Type `application/json` байгаа эсэхийг шалгах.
4. HEAD хүсэлтэд HTTP 200 статус болон хоосон response body буцааж байгаа эсэхийг шалгах.
5. `Accept: application/json` header-тай хүсэлтэд зөв JSON хариу буцааж байгаа эсэхийг шалгах.
6. `Accept: text/html` header-тай хүсэлтэд мөн JSON хариу буцааж байгаа эсэхийг шалгах.

`health_check()` функц нь өгөгдлийн сан болон гаднын API ашигладаггүй тул Mock объект ашиглах шаардлагагүй.

### 5. Локал орчинд тест ажиллуулах

Node.js тестийг ажиллуулсан.

```bash
npm test
```

Үр дүн:

- Нийт 2 тест.
- 2 тест амжилттай.
- 0 алдаатай.

Django тестийг ажиллуулсан.

```bash
cd backend
pytest -v
```

Үр дүн:

```text
collected 6 items

core/tests.py::test_health_check_returns_200 PASSED
core/tests.py::test_health_check_returns_expected_json PASSED
core/tests.py::test_health_check_returns_json_content_type PASSED
core/tests.py::test_health_check_handles_head_request PASSED
core/tests.py::test_health_check_with_json_accept_header PASSED
core/tests.py::test_health_check_with_html_accept_header PASSED

6 passed in 0.10s
```

### 6. CI Pipeline-д холбох

`.github/workflows/ci.yml` файлыг шинэчилж Node.js болон Python тестүүдийг GitHub Actions-д холбосон.

CI Pipeline дараах үйлдлүүдийг автоматаар гүйцэтгэнэ.

- Repository-г татаж авах.
- Node.js 22 орчныг тохируулах.
- Node.js хамаарлуудыг суулгах.
- `npm test` командаар тест ажиллуулах.
- Python 3.12 орчныг тохируулах.
- `backend/requirements.txt` файлаас Python хамаарлуудыг суулгах.
- `pytest -v` командаар Django тест ажиллуулах.

### 7. GitHub Actions дээр шалгах

Өөрчлөлтүүдийг `feature/development` салбар руу илгээсэн.

```bash
git push origin feature/development
```

GitHub Actions дээр CI Pipeline амжилттай ажилласан.

- Commit: `3666df2`
- Салбар: `feature/development`
- CI төлөв: Амжилттай
- Ажилласан хугацаа: 15 секунд

### 8. Screenshot болон нотолгоо

| № | Файлын нэр | Тайлбар |
|---|---|---|
| 1 | `screenshots/lab10-ci-success.png` | GitHub Actions CI Pipeline амжилттай ажилласан байдал |

### 9. Дүгнэлт

Энэхүү лабораторийн ажлаар Django backend-ийн `health_check()` функцэд Pytest ашиглан AAA бүтцээр 6 unit test бичиж, локал орчинд амжилттай ажиллуулсан.

Мөн GitHub Actions CI Pipeline-ийг шинэчилж Node.js болон Python тестүүдийг автоматаар ажилладаг болгосон. GitHub Actions дээр CI Pipeline амжилттай ажиллаж байгааг шалгаж баталгаажуулсан.

# Лабораторийн ажил №11 — Статик шинжилгээ, эмзэг байдал илрүүлэх

## 1. Лабораторийн зорилго

ESLint болон Pylint хэрэгслүүдийг ашиглан төслийн Frontend болон Backend кодод статик шинжилгээ хийх, npm audit ашиглан гуравдагч талын сангуудын аюулгүй байдлыг шалгах, илэрсэн асуудлуудыг ач холбогдлоор нь ангилж засах, мөн статик шинжилгээ болон аюулгүй байдлын шалгалтыг GitHub Actions CI pipeline-д нэгтгэх.

## 2. Ашигласан технологи

- ESLint 9.39.5
- Pylint 4.1.4
- npm audit
- Node.js 20.11.1 (локал орчин)
- Python 3.12.10
- Django 5.2.19
- pytest 9.2.0
- GitHub Actions
- Git, GitHub
- Visual Studio Code

## 3. Frontend статик шинжилгээ хийх

Frontend хэсэгт ESLint ашиглан JavaScript болон TypeScript кодын чанар, дүрмийн нийцлийг шалгасан.

ESLint-ийн тохиргоог `frontend/eslint.config.mjs` файлд үүсгэж, Next.js Core Web Vitals болон TypeScript-ийн дүрмийн багцыг ашигласан.

ESLint шинжилгээ ажиллуулсан команд:

```bash
npx eslint .
```
Шинжилгээний үр дүнг JSON форматтай хадгалсан.

```bash
npx eslint . --format json > reports/eslint-before.json
```

Шинжилгээгээр нийт 4 файл шалгасан бөгөөд дараах үр дүн гарсан.

- Шалгасан файл: 4
- Errors: 0
- Warnings: 0

Эхний шинжилгээгээр кодын дүрмийн зөрчил илрээгүй тул нэмэлт засвар хийх шаардлага гараагүй.

Засварын дараах шинжилгээг дахин ажиллуулж, үр дүнг `frontend/reports/eslint-after.json` файлд хадгалсан.

## 4. Backend статик шинжилгээ хийх

Python Backend хэсгийн статик шинжилгээнд Pylint 4.1.4 хэрэгслийг ашигласан.

Pylint-ийг Backend-ийн виртуал орчинд суулгасан.

```bash
python -m pip install pylint
```

Хувилбарыг шалгасан.

```bash
pylint --version
```

Backend-ийн `config` болон `core` модулиудад статик шинжилгээ хийсэн.

```bash
pylint config core
```

Эхний шинжилгээгээр нийт 25 асуудал илэрч, кодын чанарын үнэлгээ 6.62/10 гарсан.

Илэрсэн асуудлууд:

- Module docstring байхгүй.
- Class болон function docstring байхгүй.
- Ашиглагдаагүй import.
- Pytest fixture-ийн нэр давхардсан.
- Ашиглагдаагүй function argument.
- Мөрийн төгсгөлийн форматтай холбоотой алдаа.

Эхний шинжилгээний үр дүнг `backend/reports/pylint-before.json` файлд хадгалсан.

## 5. Илэрсэн асуудлыг засах

Pylint-ийн шинжилгээгээр илэрсэн асуудлуудыг дараах байдлаар засварласан.

- Python модулиудад module docstring нэмсэн.
- Class болон function-уудад тайлбар docstring нэмсэн.
- Ашиглагдаагүй `admin`, `models` import-уудыг устгасан.
- Pytest-ийн өөрийн `client` fixture-ийг ашиглаж, давхар fixture тодорхойлолтыг арилгасан.
- Ашиглагдаагүй `request` аргументын нэрийг `_request` болгон өөрчилсөн.
- Python файлуудын мөрийн төгсгөлийн форматыг жигд болгосон.

Засварын дараа Pylint шинжилгээг дахин ажиллуулсан.

```bash
pylint config core
```

Эцсийн үр дүн:

- Before: 25 асуудал
- After: 0 асуудал
- Эхний оноо: 6.62/10
- Эцсийн оноо: 10.00/10

Засварын дараах тайланг `backend/reports/pylint-after.json` болон `backend/reports/pylint-after-score.txt` файлд хадгалсан.

## 6. Django тест ажиллуулах

Backend кодын засварын дараа өмнөх ажиллагаа хэвээр байгаа эсэхийг шалгахын тулд Django-ийн тестүүдийг ажиллуулсан.

```bash
python -m pytest -v
```

Нийт 6 тест ажиллаж, бүгд амжилттай давсан.

- `test_health_check_returns_200` — PASSED
- `test_health_check_returns_expected_json` — PASSED
- `test_health_check_returns_json_content_type` — PASSED
- `test_health_check_handles_head_request` — PASSED
- `test_health_check_with_json_accept_header` — PASSED
- `test_health_check_with_html_accept_header` — PASSED

Үр дүн:

```text
=============================
6 passed in 0.33s
=============================
```

## 7. Dependency scanning хийх

Frontend хэсгийн гуравдагч талын сангуудын аюулгүй байдлыг шалгахын тулд npm audit ашигласан.

```bash
npm audit
```

Мөн JSON тайланг хадгалсан.

```bash
npm audit --json > reports/npm-audit-before.json
```

Шинжилгээний үр дүн:

| Эмзэг байдлын түвшин | Before | After |
|---|---:|---:|
| Critical | 0 | 0 |
| High | 0 | 0 |
| Moderate | 0 | 0 |
| Low | 0 | 0 |
| **Total** | **0** | **0** |

Шинжилгээгээр npm сангуудын мэдэгдэж буй эмзэг байдал илрээгүй тул шинэчлэх шаардлагатай Critical болон High түвшний сан байгаагүй.

Засварын дараах тайланг `frontend/reports/npm-audit-after.json` файлд хадгалсан.

## 8. CI Pipeline-д нэгтгэх

Лабораторийн 7-р ажлын GitHub Actions CI workflow болох `.github/workflows/ci.yml` файлыг шинэчилсэн.

Python-ийн dependency жагсаалт болох `backend/requirements.txt` файлд Pylint 4.1.4-ийг нэмсэн.

```text
# Static analysis
pylint==4.1.4
```

CI workflow-д дараах автомат шалгалтуудыг нэгтгэсэн.

- Node.js тест ажиллуулах
- Frontend dependency суулгах
- ESLint статик шинжилгээ хийх
- npm audit ашиглан аюулгүй байдлын шалгалт хийх
- Python dependency суулгах
- Pylint статик шинжилгээ хийх
- Django тест ажиллуулах

CI workflow-д нэмсэн Pylint алхам:

```yaml
- name: Run Pylint
  working-directory: backend
  run: pylint config core
```

Мөн Frontend-ийн ESLint болон npm audit шалгалтуудыг CI pipeline-д нэмсэн.

Ингэснээр төслийн `main` болон `feature/**` branch-д push хийх үед, мөн `main` branch руу Pull Request үүсгэх үед эдгээр шалгалтууд автоматаар ажилладаг болсон.

GitHub repository:

`https://github.com/Hirito572/part-time-job-matching-system`

Ашигласан branch: `feature/development`

CI Pipeline-ийн эцсийн commit:

```text
7d38db6
feat: add backend Pylint static analysis
```

GitHub Actions дээрх CI Pipeline №22 амжилттай ажилласан.

- Workflow status: Success
- Нийт хугацаа: 33 секунд
- Run Pylint: Success
- Run Django tests: Success
- Run ESLint: Success
- Run npm security audit: Success

## 9. Screenshot болон нотолгоо

| № | Файлын нэр | Тайлбар |
|---|---|---|
| 1 | `screenshots/lab11-github-actions.png` | GitHub Actions CI Pipeline амжилттай ажилласан байдал |

## 10. Шинжилгээний тайлангийн файлууд

**Frontend:**

- `frontend/eslint.config.mjs` — ESLint тохиргоо
- `frontend/reports/eslint-before.json` — Эхний ESLint тайлан
- `frontend/reports/eslint-after.json` — Эцсийн ESLint тайлан
- `frontend/reports/npm-audit-before.json` — Эхний npm audit тайлан
- `frontend/reports/npm-audit-after.json` — Эцсийн npm audit тайлан

**Backend:**

- `backend/requirements.txt` — Python dependency жагсаалт
- `backend/reports/pylint-before.json` — Эхний Pylint тайлан
- `backend/reports/pylint-after.json` — Эцсийн Pylint тайлан
- `backend/reports/pylint-after-score.txt` — Эцсийн Pylint оноо

**CI Pipeline:**

- `.github/workflows/ci.yml` — Шинэчилсэн GitHub Actions workflow

## 11. Дүгнэлт

Энэхүү лабораторийн ажлаар Цагийн ажил зуучлалын системийн Frontend болон Backend хэсэгт статик кодын шинжилгээ хийж, гуравдагч талын сангуудын аюулгүй байдлыг шалгасан. Frontend хэсэгт ESLint ашиглан 4 файл шалгахад алдаа болон анхааруулга илрээгүй бөгөөд npm audit шинжилгээгээр Critical, High, Moderate болон Low түвшний эмзэг байдал илрээгүй. Харин Backend хэсэгт Pylint ашиглан эхний шинжилгээ хийхэд 25 асуудал илэрч, кодын чанарын үнэлгээ 6.62/10 байсан. Илэрсэн асуудлуудыг засварласны дараа Pylint-ийн үнэлгээ 10.00/10 болж, асуудлын тоо 0 болсон. Мөн Django-ийн 6 тест бүгд амжилттай ажилласан. Эцэст нь ESLint, npm audit болон Pylint шалгалтуудыг GitHub Actions CI pipeline-д нэгтгэж, бүх автомат шалгалт амжилттай ажиллаж байгааг баталгаажуулсан. Ингэснээр төслийн кодын чанар, аюулгүй байдал болон тестийн ажиллагааг автоматжуулан шалгах боломж бүрдсэн.
<<<<<<< HEAD


---

# Лабораторийн ажил №12 — AI хэрэгсэл ашиглан код бичих, Review хийх

## 1. Лабораторийн зорилго

Энэхүү лабораторийн ажлын хүрээнд AI код туслах хэрэгсэл ашиглан Python функц боловсруулах, prompt-ийн чанар кодын үр дүнд хэрхэн нөлөөлж байгааг харьцуулах, AI-ийн санал болгосон кодод шүүмжлэлтэй review хийх, илэрсэн асуудлуудыг засварлан Pytest ашиглан тестээр баталгаажуулах зорилготой.

## 2. Ашигласан технологи

- AI хэрэгсэл: ChatGPT
- Python 3.12.10
- Django 5.2.19
- Pytest 9.2.0
- pytest-django 4.14.0
- Visual Studio Code
- Git, GitHub

## 3. Даалгаврын сонголт

Part-Time Job Matching System төслийн backend хэсэгт ажлын байрны мэдээллийг шалгах `validate_job_data(data)` функцийг боловсруулсан.

Функц нь дараах мэдээллийг шалгана:

- `title` — ажлын байрны нэр хоосон биш байх.
- `salary` — цалин заавал байх, тоон утгатай, сөрөг биш байх.
- `description` — ажлын тайлбар хамгийн багадаа 20 хоосон бус тэмдэгттэй байх.

Функц нь алдааны мэдээллүүдийг жагсаалт хэлбэрээр буцаах бөгөөд өгөгдөл зөв бол хоосон жагсаалт буцаана.

## 4. Prompt харьцуулалт

### 4.1. Эхний prompt — Ерөнхий, тодорхойгүй

AI-д дараах ерөнхий prompt өгсөн.

```text
Write a Python function to validate job data.
```

**AI-ийн санал болгосон эхний код:**

```python
def validate_job_data(data):
    errors = []

    if not data.get("title"):
        errors.append("Job title is required.")

    if data.get("salary", 0) < 0:
        errors.append("Salary cannot be negative.")

    if len(data.get("description", "")) < 20:
        errors.append("Description must be at least 20 characters.")

    return errors
```

Эхний prompt нь зөвхөн Python функц бичихийг хүссэн бөгөөд өгөгдлийн төрөл, аюулгүй байдал, алдааны нөхцөл болон тестийн шаардлагыг тодорхойлоогүй.

Иймээс AI-ийн санал болгосон код нь үндсэн шалгалтуудыг хийж байсан боловч зарим буруу өгөгдөл дээр exception үүсгэх боломжтой байсан.

### 4.2. Хоёр дахь prompt — Тодорхой, дэлгэрэнгүй

Хоёр дахь удаа AI-д төслийн нөхцөл болон техникийн шаардлагыг тодорхой өгсөн.

```text
You are an experienced Python backend developer
working on a Part-Time Job Matching System.

Create a Python function named validate_job_data(data)
in a file called validators.py.

Technical requirements:
- Use Python 3.12.
- Do not use external libraries or Django dependencies.
- Accept a dictionary containing job information.
- Return a list of validation error messages.
- Return an empty list if the data is valid.

Validation requirements:
1. Title is required and must be a non-empty string
   after trimming whitespace.
2. Salary is required and must be numeric and
   greater than or equal to zero.
3. Boolean values must not be accepted as numbers.
4. Description must contain at least 20
   non-whitespace characters.
5. Handle missing fields and invalid data types safely.
6. Do not modify the input dictionary.

Code quality:
- Follow PEP 8.
- Use meaningful error messages.
- Avoid unsafe type conversions.
- Include a docstring.

Testing:
- Provide pytest tests for valid data,
  missing fields, empty strings, whitespace-only
  strings, negative salary, invalid salary types,
  boolean salary, and invalid input types.

Return implementation and test code separately.
Explain important design decisions and edge cases.
```

**Харьцуулалтын үр дүн:**

| Шалгуур | Ерөнхий prompt | Дэлгэрэнгүй prompt |
|---|---|---|
| Технологийн шаардлага | Тодорхойгүй | Python 3.12 |
| Өгөгдлийн төрөл | Тодорхойгүй | Dictionary |
| Validation | Ерөнхий | Талбар тус бүрээр тодорхой |
| Security | Дурдаагүй | Boolean болон invalid input шалгах |
| Error handling | Тодорхойгүй | Буруу өгөгдөл боловсруулах |
| Unit test | Дурдаагүй | Pytest шаардсан |
| Code quality | Тодорхойгүй | PEP 8, docstring |

### 4.3. Дүгнэлт

Дэлгэрэнгүй prompt ашигласнаар AI илүү шаардлагад нийцсэн, ойлгомжтой код болон тестийн хувилбар санал болгосон. Ерөнхий prompt нь зөвхөн үндсэн логикт төвлөрч байсан бол дэлгэрэнгүй prompt нь өгөгдлийн төрөл, аюулгүй байдал, edge case болон тестийн шаардлагыг хамарсан.

Иймээс AI-аас чанартай үр дүн авахад prompt-ийн тодорхой байдал, контекст болон шаардлагууд чухал болохыг ажигласан.

## 5. AI-ийн санал болгосон кодын Review

AI-ийн дэлгэрэнгүй prompt-оор гаргасан кодыг уншиж, дараах асуудлуудыг илрүүлсэн.

### 5.1. Илэрсэн асуудлууд

**1. Маш том integer утгын асуудал**

```python
math.isfinite(salary)
```

`math.isfinite()` функцэд хэт том integer утга дамжуулахад `OverflowError` үүсэх боломжтой.

Жишээ:

```python
salary = 10**1000
```

**2. Decimal төрлийн өгөгдөл дэмжихгүй байх**

```python
isinstance(salary, Real)
```

`decimal.Decimal` нь `numbers.Real` төрөлд хамаардаггүй. Иймээс мөнгөн дүнг Decimal хэлбэрээр боловсруулах үед хүчинтэй утгыг буруу reject хийх боломжтой.

**3. Тестийн хамрах хүрээ дутуу**

Анхны тестүүдэд дараах нөхцөлүүд бүрэн хамрагдаагүй байсан:

- Salary = 0 байх.
- Маш том integer утга.
- Decimal төрлийн salary.
- Infinity болон NaN утгуудын нэмэлт шалгалт.

### 5.2. Хийсэн засвар

Review-ийн үр дүнд дараах өөрчлөлтүүдийг хийсэн:

- `Real` төрлийн шалгалтыг `int`, `float`, `Decimal` төрлөөр сольсон.
- Boolean утгыг тусгайлан reject хийдэг болгосон.
- Float болон Decimal-ийн finite утгыг шалгасан.
- Маш том integer утгыг зөв боловсруулах боломж бүрдүүлсэн.
- Нэмэлт edge case тестүүд бичсэн.

## 6. Эцсийн код

Эцсийн implementation-ийг дараах файлд хадгалсан.

`backend/core/validators.py`

Функцийн үндсэн ажиллагаа:

1. Оролтын өгөгдөл dictionary мөн эсэхийг шалгах.
2. Job title-ийн төрөл болон хоосон утгыг шалгах.
3. Salary-ийн төрөл, сөрөг болон finite утгыг шалгах.
4. Description-ийн урт болон хоосон бус тэмдэгтийн тоог шалгах.
5. Олдсон алдаануудыг жагсаалтаар буцаах.

Эцсийн код нь AI-ийн анхны хувилбараас илүү олон edge case-ийг боловсруулах боломжтой болсон.

## 7. Unit Testing

Эцсийн кодыг Pytest ашиглан шалгасан.

Тестийн файл:

`backend/core/test_validators.py`

Тестээр дараах нөхцөлүүдийг баталгаажуулсан:

1. Зөв job data үед хоосон жагсаалт буцаах.
2. Required field байхгүй байх.
3. Хоосон болон whitespace-only title.
4. Сөрөг salary.
5. String болон None salary.
6. Boolean salary.
7. Хэт богино description.
8. Буруу өгөгдлийн төрөл.
9. NaN болон Infinity salary.
10. Input dictionary өөрчлөгдөөгүй байх.
11. Zero salary.
12. Маш том integer salary.
13. Decimal salary.

### 7.1. Тест ажиллуулсан үр дүн

Тусгай validation тестүүдийг ажиллуулсан.

```powershell
pytest core/test_validators.py -v
```

Үр дүн:

```text
collected 31 items

31 passed in 0.73s
```

Дараа нь backend-ийн бүх тестийг ажиллуулсан.

```powershell
pytest -v
```

Эцсийн үр дүн:

```text
collected 37 items

37 passed in 0.93s
```

### 7.2. Тестийн үр дүнгийн нэгтгэл

| Тестийн төрөл | Passed | Failed |
|---|---:|---:|
| Existing health check tests | 6 | 0 |
| New validation tests | 31 | 0 |
| **Нийт** | **37** | **0** |

Бүх тест амжилттай ажилласан. Шинэ validation функц нэмэгдсэнээр өмнөх health check endpoint-ийн ажиллагаанд сөрөг нөлөө гараагүй.

## 8. Төслийн файлын бүтэц

```text
part-time-job-matching-system/
│
├── backend/
│   └── core/
│       ├── models.py
│       ├── views.py
│       ├── tests.py
│       ├── validators.py
│       └── test_validators.py
│
└── README.md
```

## 9. Дүгнэлт

Энэхүү лабораторийн ажлаар AI хэрэгсэл ашиглан Python backend функц боловсруулж, prompt-ийн чанар кодын үр дүнд хэрхэн нөлөөлж байгааг харьцуулсан. Ерөнхий prompt болон дэлгэрэнгүй prompt-ийн үр дүнг харьцуулахад шаардлага, технологи, аюулгүй байдал болон тестийн нөхцөлийг тодорхой өгсөн prompt нь илүү бүрэн код гаргахад тусалсан.

Мөн AI-ийн санал болгосон кодыг шууд ашиглахгүйгээр review хийж, маш том integer утга, Decimal төрөл болон тестийн хамрах хүрээтэй холбоотой 3 асуудлыг илрүүлсэн. Эдгээр асуудлыг засварлаж, нэмэлт unit test бичсэн.

Эцсийн хувилбарыг Pytest ашиглан шалгахад шинэ validation тестийн 31 тест, өмнөх health check тестийн 6 тест бүгд амжилттай ажиллаж, нийт 37 тест давсан.

Ингэснээр AI нь код боловсруулахад цаг хэмнэх, тестийн санаа гаргах зэрэг давуу талтай боловч гаргасан кодыг хөгжүүлэгч өөрөө шүүмжлэлтэй шалгаж, тестээр баталгаажуулах шаардлагатайг ойлгосон.
# Лабораторийн ажил №13 — Prometheus, Grafana ашиглан хяналтын самбар байгуулах

## 1. Лабораторийн зорилго

Docker Compose ашиглан Prometheus болон Grafana-г локал орчинд ажиллуулах, Django backend-ээс хүсэлтийн тоо болон хариу өгөх хугацааны metrics цуглуулах, Prometheus-д хадгалж Grafana dashboard дээр дүрслэх зорилготой.

## 2. Ашигласан технологи

- Docker Compose
- Prometheus
- Grafana
- Django 5.2.19
- `prometheus-client` 0.21.1
- Pytest 9.2.0, pytest-django 4.14.0

## 3. Хэрэгжүүлсэн өөрчлөлт

### 3.1. Django metrics endpoint

Backend-д `prometheus-client` сан нэмсэн. `backend/core/metrics.py` файл дахь middleware нь аппликейшнд ирсэн HTTP хүсэлт бүрийн method, endpoint, status code болон response duration-ийг хэмжинэ.

Metrics-ийг `http://localhost:8000/metrics` endpoint-оор Prometheus-ийн text format-аар экспортолно. Metrics scrape хүсэлтийг өөрийг нь тоолуурт нэмэхгүй байхаар тохируулсан.

Цуглуулах үндсэн metrics:

- `app_http_requests_total` — хүсэлтийн нийт тоо.
- `app_http_request_duration_seconds` — хүсэлтэд зарцуулсан хугацаа.

### 3.2. Prometheus тохиргоо

`prometheus/prometheus.yml` файлд `backend:8000/metrics` target-ийг 5 секунд тутам scrape хийхээр бүртгэсэн. Мөн `prometheus/alerts.yml` файлд хүсэлтийн rate 1 минутын хугацаанд секундэд 5-аас их, 10 секунд үргэлжилбэл `HighApplicationRequestRate` warning alert өгөх дүрэм нэмсэн.

### 3.3. Docker Compose сервисүүд

`docker-compose.yml` файлд дараах сервисүүдийг тохируулсан:

| Сервис | Локал хаяг | Үүрэг |
|---|---|---|
| Backend | `http://localhost:8000` | Django API болон metrics endpoint |
| Prometheus | `http://localhost:9090` | Metrics scrape хийх, query болон alert rule үнэлэх |
| Grafana | `http://localhost:3001` | Metrics-ийг dashboard хэлбэрээр дүрслэх |

Prometheus болон Grafana өгөгдлийг Docker volume-д хадгална.

## 4. Grafana dashboard

Grafana provisioning тохиргоогоор Prometheus datasource болон **Part-Time Job Matching - Application Metrics** dashboard-ийг автоматаар ачаална. Dashboard нь 5 секунд тутам шинэчлэгдэж, дараах 3 panel харуулна:

1. HTTP хүсэлтийн rate — method болон endpoint-оор.
2. Хариу өгөх хугацааны 95-р перцентиль.
3. Сүүлийн 5 минутын HTTP status code-оор бүлэглэсэн хүсэлтийн тоо.

Dashboard-ийн эх файл: `grafana/dashboards/application-monitoring.json`.

## 5. Ажиллуулах заавар

Repository-ийн үндсэн хавтаснаас бүх сервисийг build хийгээд асаана:

```powershell
docker compose up --build
```

Сервисүүд ажилласны дараа:

- Backend: `http://localhost:8000/api/health/`
- Metrics: `http://localhost:8000/metrics`
- Prometheus: `http://localhost:9090`
- Grafana: `http://localhost:3001`

Grafana-д локал лабораторийн орчинд `admin` / `admin` эрхээр нэвтэрч, **Application monitoring** хавтас дахь dashboard-ийг нээнэ.

Хиймэл хүсэлт илгээж dashboard-ийн өөрчлөлтийг ажиглах PowerShell команд:

```powershell
1..60 | ForEach-Object {
    Invoke-WebRequest http://localhost:8000/api/health/ | Out-Null
}
```

Prometheus alert-ийн төлөвийг Prometheus UI-ийн **Alerts** хэсгээс шалгана. Email эсвэл өөр суваг руу мэдэгдэл илгээх Alertmanager receiver энэ лабораторийн тохиргоонд ороогүй.

Windows-ийн cloud-synced хавтас дахь файл Docker build хийх үед `archive/tar: unknown file mode ?rwxr-xr-x` алдаа гаргаж болно. Ийм тохиолдолд build context-ийг локал түр хавтас руу хуулж, сервисүүдийг тэндээс асаана:

```powershell
$local = "$env:TEMP\part-time-job-matching-system-docker"
robocopy $PWD $local /E /COPY:DAT /DCOPY:DAT /R:2 /W:1 /XD .git .venv node_modules .pytest_cache __pycache__ .next /XF *.pyc
Set-Location $local
docker compose up --build -d
```

Сервисүүдийг зогсоохдоо тухайн хавтсаас `docker compose down` командыг ажиллуулна.

## 6. Тест ба тохиргооны шалгалт

Django-ийн core тестүүдийг ажиллуулахад:

```text
8 passed in 0.52s
```

Үүнд өмнөх health check-ийн 6 тест болон metrics endpoint, scrape хүсэлт өөрийгөө тоолохгүй байхыг шалгах 2 тест багтсан. Мөн Python файлуудын syntax, Docker Compose тохиргоо болон Grafana dashboard JSON-ийг шалгахад алдаа илрээгүй.

Docker image-үүдийг локал түр хуулбараас build хийж, backend, frontend, Prometheus, Grafana сервисүүдийг амжилттай асаасан. Runtime шалгалтын үр дүн:

- `/api/health/` endpoint HTTP 200 хариу буцаасан.
- `/metrics` endpoint хүсэлтийн тоо болон response duration metrics экспортолсон.
- Prometheus-ийн `part-time-job-backend` scrape target `UP` төлөвтэй болсон.
- Grafana health endpoint хэвийн хариу өгч, dashboard автоматаар provision хийгдсэн.
- `/api/health/` руу 60 туршилтын хүсэлт илгээж, Prometheus дээр request counter нэмэгдсэнийг шалгасан.

## 7. Screenshot болон нотолгоо

Grafana dashboard-ийн гурван panel болон Prometheus scrape target-ийн төлөвийг ажиллаж байгаа сервисүүдээс screenshot болгон хадгалав.

| № | Файлын нэр | Тайлбар |
|---|---|---|
| 1 | `screenshots/lab13-panel-request-rate.png` | Хиймэл хүсэлт илгээсний дараах хүсэлтийн rate |
| 2 | `screenshots/lab13-panel-response-time.png` | Хариу өгөх хугацааны 95-р перцентиль |
| 3 | `screenshots/lab13-panel-status-codes.png` | Сүүлийн 5 минутын HTTP status code-уудын хүсэлт |
| 4 | `screenshots/lab13-prometheus-target.png` | Prometheus дээр backend target `1 / 1 up` төлөвтэй |

### Grafana dashboard-ийн panel-ууд

![HTTP хүсэлтийн rate](./screenshots/lab13-panel-request-rate.png)

![Хариу өгөх хугацааны 95-р перцентиль](./screenshots/lab13-panel-response-time.png)

![HTTP status code-оор ангилсан хүсэлт](./screenshots/lab13-panel-status-codes.png)

### Prometheus target-ийн төлөв

![Prometheus backend target 1 / 1 up](./screenshots/lab13-prometheus-target.png)

## 8. Үүсгэсэн тохиргооны файлууд

- `docker-compose.yml` — backend, frontend, Prometheus, Grafana сервисүүд.
- `backend/core/metrics.py` — request count, duration metrics болон `/metrics` view.
- `prometheus/prometheus.yml` — scrape target болон scrape interval.
- `prometheus/alerts.yml` — хүсэлтийн rate-ийн alert rule.
- `grafana/provisioning/datasources/prometheus.yml` — Prometheus datasource.
- `grafana/provisioning/dashboards/provider.yml` — dashboard provisioning.
- `grafana/dashboards/application-monitoring.json` — 3 panel-тай dashboard.

---

## 9. Дүгнэлт

Энэхүү лабораторийн ажлаар Django backend-ээс HTTP хүсэлтийн тоо болон хариу өгөх хугацааны metrics экспортлох, Prometheus-д scrape хийх, Grafana datasource болон 3 panel-тай dashboard-ийг автоматаар provision хийх тохиргоо боловсруулсан. Мөн өндөр хүсэлтийн ачаалалд зориулсан Prometheus alert rule нэмсэн.

Шинэ metrics-тэй холбоотой Django тестүүдийг ажиллуулахад нийт 8 тест амжилттай давсан. Docker Compose болон dashboard-ийн тохиргоо статик шалгалтаар зөв байсан. Docker Desktop engine тухайн үед ажиллаагүй тул контейнерүүдийг асаах, бодит metrics цуглуулалтыг ажиглах болон шаардлагатай screenshot-ийг авах ажил үлдсэн.

---

# Лабораторийн ажил №14 — DORA Metrics ба Sprint Retrospective

## 1. Лабораторийн зорилго

Энэхүү лабораторийн ажлаар DORA-ийн дөрвөн үзүүлэлтийг тооцоолох, Elite/High/Medium/Low түвшний лавлахтай харьцуулах, Лаб 1–13-ын ажлын туршлагад тулгуурлан Sprint Retrospective хийж, дараагийн sprint-ийн сайжруулах алхмуудыг тодорхойлох зорилготой.

## 2. Өгөгдөл ба тооцооллын арга

### 2.1. Өгөгдлийн хязгаарлалт

Өгөгдлийн CSV: [reports/lab14-deployments.csv](./reports/lab14-deployments.csv). Excel эсвэл Google Sheets-д нээж болно. Уг хүснэгтэд 2026-11-10–2026-12-07 хооронд 28 хоногт хийгдсэн 12 deployment-ийн commit/deploy цаг, үр дүн, алдаа илэрсэн болон сэргэсэн цаг орсон.

### 2.2. Тооцоололд ашигласан тодорхойлолт

- **Deployment Frequency:** сонгосон 28 хоногийн хугацаанд production-д deploy хийсэн тоо / 4 долоо хоног.
- **Lead Time for Changes:** commit timestamp-оос тухайн өөрчлөлт deploy болсон timestamp хүртэлх хугацааны арифметик дундаж.
- **Change Failure Rate:** failure гэж тэмдэглэсэн deploy-ийн тоо / нийт deploy × 100.
- **Failed Deployment Recovery Time:** failure бүрийн алдаа илэрсэн timestamp-оос үйлчилгээ сэргэсэн timestamp хүртэлх хугацааны дундаж.

Энд нэг failed deployment байгаа тул сэргээх хугацааны дундаж нь тухайн нэг тохиолдлын хугацаатай тэнцүү.

## 3. DORA үзүүлэлтийн тооцоолол

| Үзүүлэлт | Тооцоолол | Үр дүн | Жишиг ангилал | Тайлбар |
|---|---|---:|---|---|
| Deployment Frequency | 12 deploy / 4 долоо хоног | 3 deploy/долоо хоног (0.43/өдөр) | High | Өдөрт нэгээс долоо хоногт нэг удаагийн хүрээнд |
| Lead Time for Changes | Нийт 268 цаг / 12 deploy | 22.33 цаг (0.93 өдөр) | Elite | 1 өдрөөс бага |
| Change Failure Rate | 1 failed deploy / 12 deploy × 100 | 8.33% | High | Сургалтын лавлахад >5–10% |
| Failed Deployment Recovery Time | 4 цаг / 1 failed deploy | 4 цаг | High | 1 цагаас их, 1 өдрөөс бага |

### 3.1. Тооцооллын дүгнэлт

 Dataset-ийн дөрвөн үзүүлэлтийн гурав нь High, нэг нь Elite ангилалд байна. Үзүүлэлтүүд холимог тул багийн гүйцэтгэлд нэг нийтлэг ангилал оноохоос илүүтэй хэмжүүр тус бүрийг хянах нь зөв. Энэ жишээнд deploy-ийн давтамж болон алдааны дараах сэргээх хугацааг сайжруулах боломж байна.

## 4. Elite/High/Medium/Low ангилалтай харьцуулалт

Доорх нь даалгаврын харьцуулалтад ашигласан **сургалтын лавлах хүрээ** юм. DORA-ийн одоогийн албан ёсны гарын авлагад программ хангамж хүргэлтийн таван үзүүлэлтийг тайлбарладаг бөгөөд гүйцэтгэлийг өөрийн үйлчилгээний хүрээнд хугацааны явцад ажиглахыг зөвлөдөг. Иймээс энэ хүснэгтийг баталгаат зорилт эсвэл бусад багтай шууд харьцуулах хэмжүүр гэж үзэхгүй.

| Түвшин | Deployment Frequency | Lead Time | Change Failure Rate (сургалтын интервал) | Failed Deployment Recovery Time |
|---|---|---|---:|---|
| Elite | Хэрэгцээний үед, өдөрт олон удаа | 1 өдрөөс бага | 0–5% | 1 цагаас бага |
| High | Өдөрт нэгээс долоо хоногт нэг удаа | 1 өдөр–1 долоо хоног | >5–10% | 1 цагаас 1 өдөр хүртэл |
| Medium | Долоо хоногт нэгээс сард нэг удаа | 1 долоо хоног–1 сар | >10–15% | 1 өдөр–1 долоо хоног |
| Low | Сард нэгээс зургаан сард нэг удаа | 1 сараас урт | 15%-аас их | 1 долоо хоногоос урт |

CFR-ийн интервалуудыг сургалтын зорилгоор 2023 оны performance cluster-ийн 5%, 10%, 15% гэсэн жишиг утгуудаас ойролцоолсон. Энэ нь DORA-аас тогтоосон албан ёсны хатуу босго биш юм.

## 5. Sprint Retrospective

Доорх ажиглалтууд нь README-д тэмдэглэсэн Лаб 1–13-ын ажлын баримтад тулгуурласан ретроспектив.

### 5.1. Юу сайн болсон бэ?

- Git/GitHub workflow болон backlog-оос эхлээд CI, тест, статик шинжилгээ, мониторинг хүртэл ажлуудаа үе шаттай баримтжуулсан.
- CI-д тест болон чанарын шалгалтыг холбож, README-д backend-ийн 37 тест амжилттай болсон үр дүнг тэмдэглэсэн.
- Лаб 13-т Prometheus metrics, Grafana dashboard болон scrape тохиргоог төслийн кодод нэмсэн.
- Лаб 12-ын кодын review-оор edge case-ууд илрүүлж, тестээр шалгасан.

### 5.2. Юу сайжруулах шаардлагатай вэ?

- Лаб 1-ийн Scrum Roles хэсэгт PO, SM-ийн үүргийг багийн ярилцлагын дараа шинэчилнэ гэсэн тэмдэглэл үлдсэн. Үүрэг, шийдвэр гаргах хүрээ, хариуцлагыг багийн бүх гишүүнтэй тохирч баримтжуулах шаардлагатай.
- Тестийн үр дүн лаборатори бүрд өөр өөр байдлаар тайлбарлагдсан тул ашигласан орчин, ажиллуулсан команд, тестийн хамрах хүрээ, гарсан үр дүнг ижил бүтэцтэй тайлагнах шаардлагатай.
- User Story, acceptance criteria болон тэдгээрийг батлах тестийн хоорондын холбоог илүү тодорхой баримтжуулбал шаардлага биелсэн эсэхийг шалгахад хялбар болно.
- Тайлангийн зарим хэсэгт үр дүнг батлах screenshot, командын гаралт эсвэл тестийн тайланг нэг загвараар холбож өгөөгүй тул уншигч үр дүнг давтан шалгахад хүндрэлтэй.

### 5.3. Дараагийн удаа юуг өөрчлөх вэ?

- Sprint эхлэхэд PO, SM, Development Team-ийн үүрэг болон тухайн ажлын эзнийг хамтдаа баталгаажуулж, README-ийн багийн мэдээллийг шинэчилнэ.
- User Story бүрд шалгаж болох acceptance criteria тохирч, хэрэгжүүлэлт эхлэхээс өмнө холбогдох тестийн нөхцөлийг тодорхойлно.
- Лаборатори бүрийн тестийн тайланд орчин, команд, шалгасан зүйл, үр дүн, нотолгооны холбоосыг ижил загвараар бичнэ.
- README-г хүлээлгэн өгөхөөс өмнө багийн өөр нэг гишүүнээр хянуулж, нэр томьёо, үр дүн, screenshot болон тайлбар хоорондоо нийцэж байгаа эсэхийг шалгуулна.

## 6. Action Items

| № | Сайжруулалтын алхам | Хариуцах үүрэг | Дууссан гэж үзэх шалгуур |
|---|---|---|---|
| 1 | PO, SM болон Development Team-ийн үүрэг, шийдвэр гаргах хүрээ, ажлын эзнийг багийн уулзалтаар тохирч README-ийн багийн мэдээллийг шинэчлэх | Product Owner, Scrum Master | Гишүүн бүр өөрийн болон бусдын үүрэг, хариуцлагыг зөвшөөрч, README-д тэмдэглэсэн байна |
| 2 | User Story бүрд acceptance criteria болон шалгах тестийн нөхцөлийг тодорхойлох | Product Owner, Development Team | Дараагийн sprint-д сонгосон бүх User Story шалгаж болох acceptance criteria болон тестийн нөхцөлтэй байна |
| 3 | Тестийн үр дүнг орчин, команд, хамрах хүрээ, passed/failed тоо, нотолгооны холбоостой нэг загвараар тайлагнах | Development Team | Дараагийн лабораторийн тестийн тайлан бүр уг мэдээллийг бүрэн агуулсан байна |
| 4 | Лаб 12-ын validation шаардлага бүрийг холбогдох тестийн кейстэй холбож, шалгагдаагүй нөхцөл байвал тест нэмэх | Development Team | Validation шаардлага бүр дор хаяж нэг тесттэй, үр дүн нь тайланд дурдагдсан байна |
| 5 | Тайлан хүлээлгэн өгөхийн өмнө peer review хийж, README-ийн агуулга ба форматад хяналтын жагсаалт ашиглах | Scrum Master, Development Team | Тайлан бүр дор хаяж нэг багийн гишүүний review-тэй, шалгах жагсаалт нь бүрэн байна |

## 7. Ашигласан лавлах

- [DORA: Software delivery performance metrics](https://dora.dev/guides/dora-metrics/) — одоогийн таван үзүүлэлт болон хэмжилтийг сайжруулалтад хэрэглэх тухай.
- [The 2023 DevOps performance clusters](https://octopus.com/blog/software-delivery-performance-clusters-2023) — 2023 оны дөрвөн үзүүлэлтийн performance cluster-ийн сургалтын лавлах.

## 8. Дүгнэлт

Энэ лабораторийн хүрээнд 12 deployment-ээс DORA-ийн дөрвөн үзүүлэлтийг тооцож, сургалтын ангиллын лавлахтай харьцууллаа. Тооцооллын дүн нь Deployment Frequency 3 deploy/долоо хоног, Lead Time 22.33 цаг, Change Failure Rate 8.33%, Failed Deployment Recovery Time 4 цаг байв.

Лаб 1–13-ын баримтаас CI, тест, кодын review болон мониторингийн ажлууд ахицтай байсан ч багийн үүрэг, User Story-ийн acceptance criteria, тестийн тайлагнал болон README-ийн нотолгоог илүү нэг мөр болгох шаардлагатай гэж дүгнэв. Дараагийн sprint-д эдгээр ажлын хариуцагч, шалгах шалгуурыг урьдчилан тохирч, үр дүнг ижил бүтэцтэй баримтжуулна.

=======
>>>>>>> 6732899 (feat: add Job Seeker dashboard page and styles for portal layout)

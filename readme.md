# Knowledge Management System (KMS) PLN Suku Cadang

Dokumentasi awal untuk project `Knowledge Management System (KMS)` PT PLN Suku Cadang.

Versi: `1.0.0`  
Developer: `Steven Nehemia Aritonang (Magang)`  
Departemen: `Perencanaan dan Pengembangan Bisnis (Renbis) - IT`  
Kategori Produk: `Internal Corporate Software`

## Daftar Isi

- [Ringkasan Sistem](#ringkasan-sistem)
- [Alur Penggunaan Admin](#alur-penggunaan-admin)
- [Tampilan Aplikasi](#tampilan-aplikasi)
- [Fitur Utama](#fitur-utama)
- [Arsitektur Sistem](#arsitektur-sistem)
- [Struktur Folder](#struktur-folder)
- [Teknologi yang Digunakan](#teknologi-yang-digunakan)
- [Keamanan](#keamanan)
- [Filtering System](#filtering-system)
- [Dashboard and Reporting](#dashboard-and-reporting)
- [Testing](#testing)
- [Build and Deploy](#build-and-deploy)
- [User Roles](#user-roles)
- [Roadmap](#roadmap)

## Ringkasan Sistem

Knowledge Management System (KMS) adalah platform internal perusahaan untuk:

- Manajemen dokumen terpusat
- Pelatihan dan asesmen karyawan
- Tracking aktivitas pengguna
- Kontrol akses dan compliance
- AI-based document processing
- Knowledge intelligence untuk peningkatan performa tim

KMS menggabungkan konsep:

- Document Management System (DMS)
- Learning Management System (LMS)
- Enterprise Search / Knowledge Base

## Alur Penggunaan Admin

1. Admin login ke sistem menggunakan akun administrator.
2. Admin masuk ke dashboard utama untuk memantau statistik sistem.
3. Admin mengelola user, kategori, divisi, dokumen, dan bank soal.
4. Admin memonitor aktivitas pengguna serta attempt exam.
5. Admin menggunakan insight tersebut untuk mendukung kontrol akses, evaluasi, dan knowledge governance.

## Tampilan Aplikasi

### Akses Awal

### Landing Page

![Landing Page](<./images_readme/homepage fitur.png>)

### Login

![Login](<./images_readme/login fitur.png>)

### Register

![Register](<./images_readme/register.png>)

### Dashboard Utama

![Dashboard Utama](<./images_readme/homepage fitur.png>)

### Statistik Sistem

![Statistik Sistem](<./images_readme/statistic.png>)

### Manajemen User

![Manage User](<./images_readme/manage user.png>)

### Manajemen Kategori

![Manage Categories](<./images_readme/manage categories.png>)

### Manajemen Divisi

![Manage Division](<./images_readme/manage division.png>)

### Repository Dokumen

![Repository Dokumen](<./images_readme/repositori fitur.png>)

### Upload Dokumen

![Upload Dokumen](<./images_readme/upload doc.png>)

### Monitoring Aktivitas

![Activity Monitoring](<./images_readme/activ monitoring.png>)

### Riwayat Aktivitas

![Riwayat Aktivitas](<./images_readme/history fitur.png>)

### Fitur Exam

![Fitur Exam](<./images_readme/exam fitur.png>)

### Pengelolaan dan Monitoring Exam

![Exam 1](<./images_readme/exam 1.png>)

### Proses Exam

![Exam 2](<./images_readme/exam 2.png>)

### Progress dan Navigasi Exam

![Exam 3](<./images_readme/exam 3.png>)

### Hasil Exam

![Exam 4](<./images_readme/exam 4.png>)

### Monitoring Attempt User

![User Attempt](<./images_readme/user attemp.png>)

## Fitur Utama

### 1. Document Repository

- Upload dokumen: PDF, Word, Excel, PowerPoint, dan Image
- Preview dokumen secara inline
- Safe preview untuk file tertentu
- Kategori, metadata, dan filtering
- Pencarian berdasarkan judul, deskripsi, kategori, dan uploader
- Pagination dan sorting
- Kontrol izin download (`canDownload`)

Aktivitas yang dilacak:

- View count
- Download count

### 2. Knowledge Training and Exam Module

- Bank soal dan modul ujian
- Pengerjaan ujian berbasis waktu
- Perhitungan skor otomatis
- Passing grade
- Riwayat ujian user dan admin
- Tracking waktu pengerjaan
- Evaluasi hasil

### 3. Activity Tracking and Analytics

Aktivitas yang dilacak otomatis:

| Aktivitas | Tracking | Dampak |
| --- | --- | --- |
| View Document | Ya | Audit dan analisis kebiasaan akses |
| Download Document | Ya | Compliance dan kontrol distribusi |
| Exam Attempt | Ya | Evaluasi knowledge |
| Admin Action | Ya | Governance |

### 4. AI Processing

- Ekstraksi teks otomatis (`textContent`)
- Perhitungan `wordCount`
- Embedding vector untuk kebutuhan semantic search

Status pipeline:

- `pending`
- `processing`
- `completed`
- `failed`

### 5. Access Control and Compliance

- JWT authentication
- Role-based access control
- Protected download
- Restriction untuk dokumen sensitif
- Audit trail aktivitas

## Arsitektur Sistem

```text
Frontend (React + Tailwind)
    |
    v
Backend (Node.js + Express)
    |
    v
Database (MongoDB)
```

## Struktur Folder

```text
/backend
  /controllers
  /models
  /routes
  /middleware
  /utils

/frontend
  /src
    /pages
    /components
    /contexts
    /api
    /utils
```

## Teknologi yang Digunakan

### Frontend

- React.js
- TailwindCSS
- React Router
- Context API

### Backend

- Node.js
- Express.js
- MongoDB + Mongoose
- Multer
- JWT Authentication
- AI Processing

## Keamanan

- Token-based authentication
- Protected download URLs
- Role-based access control
- Server-side file path validation
- Prevent unsafe preview injection
- Download permission gating

## Filtering System

- Category
- Department
- Document type
- Status
- Period
- Keyword search
- Multi-filter stacking
- Auto-pagination

## Dashboard and Reporting

- Total dokumen
- Total views dan downloads
- Aktivitas pengguna
- Riwayat ujian
- Distribusi kategori

## Testing

- Unit testing
- Integration testing
- API testing via Postman / Insomnia

## Build and Deploy

### Development

```bash
npm install
cd backend && npm install
cd ../frontend && npm install
npm run dev
```

### Production

```bash
npm run build
pm2 start server.js
```

### Environment Variables

```env
REACT_APP_API_URL=http://your-server/api
JWT_SECRET=xxxxx
MONGO_URI=mongodb+srv://...
```

## User Roles

### Admin

- Upload, edit, delete document
- Manage categories
- Melihat seluruh activity dan exam history
- Akses dashboard admin

### User

- Melihat dokumen sesuai izin
- Preview dokumen
- Mengikuti ujian
- Melihat riwayat pribadi
- Tidak bisa download jika `canDownload = false`

## Roadmap

- [ ] Versioning dokumen
- [ ] Approval workflow
- [ ] Single Sign-On (SSO / OAuth2)
- [ ] Semantic search
- [ ] Document summarization
- [ ] Notification engine
- [ ] Multi-language support

# Knowledge Management System (KMS) PLN Suku Cadang

Dokumentasi awal untuk project `Knowledge Management System (KMS)` PT PLN Suku Cadang.

Versi: `1.0.0`  
Developer: `Steven Nehemia Aritonang (Magang)`  
Departemen: `Perencanaan dan Pengembangan Bisnis (Renbis) - IT`  
Kategori Produk: `Internal Corporate Software`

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

## Tampilan Aplikasi

Bagian ini sudah aku susun memakai gambar dari folder `images_readme/`. Kamu bisa nanti:

- mengganti judul tiap subsection
- menghapus gambar yang tidak dipakai
- memindahkan urutan screenshot
- mengganti nama file agar lebih rapi

### Landing Page

![Landing Page](./images_readme/Screenshot%202026-04-20%20092559.png)

### Login

![Login](./images_readme/Screenshot%202026-04-20%20092730.png)

### Register

![Register](./images_readme/Screenshot%202026-04-20%20092922.png)

### Home / Dashboard

![Home Dashboard](./images_readme/Screenshot%202026-04-20%20092936.png)

### Repository Dokumen

![Repository](./images_readme/Screenshot%202026-04-20%20093000.png)

### Detail Dokumen

![Detail Dokumen](./images_readme/Screenshot%202026-04-20%20093021.png)

### Upload Dokumen

![Upload Dokumen](./images_readme/Screenshot%202026-04-20%20093052.png)

### Halaman Exam

![Halaman Exam](./images_readme/Screenshot%202026-04-20%20093105.png)

### Pengerjaan Exam

![Pengerjaan Exam](./images_readme/Screenshot%202026-04-20%20093121.png)

### Hasil Exam

![Hasil Exam](./images_readme/Screenshot%202026-04-20%20093219.png)

### History / Aktivitas

![History Aktivitas](./images_readme/Screenshot%202026-04-20%20093240.png)

### Profile

![Profile](./images_readme/Screenshot%202026-04-20%20093310.png)

### Admin Dashboard

![Admin Dashboard](./images_readme/Screenshot%202026-04-20%20093337.png)

### Admin User Management

![Admin User Management](./images_readme/Screenshot%202026-04-20%20093415.png)

### Admin / Fitur Tambahan

![Admin Tambahan](./images_readme/Screenshot%202026-04-20%20093445.png)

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

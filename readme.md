📌 README — Knowledge Management System (KMS) PLN Suku Cadang

Dokumentasi lengkap, profesional, dan terstruktur.

✨ Knowledge Management System (KMS)

Versi: 1.0.0
Developer: Steven Nehemia Aritonang (Magang)
Departemen: Perencanaan dan Pengembangan Bisnis (Renbis) - IT
Kategori Produk: Internal Corporate Software

📘 Ringkasan Sistem

Knowledge Management System (KMS) adalah platform internal perusahaan untuk:

- Manajemen dokumen terpusat (repository)
- Pelatihan & asesmen karyawan (exam module)
- Tracking aktivitas (view, download, exam)
- Kontrol akses & compliance
- AI-based document processing (text extraction + embedding)
- Peningkatan performa tim melalui knowledge intelligence

KMS menggabungkan elemen dari:

- DMS (Document Management System)
- LMS (Learning Management System)
- Enterprise Search / Knowledge Base

Compliance Monitoring

Platform ini dibangun untuk organisasi modern yang membutuhkan governance, distribusi pengetahuan, dan evaluasi kapabilitas tim secara real-time.

🚀 Fitur Utama
1. Document Repository (DMS Layer)

- Upload dokumen (PDF, Word, Excel, PowerPoint, Image)
- Preview dokumen (inline preview + safe preview)
- Kategori, metadata, filtering
- Pencarian penuh (title, description, category, uploader)
- Paging & sorting
- Kontrol izin download (canDownload)

Activity tracking:

- View count
- Download count

2. Knowledge Training & Exam Module (LMS Layer)

- Bank soal & modul ujian
- Pengerjaan ujian berbasis waktu
- Perhitungan skor otomatis
- Passing grade
- Riwayat ujian (user & admin)
- Tracking waktu pengerjaan
- Evaluasi hasil (result page)

3. Activity Tracking & Analytics

Aktivitas yang dilacak otomatis:

   Aktivitas	  Tracking	         Dampak
View Document	     ✔	        Audit & habit analysis
Download Document	 ✔	        Compliance & kontrol distribusi
Exam Attempt	     ✔	        Evaluasi knowledge
Admin Action	     ✔	        Governance

👀 Data activity tersedia per-user dan per-admin.

4. AI Processing (Corporate AI Layer)

- Ekstraksi teks otomatis (textContent)
- Perhitungan wordCount
- Embedding vector untuk future use (semantic search)

Status pipeline:

- pending
- processing
- completed
- failed

5. Access Control & Compliance

JWT authentication

Role-based access:

Admin: full control
User: restricted

Download permission per dokumen

Restriction untuk dokumen sensitif

Audit trail penuh

🏗 Arsitektur Sistem
┌────────────────────────────┐
│    Frontend (React)        │
│ - React + Tailwind         │
│ - Context Auth & Activity  │
│ - Document preview         │
│ - Exam engine              │
└───────────────▲────────────┘
                │
                ▼
┌────────────────────────────┐
│    Backend (Node + Express)│
│ - REST API                 │
│ - Document Controller      │
│ - Exam Controller          │
│ - AI processing pipeline   │
└───────────────▲────────────┘
                │
                ▼
┌────────────────────────────┐
│    Database (MongoDB)      │
│ - Documents                │
│ - Categories               │
│ - Users                    │
│ - Activity Logs            │
│ - Exams / Attempts         │
└────────────────────────────┘

🧩 Struktur Folder (Developer-Friendly)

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

⚙ Teknologi yang Digunakan

Frontend
- React.js
- TailwindCSS
- React Router
- Context API

Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- Multer (file upload)
- JWT Authentication
- AI Processing
- Text extraction (custom pipeline)
- Embedding vector store (compatible with LLM search)

🔐 Keamanan

- Token-based authentication
- Protected download URLs
- Role-based access control
- Server-side file path validation
- Prevent unsafe preview injection
- Download permission gating (canDownload)

📂 Fitur Penyaringan (Filtering System)

- Category
- Department
- Document type
- Status
- Period (Semester-based)
- Keyword search
- Multi-filter stacking
- Auto-pagination (12 docs per page)

📊 Fitur Dashboard & Reporting (Admin)

- Total dokumen
- Total views / downloads
- Aktivitas pengguna
- Riwayat ujian
- Distribusi kategori

🧪 Testing

- Unit testing (suggested: Jest)
- Integration testing
- API test via Postman / Insomnia

📦 Build & Deploy
Development
npm install
npm run dev

Production Build
npm run build
pm2 start server.js

Environment Variables
REACT_APP_API_URL=http://your-server/api
JWT_SECRET=xxxxx
MONGO_URI=mongodb+srv://...

👥 User Roles

Admin:
- Upload, edit, delete document
- Manage categories
- Lihat seluruh activity & exam history
- Akses dashboard

User:
- Lihat dokumen sesuai izin
- Preview online
- Mengikuti ujian
- Lihat riwayat pribadi
- Tidak bisa download jika canDownload = false

🧭 Roadmap Versi Berikutnya

[ ] Versioning dokumen
[ ] Approval workflow
[ ] Single Sign-On (SSO / OAuth2)
[ ] Semantic search (AI vector search)
[ ] Document summarization
[ ] Notification engine
[ ] Multi-language support
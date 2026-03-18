# Dokumentasi API Backend - Love In Motion VC

Dokumen ini berisi daftar seluruh endpoint API yang tersedia di backend ini beserta contoh *request* dan *authorization* yang dibutuhkan.

---

## 1. Authentication (`/api/auth`)

### 1.1 Register User
- **Endpoint:** `POST   `
- **Auth:** Public
- **Body (`application/json`):**
  ```json
  {
    "fullName": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "08123456789",
    "city": "Jakarta",
    "gender": "Laki-laki",
    "age": 25
  }
  ```
- **Response (201):** Mengembalikan object user dan JWT token.

### 1.2 Login User
- **Endpoint:** `POST /api/auth/login`
- **Auth:** Public
- **Body (`application/json`):**
  ```json
  {
    "email": "test@example.com",
    "password": "password123"
  }
  ```
- **Response (200):** Mengembalikan object user dan JWT token.

### 1.3 Login Admin
- **Endpoint:** `POST /api/auth/admin/login`
- **Auth:** Public
- **Body (`application/json`):**
  ```json
  {
    "username": "admin",
    "password": "adminpassword"
  }
  ```
- **Response (200):** Mengembalikan object admin dan JWT token.

---

## 2. Challenge Management (`/api/challenges`)

### 2.1 Get All Challenges
- **Endpoint:** `GET /api/challenges`
- **Auth:** Bearer Token (User/Admin)
- **Response (200):** List Challenge.

### 2.2 Create Challenge
- **Endpoint:** `POST /api/challenges`
- **Auth:** Bearer Token (Hanya Admin)
- **Body (`application/json`):**
  ```json
  {
    "id": "CHAL2026-01",
    "name": "Challenge Walking 25 KM",
    "description": "Virtual Walk",
    "start_date": "2026-03-01",
    "end_date": "2026-03-31",
    "categories": ["Walking 25 KM", "Running 10 KM"],
    "image_url": "https://link-to-image.jpg"
  }
  ```
- **Response (201):** Sukses message dan ID.

### 2.3 Update Challenge
- **Endpoint:** `PUT /api/challenges/:id`
- **Auth:** Bearer Token (Hanya Admin)
- **Body (`application/json`):** (Field yang ingin di-*update* saja)
  ```json
  {
    "status": "completed"
  }
  ```
- **Response (200):** Sukses message.

### 2.4 Delete Challenge
- **Endpoint:** `DELETE /api/challenges/:id`
- **Auth:** Bearer Token (Hanya Admin)
- **Response (200):** Sukses message.

---

## 3. Activities & User Registration (`/api`)

### 3.1 Registrasi/Join Challenge
- **Endpoint:** `POST /api/user-challenges`
- **Auth:** Bearer Token (User)
- **Body (`application/json`):**
  ```json
  {
    "challengeId": "CHAL2026-01",
    "category": "Walking 25 KM"
  }
  ```
- **Response (201):** Status pending, menunggu verifikasi Admin.

### 3.2 Verifikasi Pendaftaran Challenge
- **Endpoint:** `PATCH /api/user-challenges/:id/verify`
- **Auth:** Bearer Token (Hanya Admin)
- **Response (200):** Sukses mengubah status join menjadi 'verified'.

### 3.3 Upload Aktivitas (Dengan Gambar)
- **Endpoint:** `POST /api/activities`
- **Auth:** Bearer Token (User)
- **Headers:** *Tidak perlu di-set secara manual di frontend/fetch agar browser mengatur *boundary*-nya otomatis.*
- **Body (`multipart/form-data`):**
  - `challengeId`: ID challenge (string)
  - `category`: Kategori yg diikuti (string)
  - `date`: Tanggal aktivitas (YYYY-MM-DD)
  - `distance`: Jarak (decimal)
  - `location`: Lokasi (string)
  - `time`: Waktu / Durasi (string)
  - `igLink`: Link post instagram (string)
  - `screenshot`: **File Image (Max 5MB - JPG, JPEG, PNG)**
- **Response (201):** Status pending, mengembalikan URL akses screenshot.

### 3.4 Verifikasi Bukti Aktivitas
- **Endpoint:** `PATCH /api/activities/:id/verify`
- **Auth:** Bearer Token (Hanya Admin)
- **Body (`application/json`):**
  ```json
  {
    "points": 100
  }
  ```
- **Response (200):** Menambahkan distance/points ke User Challenge (Leaderboard).

### 3.5      Bukti Aktivitas
- **Endpoint:** `PATCH /api/activities/:id/reject`
- **Auth:** Bearer Token (Hanya Admin)
- **Body (`application/json`):**
  ```json
  {
    "reason": "Gambar blur atau tidak valid"
  }
  ```
- **Response (200):** Status aktivitas ditolak dengan alasan.

---

## 4. Leaderboard (`/api`)

### 4.1 Ambil Data Leaderboard
- **Endpoint:** `GET /api/leaderboard/:challengeId/:category`
- **Auth:** Public / Token (Sesuai kebutuhan, saat ini endpoint tidak diproteksi)
- **Response (200):**
  ```json
  [
    {
      "user_id": "USER26031234",
      "full_name": "Test User",
      "total_points": 100,
      "total_distance": 5.5
    }
  ]
  ```

---

## 🔒 Catatan Authorization
Setiap endpoint yang memiliki tag **Bearer Token** wajib menyertakan token JWT pada header request Anda:

```http
Authorization: Bearer <TulisTokenAndaDiSini>
```
Token ini didapatkan pada saat *Login* sebagai User (untuk akses route umum) atau Login sebagai Admin (untuk akses route Admin).

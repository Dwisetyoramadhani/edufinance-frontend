# npx sv create edufinance-frontend
✔ Which template would you like? › SvelteKit minimal
✔ Add type checking with TypeScript? › Yes, using TypeScript syntax
✔ What would you like to add to your project? › prettier, eslint, tailwindcss
✔ tailwindcss: Which plugins would you like to add? › forms
✔ Which package manager? › npm

# cd edufinance-frontend
# npm install lucide-svelte

## Koneksi ke backend

1. Salin `.env.example` menjadi `.env`.
2. Atur `PUBLIC_API_URL` ke alamat root backend. Untuk konfigurasi default Rust
   (`BIND_ADDR=127.0.0.1:3000`), gunakan `http://127.0.0.1:3000`.
3. Jalankan frontend dengan `npm run dev`.

Variabel `PUBLIC_API_URL` dapat diakses browser karena hanya berisi alamat API,
bukan kredensial. Jangan menyimpan API key atau secret di variabel berawalan
`PUBLIC_`.

Client bersama berada di `src/shared/lib/api-client.ts`:

```ts
import { apiGet, apiSend } from '$shared/lib/api-client';
import type { PaginatedResponse } from '$shared/types/api-response.type';

interface Bill {
  bill_id: number;
  bill_type: string;
  amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: string;
}

const bills = await apiGet<PaginatedResponse<Bill>>('/api/bills');
const created = await apiSend<{ created_count: number; skipped_count: number }>(
  'POST',
  '/api/bills/bulk',
  {
    bill_type: 'SPP',
    amount: 150000,
    due_date: '2026-12-31',
    period: '2026-12'
  },
  { token }
);
```

Client menambahkan `Accept: application/json`, mengirim body objek sebagai JSON,
meneruskan bearer token opsional, dan melempar `HttpError` untuk respons gagal.
Request tanpa body seperti `GET` atau `DELETE` juga didukung. Untuk query
parameter, gunakan `URLSearchParams`, misalnya
`/api/bills?${new URLSearchParams({ page: '1', per_page: '10' })}`. Endpoint
login berada di luar prefix `/api`:
`apiSend<{ access_token: string; token_type: string; expires_in: number }>(
'POST', '/auth/login', { identifier, password })`. Login mengembalikan
`access_token`; teruskan token itu sebagai `{ token }` pada request berikutnya.

Untuk mengambil data saat halaman dirender, panggil client dari `+page.server.ts`
agar request berjalan di server SvelteKit:

```ts
import { apiGet } from '$shared/lib/api-client';
import type { PaginatedResponse } from '$shared/types/api-response.type';
import type { PageServerLoad } from './$types';

interface Bill {
  bill_id: number;
  bill_type: string;
  amount: number;
  paid_amount: number;
  remaining_amount: number;
  status: string;
}

export const load: PageServerLoad = async ({ locals }) => {
  const token = locals.accessToken; // Tambahkan dari sesi pada hooks.server.ts
  return {
    bills: await apiGet<PaginatedResponse<Bill>>('/api/bills', { token })
  };
};
```

Backend mengirim DTO JSON secara langsung (tanpa wrapper `success/data`), daftar
tagihan memakai `{ items, total, page, per_page }`, dan error memakai
`{ error }`. JWT berlaku satu jam. Login menyimpan access token dalam cookie
HttpOnly, lalu `hooks.server.ts` membacanya ke `locals.accessToken` untuk request
server berikutnya. Jangan menyimpan JWT di variabel `PUBLIC_`.

Backend saat ini tidak memasang middleware CORS. Karena itu, panggilan langsung
dari browser ke port `3000` akan diblokir oleh browser jika frontend berjalan di
port berbeda. Gunakan `+page.server.ts` untuk request yang dirender server, atau
tambahkan konfigurasi CORS di backend sebelum melakukan fetch langsung dari
komponen browser.

# Bagian 9 — AI Assistant di Board Personal

> Sumber: `docs/SystemDesign.md` bagian 9. Gunakan file ini untuk tugas `lib/ai/*`, `app/api/ai/*`, pengaturan AI, dan tes AI.

## Prinsip

| Prinsip | Penjelasan |
|---|---|
| **Pakai key sendiri** | Pengguna menghubungkan provider pilihannya. Kinetix tidak menjual kuota AI |
| **Berdasarkan data tim** | AI hanya memakai data yang boleh dibaca penggunanya |
| **Manusia yang memutuskan** | AI hanya membuat draf. Tidak ada aksi tanpa konfirmasi pengguna |
| **Ada cadangan** | Jika AI gagal atau belum disambungkan, tampilkan ringkasan berbasis aturan |
| **Privasi** | Harus diaktifkan sendiri. Isi percakapan tidak dicatat |
| **Mudah ganti provider** | Satu lapisan adapter |

## Provider yang didukung

| Provider | Format | Catatan |
|---|---|---|
| Google Gemini | Asli atau kompatibel OpenAI | Key dari Google AI Studio. Free tier: data bisa dipakai Google — **wajib ada notifikasi ke user** |
| Groq | Kompatibel OpenAI | Cepat, cocok untuk Daily Brief dan Quick add. Kebijakan data belum dicek — periksa sebelum rilis |
| Kompatibel OpenAI (bebas) | Kompatibel OpenAI | Termasuk OpenRouter dan sejenisnya. URL diisi pengguna |

**Tidak ada provider default di UI** (D20) — tampilkan daftar dengan petunjuk singkat per provider.

## Interface adapter (`lib/ai/types.ts`)

```ts
export interface ChatMessage { role: 'system' | 'user' | 'assistant'; content: string }
export interface ProviderConfig { id: string; label: string; baseUrl: string; model: string; apiKey: string }
export interface LLMProvider {
  id: string;
  chat(cfg: ProviderConfig, messages: ChatMessage[],
       opts?: { json?: boolean; temperature?: number; timeoutMs?: number }
  ): Promise<{ text: string; usage?: { input?: number; output?: number } }>;
  test(cfg: ProviderConfig): Promise<{ ok: boolean; error?: string }>;
}
```

## Penyimpanan API key (aturan keamanan)

| Hal | Aturan |
|---|---|
| Enkripsi | AES-256-GCM dengan `AI_ENCRYPTION_KEY` sebelum dikirim ke Apps Script |
| Tempat simpan | Script Properties (`aikey:{user_id}`), **bukan** di sheet |
| Membuka kembali | Hanya di server Next.js, tepat sebelum memanggil provider |
| Tampilan | Hanya 4 karakter terakhir |
| Log | Header `Authorization` dan isi prompt tidak pernah dicatat |

## Fitur AI dan bentuk keluaran

| Fitur | Masukan | Keluaran (JSON) | Peran | Fase |
|---|---|---|---|---|
| **Smart check-in** | Tugas selesai, jam tercatat, tugas hari ini, hambatan | `{ done, plan, blockers, sources[] }` | Semua | 2 |
| **Daily Brief** | Tugas terbuka, tenggat, prioritas, hambatan | `{ priorities[3]{taskId,reason}, warnings[] }` | Semua | 2 |
| **Laporan mingguan** | Check-in, tugas, jam 7 hari | `{ summary, highlights[], risks[], next[] }` | Lead, Admin | 3 |
| **Pulse Insights** | Check-in dan tugas tim | `{ atRisk[], repeatedBlockers[], suggestions[] }` | Lead, Admin | 3 |
| **Quick add** | Kalimat bebas | `{ title, assignee?, due?, priority?, tags? }` | Semua | 2 (tentatif) |
| **Tanya Kinetix** | Pertanyaan + data boleh dibaca | Jawaban + sumber | Semua | Fase berikutnya |

## Kode galat AI di UI

| Kode | Yang tampil | Tindakan |
|---|---|---|
| `AI_NOT_CONFIGURED` | Kartu "Hubungkan AI" + ringkasan cadangan | Tombol ke Pengaturan |
| `AI_DISABLED_BY_POLICY` | "AI dinonaktifkan oleh admin workspace" | Hubungi Admin |
| `AI_KEY_INVALID` | "Key ditolak provider" | Perbarui key |
| `AI_RATE_LIMITED` | "Batas pemakaian tercapai, coba lagi nanti" | Tunggu |
| `AI_TIMEOUT` | "Asisten terlalu lama menjawab" | Coba lagi |
| `AI_BAD_OUTPUT` | Ringkasan cadangan | Coba lagi |

Semua hasil AI diberi label **Draf AI**, bisa diedit, dan punya tombol **Ulangi**.

# AbdullohIA

Ro'yxatdan o'tishsiz, ochiq AI chat — har kim saytga kirishi bilan darhol savol yoza oladi.
Barcha suhbatlar saqlanadi va admin panel orqali sizga (dasturchiga) ko'rinadi.

## Tuzilishi

```
abdullohia/
  server.js         # Express backend (chat, admin)
  database.js        # SQLite baza sozlamalari
  public/
    index.html        # Chat ekrani (ro'yxatdan o'tish YO'Q)
    admin.html         # Admin panel
    style.css / admin.css
    script.js / admin.js
  .env                # Sozlamalar (tayyor holda)
  package.json
```

## 1) O'rnatish

Kompyuteringizda **Node.js** (18+) o'rnatilgan bo'lishi kerak. So'ng loyiha papkasida
terminalda:

```bash
npm install
```

## 2) Sozlash (.env)

`.env` faylini oching va quyidagilarni to'ldiring:

- `OPENAI_API_KEY` — o'zingizning OpenAI API kalitingiz
  (https://platform.openai.com/api-keys). **Foydalanuvchidan hech qachon so'ralmaydi.**
- `ADMIN_KEY` — barcha suhbatlarni ko'rish uchun o'zingiz o'ylab topgan maxfiy so'z
  (allaqachon `abdulloh_maxfiy_2026` deb qo'yilgan, xohlasangiz o'zgartiring)

## 3) Ishga tushirish

```bash
npm start
```

Server ishga tushgach: **http://localhost:3000** — shu manzilni brauzerda qo'lda oching.

## 4) Qanday ishlaydi

1. Foydalanuvchi saytga kiradi — **hech qanday ro'yxatdan o'tish yo'q**, darhol yozishi mumkin.
2. Har bir brauzer o'zining anonim sessiyasiga ega (fon rejimida, ko'rinmas holda) — shu
   orqali suhbat tarixi saqlanib, keyingi safar davom etadi.
3. Savol yozadi → server OpenAI API orqali javob oladi va buni bazaga saqlaydi.

## 5) Admin — barcha suhbatlarni ko'rish

**http://localhost:3000/admin.html** ga kiring, `.env` dagi `ADMIN_KEY` ni kiriting.
Chapda barcha tashrif buyuruvchilarning suhbatlari (sana va xabarlar soni bilan) chiqadi,
ustiga bossangiz o'ng tomonda to'liq yozishma ko'rinadi.

Kalit shu brauzer vkladkasi ochiq turgan davrgacha eslab qolinadi, keyin qayta kiritish
kerak bo'ladi.

## 6) Internetga chiqarish (deploy)

Loyihani jonli saytga aylantirish uchun **Render** yoki **Railway** kabi xizmatlardan
foydalanishingiz mumkin. `.env` dagi maxfiy kalitlarni deploy platformasining
"Environment Variables" bo'limiga qo'shing — kodga yozib qo'ymang.

## 7) Keyingi qadamlar (ixtiyoriy yaxshilashlar)

- Suhbatlarni bo'lib-bo'lib yuklash (pagination)
- Chatga rasm/fayl yuborish imkoniyati
- Agar kelajakda hisob tizimi (login) qayta kerak bo'lsa, alohida qo'shib berish mumkin

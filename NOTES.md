# Virtual Lab — Daily Run Guide

## Start Project (Every Time)

### Terminal 1 — Backend:
cd "c:\Users\ADMIN\Downloads\virtual lab\backend"
npm run dev

### Terminal 2 — Public Link (changes every restart):
ngrok http 5000
OR
cloudflared tunnel --url http://localhost:5000

> Copy the https:// link and share on WhatsApp

---

## Important Notes
- ngrok gives a NEW link every restart (free plan limitation)
- To get permanent link → deploy to Render + Vercel
- Frontend is built and served from backend (port 5000)
- After frontend code changes → run: cd frontend && npm run build

## Auth Limits
- JWT token expires in 7 days
- OTP expires in 10 minutes
- If login fails → check backend terminal is running

## Accounts
- Register with OTP → check backend terminal for OTP code
- Admin role → manually set in DB
- Teacher role → select during registration

## Public Link History
- https://diana-twinborn-ngoc.ngrok-free.dev (old)
- New link generated every session

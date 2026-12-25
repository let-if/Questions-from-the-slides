# Admin panel

React (Vite) panel to review subscription payments and block users.

```bash
cd admin
cp .env.example .env     # set VITE_API_URL
npm install
npm run dev              # http://localhost:5173
```

Only users with `isAdmin = true` in the database can sign in.

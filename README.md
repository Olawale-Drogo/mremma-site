This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Run with Docker

If you do not already have a project-root `.env`, copy `.env.example` to `.env`. Otherwise, keep your existing `DATABASE_URL` and add the three `ADMIN_*` values below. The database must be reachable from the `mremma-network` Docker network, which is declared external in `compose.yaml` and must already exist.

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:5432/DATABASE?schema=public
ADMIN_USERNAME=your-admin-username
ADMIN_PASSWORD=use-a-long-random-password
ADMIN_SESSION_SECRET=use-at-least-32-random-characters
```

The dashboard at `/admin` requires these admin credentials. The password must be at least 12 characters and the session secret at least 32 characters. Keep `.env` private and do not commit it.

Generate a session secret with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

Build and start the app with:

```bash
docker compose up --build -d
```

Prisma Client is generated during the build. The database connection is only required when a page or API handles a request, not while building the image. Projects are stored in PostgreSQL; only published projects appear on `/projects`, and featured published projects appear on the home page.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

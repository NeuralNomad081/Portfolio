# Deployment Guide

This project needs a host that can run server code, such as Vercel. The chatbot, contact form and visitor stats all use API routes.

> [!WARNING]
> Do not set `output: "export"` in `next.config.ts`, and do not deploy to a static host such as GitHub Pages. The API routes, redirects and headers will not work there.

---

## Deploy to Vercel

Vercel is the creator of Next.js and offers zero-configuration deployment.

1.  Go to [Vercel.com](https://vercel.com) and Sign Up/Login.
2.  Click **"Add New..."** -> **"Project"**.
3.  Import your GitHub repository.
4.  **Framework Preset**: It should auto-detect "Next.js".
5.  **Root Directory**: Leave it as it is. The app is at the top of the repository.
6.  **Environment Variables**: Add the keys listed in [`.env.example`](.env.example). Its comments say what each one is for and which are optional.
7.  Click **Deploy**.

Vercel then deploys every push to `main`, and builds a preview for each pull request.

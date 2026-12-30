# Deployment Guide

This project is configured for **Dynamic Deployment** (Vercel recommended) to support the Chatbot feature.

> [!WARNING]
> The **Chatbot** feature requires server-side API routes. It will **NOT** work if deployed to GitHub Pages (Static Export).
> If you must use GitHub Pages, you will need to disable the Chatbot or use an external backend.

---

## Deploy to Vercel

Vercel is the creator of Next.js and offers zero-configuration deployment.

1.  Go to [Vercel.com](https://vercel.com) and Sign Up/Login.
2.  Click **"Add New..."** -> **"Project"**.
3.  Import your GitHub repository.
4.  **Framework Preset**: It should auto-detect "Next.js".
5.  **Root Directory**: **IMPORTANT!** Click "Edit" and select the `web` folder (since your app is inside the `web` subdirectory).
6.  Click **Deploy**.

*Note: Vercel handles the build process automatically. You don't need to change `next.config.ts` for Vercel, but keeping `output: 'export'` works fine too.*

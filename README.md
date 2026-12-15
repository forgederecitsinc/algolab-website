# AlgoLab

Interactive CS & algorithm explorable explanations built with **React**, **TypeScript**, **Vite**, and **Tailwind CSS**.

## Local Development

```bash
npm install
npm run dev
```

## Customization

- **Branding & Catalog**: Edit `src/config/site.ts` to rename the site or add new simulation modules.
- **Sorting Engine**: Algorithms and step recorders live in `src/simulations/sorting/algorithms.ts`.

## Publish for Free on GitHub Pages

1. Initialize git and push to a GitHub repository on the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial AlgoLab site"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<your-repo>.git
   git push -u origin main
   ```
2. In your GitHub repository, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The included `.github/workflows/deploy.yml` workflow will automatically build and publish your site to `https://<your-username>.github.io/<your-repo>/` on every push to `main`.

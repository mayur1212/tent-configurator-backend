# Tent Configurator API

```sh
npm ci
cp -n .env.example .env
npm run dev
```

Runs locally at http://127.0.0.1:5000/api. The frontend's Vite server proxies `/api` here by default. Set `VITE_API_URL` in the frontend to use a different API host. The first local save creates `data/configurations.json`, or the file specified by `CONFIG_STORAGE_PATH`. Pricing and Shopify responses use mock data. See the frontend README for endpoint details.

## Netlify

Connect this backend repository to the Netlify backend site. The build registers the Express handler and serves the API at `/api/*`. Both `/` and `/api/health` return readiness JSON. Set the backend site's `FRONTEND_ORIGIN` to the frontend Netlify origin, with no trailing slash. Set the frontend site's `VITE_API_URL` to the backend HTTPS origin followed by `/api` and rebuild the frontend.

Netlify uses a site-scoped Blobs store for configuration records. Conditional writes keep each draft revision consistent across Function instances. The local development server continues to use the JSON file.

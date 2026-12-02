# Tent Configurator API

```sh
npm ci
cp -n .env.example .env
npm run dev
```

Runs locally at http://localhost:5000/api. The frontend connects using `VITE_API_URL`. The API creates the configuration store upon the first save. Pricing and Shopify responses use mock data. See the frontend README for the endpoint and integration details.

## Netlify

Connect this backend repository to the Netlify backend site. The build registers the Express handler and serves the API at `/api/*`. Both `/` and `/api/health` return readiness JSON. Set the backend site's `FRONTEND_ORIGIN` to the frontend Netlify origin, with no trailing slash. Set the frontend site's `VITE_API_URL` to the backend HTTPS origin followed by `/api` and rebuild the frontend.

Netlify uses a site-scoped Blobs store for configuration records. Conditional writes keep each draft revision consistent across Function instances. The local development server continues to use the JSON file.

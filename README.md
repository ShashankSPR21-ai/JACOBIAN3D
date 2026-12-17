# Jacobian – Interactive 3D Model

Unit cube → parallelepiped for the transformation

    u = x + y + z
    v = x − y + z
    w = x + y − z        J = 4  (volume × 4)

Static site (plain HTML/CSS/JS + Three.js r147, bundled in `vendor/`). No build step.

## Run locally
    npx serve .        # or:  python3 -m http.server 8000

## Deploy
1. Push this folder to a GitHub repo.
2. On vercel.com → Add New → Project → import the repo.
3. Framework Preset: **Other**. Leave Build Command and Output Directory empty. Deploy.

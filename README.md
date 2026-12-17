# Happy Birthday, Stuti

A single-page interactive birthday tribute featuring the **Pre-Home Cover** (`Open It →` smooth scroll reveal) and **Main Landing Page** with a 3-card Polaroid photo carousel, full-resolution lightbox, watercolor landmarks, seasonal quote section, and a built-in **High-Resolution Image & Tribute CMS**.

## Live Links
- **Public Birthday Tribute:** https://stuti-birthday-tribute.vercel.app
- **Image & Tribute CMS:** https://stuti-birthday-tribute.vercel.app/cms
- **GitHub Repository:** https://github.com/tanishkarawlani-ai/stuti-birthday-tribute

## Run Locally
```bash
npm install
npm run build
npm start
```
- **Local Tribute Page:** http://localhost:3055
- **Local CMS:** http://localhost:3055/cms

## High-Resolution CMS
- Locally: Uploaded images are saved uncompressed in `uploads/` and metadata in `data/cms.json`.
- On Vercel: Uploaded images are sent directly from the browser via `@vercel/blob/client` to **Vercel Blob** (`stuti-birthday-blobs`) at full native resolution (up to 50 MB per image).

# Website Metadata Implementation Plan

## 1. Objective
Replace the current default (Bolt) URL preview images with a custom, premium snapshot of the Salon Barber Premium website. Implement a robust, comprehensive metadata strategy to improve Search Engine Optimization (SEO) and ensure perfect rendering across all social media platforms (Facebook, Twitter/X, LinkedIn, WhatsApp, etc.).

## 2. Current State
* The website currently uses default Bolt preview images when links are shared.
* Standard metadata may be missing, generic, or incomplete.

## 3. Target State
* **Visuals**: A high-quality, branded website snapshot (1200x630 pixels) used for link previews.
* **SEO & Discovery**: Accurate and descriptive page titles, meta descriptions, and keywords optimized for a premium barber/salon.
* **Social Sharing**: Full support for Open Graph (OG) and Twitter Cards.

---

## 4. Execution Steps

### Phase 1: Asset Creation & Preparation
1. **Website Snapshot (OG Image)**:
   * Create or capture a high-resolution snapshot of the homepage (or use a premium branded graphic representing the salon).
   * Ensure dimensions are **1200x630 pixels** (optimal for Open Graph and Twitter large summary cards).
   * Save the image as `og-image.jpg` (or `.png`).
2. **Additional Assets**:
   * Ensure `favicon.ico`, `apple-touch-icon.png`, and other standard icons are present in the `public` directory.
3. **Asset Placement**:
   * Move the newly created `og-image.jpg` into the `public` directory of the Next.js project.

### Phase 2: Global Metadata Configuration (Next.js)
Update the root layout file (e.g., `app/layout.tsx` or `src/app/layout.tsx`) to export a comprehensive `metadata` object using the Next.js Metadata API.

**Properties to configure:**
* **Basic SEO**: `title` (with template), `description`, `keywords`, `applicationName`.
* **Open Graph (`openGraph`)**:
  * `type`: 'website'
  * `url`: The production URL (e.g., `https://salonbarberpremium.com`)
  * `title` & `description`
  * `siteName`: 'Salon Barber Premium'
  * `images`: Array pointing to `/og-image.jpg` with width and height specified.
  * `locale`: Target language/region.
* **Twitter (`twitter`)**:
  * `card`: 'summary_large_image'
  * `title` & `description`
  * `images`: Array pointing to `/og-image.jpg`
* **Robots & Canonical**: Ensure search engine bots are allowed (`index: true`, `follow: true`) and define the `alternates.canonical` URL.

### Phase 3: Dynamic/Page-Specific Metadata (Optional but Recommended)
* For specific pages (like `/book`, `/services`, `/about`), export specialized `metadata` objects in their respective `page.tsx` files to override the global defaults with more specific titles and descriptions.

### Phase 4: Testing & Validation
* Verify the presence of `<meta>` tags in the DOM locally.
* Once deployed to a staging or production environment, validate the URL using:
  * [Facebook Sharing Debugger](https://developers.facebook.com/tools/debug/)
  * [Twitter Card Validator](https://cards-dev.twitter.com/validator)
  * [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/)

---

## 5. Next Steps for Implementation
1. **Provide the Snapshot**: Do you have a specific snapshot/image you'd like to use for the previews, or would you like me to generate a placeholder image using the `generate_image` tool to get us started?
2. **Confirm Details**: Please provide the primary **Title**, **Description**, and **Production URL** you want to use for the metadata.
3. **Code Execution**: Once the details and images are ready, I will implement the changes in the codebase.

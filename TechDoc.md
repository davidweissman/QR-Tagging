# Technical Specification: Tag MVP (v1.0)

## 1. Project Overview
**Tag** is a hyper-local, web-based digital graffiti platform. Users "tag" physical locations by scanning unique QR codes placed on urban infrastructure (light poles, subway stations, etc.). Scanning a code allows a user to view a localized image feed and contribute exactly one image to that specific "wall."

### Core Constraints
* **Proof of Presence:** Location is verified via a "Secret Salt" embedded in the physical QR code, not GPS.
* **Write Access:** Restricted to users who have scanned a valid QR code within a 15-minute "Write Window."
* **Read Access:** Public by default via the Wall ID, but can be restricted to recent scanners for "private" walls.
* **No App Required:** Operates as a Progressive Web App (PWA) to minimize friction.

---

## 2. System Architecture



### Tech Stack
* **Frontend:** Next.js 14+ (App Router), Tailwind CSS.
* **Backend/BaaS:** Supabase (PostgreSQL, Edge Functions, Storage).
* **Image Moderation:** Google Cloud Vision API (integrated via Supabase Edge Function).
* **Deployment:** Vercel.

---

## 3. Data Schema (PostgreSQL)

### `walls` table
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID (PK) | Unique identifier for the wall. |
| `slug` | String | URL-friendly name (e.g., "bedford-l-platform"). |
| `secret_salt` | String | A unique hash used to validate physical scans. |
| `location_desc` | Text | Description of physical placement (e.g., "NW Pillar"). |
| `is_active` | Boolean | Kill-switch for specific locations. |

### `tags` (Images) table
| Column | Type | Description |
| :--- | :--- | :--- |
| `id` | UUID (PK) | Unique image ID. |
| `wall_id` | UUID (FK) | Reference to the wall. |
| `image_url` | String | Storage bucket URL. |
| `moderation_status` | Enum | `pending`, `approved`, `flagged`, `rejected`. |
| `created_at` | Timestamp | Upload time. |

---

## 4. Logic & API Routes

### A. The QR Structure
Physical stickers contain a URL: 
`https://tag.nyc/scan/[wall_id]?key=[secret_hash]`

### B. The Handshake (`/api/verify-tag`)
1.  **Validation:** Server checks `secret_hash` against the `secret_salt` in the DB for that `wall_id`.
2.  **Token Issuance:** If valid, the server sets a `HttpOnly` cookie containing a JWT (`tag_session`) with a 15-minute expiry.
3.  **Redirect:** User is sent to the wall view: `/wall/[slug]`.

### C. The Upload Flow (Write Access)
1.  **Client-Side:** The "Upload" UI only renders if the `tag_session` cookie is present and valid.
2.  **Server-Side:** The `POST /api/upload` endpoint validates the JWT before accepting any file stream.
3.  **Moderation:** Images are passed to Google Cloud Vision. If the `Adult` or `Violence` score is `LIKELY` or higher, the image is suppressed immediately.

---

## 5. MVP Feature Set

### Phase 1: The "Digital Wall"
* A masonry-style grid displaying the latest images for a specific `wall_id`.
* A "Report" button for community moderation.

### Phase 2: The "Passport" (User History)
* Uses `localStorage` to keep track of every `wall_id` a user has successfully scanned.
* Provides a "My Marks" view so users can revisit their favorite feeds remotely.

### Phase 3: The Sticker Generator
* Internal tool to generate a unique `secret_salt` and the corresponding QR code SVG for printing.

---

## 6. Implementation Notes for Claude Code
* **Ephemeral Auth:** Avoid traditional login. Use JWTs in cookies to handle the "15-minute" write window.
* **Mobile First:** Prioritize camera API integration and touch-friendly grid layouts.
* **Security:** Ensure the `secret_salt` is never leaked to the client bundle. Only the `wall_id` and `slug` should be public.
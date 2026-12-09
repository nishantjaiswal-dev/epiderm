# Epiderma — AI Skin Cancer Detection Platform

<div align="center">
  <img src="docs/screenshots/logo-placeholder.png" alt="Epiderma Logo" width="120" />

  <h3>AI-Powered Skin Lesion Analysis — Educational Use Only</h3>

  <p>
    <strong>⚕ This platform is NOT a medical diagnostic tool.</strong><br/>
    It is an educational AI assistant. Always consult a qualified dermatologist for skin concerns.
  </p>

  <p>
    <img src="https://img.shields.io/badge/FastAPI-0.115-009688?style=flat-square&logo=fastapi" />
    <img src="https://img.shields.io/badge/React-18-61DAFB?style=flat-square&logo=react" />
    <img src="https://img.shields.io/badge/PyTorch-2.5-EE4C2C?style=flat-square&logo=pytorch" />
    <img src="https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python" />
    <img src="https://img.shields.io/badge/TypeScript-5.6-3178C6?style=flat-square&logo=typescript" />
    <img src="https://img.shields.io/badge/Docker-ready-2496ED?style=flat-square&logo=docker" />
  </p>
</div>

---

## Table of Contents

- [Overview](#overview)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [ML Model & Statistics](#ml-model--statistics)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
  - [1. Clone & configure](#1-clone--configure)
  - [2. Add model.pth](#2-add-modelpth)
  - [3. Run backend](#3-run-backend)
  - [4. Run frontend](#4-run-frontend)
- [Docker Deployment](#docker-deployment)
- [API Reference](#api-reference)
- [Supported Skin Conditions](#supported-skin-conditions)
- [Grad-CAM Visualization](#grad-cam-visualization)
- [Multilingual Support](#multilingual-support)
- [Configuration](#configuration)
- [Testing](#testing)
- [Troubleshooting](#troubleshooting)
- [Future Roadmap](#future-roadmap)
- [Medical Disclaimer](#medical-disclaimer)

---

## Overview

**Epiderma** is a production-ready, full-stack AI skin health education platform.  
Users upload skin lesion images to receive:

- AI classification across 8 skin conditions
- Confidence scores and probability distribution charts
- Grad-CAM heatmap overlays (explainable AI)
- Educational guidance per condition
- PDF reports with QR codes
- Secure patient scan history

**The only manual step:** place your trained `model.pth` file in `backend/models/`.

---

## Features

| Feature | Status |
|---------|--------|
| Image upload (JPEG/PNG/WEBP) with drag-and-drop | ✅ |
| AI inference pipeline (`tf_efficientnetv2_b3` via `timm`) | ✅ |
| Grad-CAM explainability heatmaps & 3-panel figures | ✅ |
| Confidence score + probability distribution chart | ✅ |
| Risk level classification (Low / Medium / High) | ✅ |
| Educational disease information | ✅ |
| Patient scan history with search & filter (Supabase) | ✅ |
| PDF report generation with QR code | ✅ |
| Supabase JWT authentication + refresh tokens | ✅ |
| Dark mode / Light mode toggle | ✅ |
| Multilingual UI (7 languages) | ✅ |
| Responsive mobile-first design | ✅ |
| Rate limiting + security headers | ✅ |
| Docker + Nginx deployment | ✅ |
| GitHub Actions CI/CD | ✅ |
| Dermatologist locator | 🔜 |
| FHIR / Hospital API integration | 🔜 |
| Telemedicine module | 🔜 |

---

## Tech Stack

### Frontend
- **React 18** + **TypeScript 5.6** + **Vite 6**
- **TailwindCSS 3.4** — utility-first styling & dark/light theme
- **Framer Motion** — UI transitions and animations
- **React Router v6** — client-side routing with code-split lazy pages
- **React Hook Form** — form validation
- **Zustand** — persisted auth state management
- **@tanstack/react-query v5** — server state caching and mutations
- **Recharts** — class probability distribution charts
- **react-dropzone** — drag-and-drop image upload
- **i18next** — multilingual support (7 languages)
- **Axios** — HTTP client with automatic Supabase JWT injection & refresh
- **@supabase/supabase-js** — authentication and user session management
- **Lucide React** — icon system

### Backend & ML
- **FastAPI 0.115** + **Uvicorn** — async Python REST API
- **Supabase (PostgreSQL + Auth)** — user authentication, `profiles`, and `scan_records` persistence
- **PyTorch** + **Torchvision** + **timm** — `tf_efficientnetv2_b3` inference
- **OpenCV (headless)** + **Pillow** — image preprocessing and Grad-CAM overlay generation
- **ReportLab** + **qrcode** — PDF clinical summary generation with QR codes
- **python-jose** — JWT verification
- **Pydantic v2** + **pydantic-settings** — schema validation and configuration

### Infrastructure & Deployment
- **Vercel** — frontend static hosting with SPA rewrites (`frontend/vercel.json`)
- **Render / Docker** — containerized or native Python backend hosting (`docker/Dockerfile.backend`, `docker-compose.yml`, `docker/nginx.conf`)
- **GitHub Actions** — CI/CD pipeline (`.github/workflows/ci.yml`)

---

## ML Model & Statistics

Epiderma runs inference with a fine-tuned **EfficientNetV2-B3** (`tf_efficientnetv2_b3`) multi-class skin lesion classifier trained on 8 dermoscopic categories.

### Model Specifications

| Metric / Property | Value |
|-------------------|-------|
| **Architecture** | `tf_efficientnetv2_b3` (`timm`) |
| **Total Parameters** | `12,833,702` (~12.83M) |
| **Checkpoint File** | `backend/models/model.pth` (`49.58 MB`) |
| **Input Resolution** | `384 × 384` RGB |
| **Normalization** | ImageNet (`mean=[0.485, 0.456, 0.406]`, `std=[0.229, 0.224, 0.225]`) |
| **Output Classes** | 8 classes (softmax probabilities) |
| **Grad-CAM Target Layer** | `blocks.5` |
| **Confidence Threshold** | `0.5` |
| **Inference Device** | Auto-selects CUDA GPU if available, otherwise CPU |

### Class Index Mapping

| Index | Code | Condition | Risk Level |
|-------|------|-----------|------------|
| `0` | `AK` | Actinic Keratosis | 🔴 High |
| `1` | `BCC` | Basal Cell Carcinoma | 🔴 High |
| `2` | `BKL` | Benign Keratosis | 🟡 Medium |
| `3` | `DF` | Dermatofibroma | 🟡 Medium |
| `4` | `MEL` | Melanoma | 🔴 High |
| `5` | `NV` | Nevus | 🟢 Low |
| `6` | `SCC` | Squamous Cell Carcinoma | 🔴 High |
| `7` | `VASC` | Vascular Lesion | 🟢 Low |

---

## Project Structure

```
epiderma/
├── frontend/                   # React + TypeScript app
│   ├── src/
│   │   ├── pages/              # Route-level pages
│   │   ├── components/         # Reusable UI components
│   │   │   ├── layout/         # AppLayout, PublicLayout
│   │   │   └── ui/             # RiskBadge, LoadingSkeleton, etc.
│   │   ├── services/           # Axios API clients
│   │   ├── store/              # Zustand stores (auth)
│   │   ├── types/              # TypeScript types
│   │   └── i18n/               # Translation files (7 languages)
│   ├── package.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/                    # FastAPI Python app
│   ├── main.py                 # Application entry point
│   ├── config/
│   │   └── settings.py         # All configuration (pydantic-settings)
│   ├── api/
│   │   └── routers/            # auth, predictions, history, reports, profile
│   ├── core/
│   │   ├── model_loader.py     # PyTorch model loading + inference
│   │   ├── security.py         # JWT, bcrypt, token utilities
│   │   └── dependencies.py     # FastAPI auth dependencies
│   ├── database/
│   │   ├── models.py           # SQLAlchemy ORM models
│   │   └── session.py          # Async DB session management
│   ├── gradcam/
│   │   └── gradcam_service.py  # Grad-CAM implementation
│   ├── reports/
│   │   └── report_generator.py # PDF report with ReportLab + QR
│   ├── schemas/
│   │   └── schemas.py          # Pydantic request/response schemas
│   ├── middleware/             # Rate limiting, security headers, logging
│   ├── utils/
│   │   ├── disease_info.py     # Educational knowledge base
│   │   └── image_utils.py      # Image validation utilities
│   ├── models/                 # ← Place model.pth here
│   ├── uploads/                # Uploaded images (auto-created)
│   ├── gradcam/                # Grad-CAM output images (auto-created)
│   ├── reports/                # Generated PDF reports (auto-created)
│   └── requirements.txt
│
├── tests/
│   └── backend/
│       └── test_api.py         # pytest async test suite
│
├── docker/
│   ├── Dockerfile.backend
│   ├── Dockerfile.frontend
│   └── nginx.conf
│
├── .github/
│   └── workflows/
│       └── ci.yml              # GitHub Actions CI/CD
│
├── docker-compose.yml
├── .env.example
└── README.md
```

---

## Prerequisites

| Tool | Minimum Version |
|------|----------------|
| Python | 3.11+ |
| Node.js | 20+ |
| npm | 9+ |
| Docker + Docker Compose | 24+ (optional) |

**For GPU inference (optional):** CUDA-compatible GPU + CUDA 12+

---

## Installation

### 1. Clone & configure

```bash
git clone https://github.com/your-org/epiderma.git
cd epiderma

# Copy and fill in environment variables
cp .env.example .env
# Edit .env and set SECRET_KEY to a 32+ char random string
```

Generate a secure secret key:
```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

### 2. Add model.pth

Place your trained PyTorch model at:
```
backend/models/model.pth
```

**Requirements for the model:**
- Architecture: `tf_efficientnetv2_b3` via `timm` (`core/model_loader.py`)
- Output classes: must match the `DISEASE_CLASSES` list in `.env` or `config/settings.py` (default: 8 classes)
- Input: 384×384 RGB images, normalized with ImageNet stats
- File format: `state_dict` or `{'state_dict': ...}` or `{'model_state_dict': ...}`

> If no model is found, the app starts in **degraded mode** — all pages work except predictions, which return a clear error message.

### 3. Run backend

```bash
cd backend

# Create a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Start the development server
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

API will be available at:
- **API:** `http://localhost:8000`
- **Swagger UI:** `http://localhost:8000/api/docs` (debug mode only)
- **Health check:** `http://localhost:8000/api/v1/health`

### 4. Run frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

Frontend will be available at: `http://localhost:5173`

---

## Docker Deployment

### Quick start (recommended)

```bash
# From the project root
cp .env.example .env
# Edit .env — especially SECRET_KEY

# Build and start all services
docker compose up --build -d

# View logs
docker compose logs -f

# Stop
docker compose down
```

The app will be available at `http://localhost`.

### Production checklist

1. Set `APP_ENV=production` and `DEBUG=false` in `.env`
2. Set a strong, unique `SECRET_KEY`
3. Switch `DATABASE_URL` to PostgreSQL
4. Set `CORS_ORIGINS` to your production domain
5. Configure SMTP for email features
6. Set up HTTPS (use a reverse proxy like Traefik or Caddy in front of Nginx)
7. Mount `backend/models/model.pth` via Docker volume

---

## API Reference

All endpoints are prefixed with `/api/v1/`.

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/auth/signup` | Register new account |
| POST | `/auth/login` | Login, get JWT tokens |
| POST | `/auth/refresh` | Rotate refresh token |
| POST | `/auth/logout` | Revoke refresh token |
| POST | `/auth/forgot-password` | Request password reset |
| POST | `/auth/reset-password` | Set new password |
| POST | `/auth/verify-email` | Verify email address |
| GET | `/auth/me` | Get current user |
| POST | `/auth/change-password` | Change password |

### Predictions
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/predictions/analyze` | Upload image + run AI analysis |
| GET | `/predictions/{scan_id}` | Get scan result |

### History
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/history` | Paginated scan history |
| GET | `/history/stats` | Risk statistics |
| GET | `/history/{scan_id}` | Single scan record |
| PATCH | `/history/{scan_id}/notes` | Update notes |
| DELETE | `/history/{scan_id}` | Delete scan |
| DELETE | `/history` | Delete all history |

### Reports
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/reports/{scan_id}/generate` | Generate PDF report |
| GET | `/reports/{scan_id}` | Get report URL |

### Profile & Settings
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/profile` | Get profile |
| PATCH | `/profile` | Update profile |
| DELETE | `/profile` | Deactivate account |
| GET | `/settings` | Get settings |
| PATCH | `/settings` | Update settings |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/health` | Health check + model status |
| GET | `/model-info` | Model metadata |
| GET | `/version` | API version |

---

## Supported Skin Conditions

Configurable in `.env` via `DISEASE_CLASSES`. Default:

| Class | Risk Level | Description |
|-------|-----------|-------------|
| Melanoma | 🔴 High | Most dangerous skin cancer |
| Nevus | 🟢 Low | Common benign mole |
| Basal Cell Carcinoma | 🔴 High | Most common skin cancer |
| Actinic Keratosis | 🔴 High | Precancerous lesion |
| Benign Keratosis | 🟡 Medium | Non-cancerous skin growth |
| Dermatofibroma | 🟡 Medium | Benign fibrous nodule |
| Vascular Lesion | 🟢 Low | Blood vessel abnormality |
| Squamous Cell Carcinoma | 🔴 High | Second most common skin cancer |

> **To change classes:** Edit `DISEASE_CLASSES` in `.env`. The class order must exactly match your model's output layer indices.

---

## Grad-CAM Visualization

Epiderma uses **Gradient-weighted Class Activation Mapping (Grad-CAM)** to explain AI predictions.

Four views are generated for the results page:
- **3-Panel Figure** — annotated side-by-side comparison (Original + Heatmap + Overlay)
- **Original** — the uploaded image (resized to `384×384` for model input)
- **AI Overlay** — original image blended with the activation map
- **Heatmap** — pure jet-colormap activation map

The default target layer is `blocks.5` (final convolutional stage of `tf_efficientnetv2_b3`). To use a different layer, set `GRADCAM_LAYER` in `.env`. For custom architectures, override `_find_layer()` in `gradcam/gradcam_service.py`.

---

## Multilingual Support

Epiderma supports 7 languages without code changes:

| Language | Code | Status |
|----------|------|--------|
| English | `en` | ✅ Complete |
| Hindi | `hi` | ✅ Partial |
| Spanish | `es` | ✅ Partial |
| French | `fr` | ✅ Partial |
| German | `de` | ✅ Partial |
| Chinese | `zh` | ✅ Partial |
| Japanese | `ja` | ✅ Partial |

To add a language: add a translation object to `frontend/src/i18n/i18n.ts`.

---

## Configuration

All configuration is via environment variables (see `.env.example`).

Key variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `SUPABASE_URL` | — | **Required.** Supabase project URL |
| `SUPABASE_ANON_KEY` | — | **Required.** Supabase anonymous public key |
| `SUPABASE_SERVICE_ROLE_KEY` | — | **Required.** Supabase service role key (backend only) |
| `SUPABASE_JWT_SECRET` | — | **Required.** Supabase JWT signing secret |
| `MODEL_PATH` | `models/model.pth` | Path to PyTorch checkpoint |
| `DISEASE_CLASSES` | 8 classes | JSON array, order = model output order |
| `GRADCAM_LAYER` | `blocks.5` | Target layer for Grad-CAM |
| `MODEL_INPUT_SIZE` | `384` | Resize dimension for model input |
| `CORS_ORIGINS` | `["http://localhost:5173"]` | Allowed frontend origins |
| `MAX_UPLOAD_SIZE_MB` | `10` | Upload size limit |

### Switching to PostgreSQL

1. Set up a PostgreSQL database
2. Update `DATABASE_URL`:
   ```
   DATABASE_URL=postgresql+asyncpg://user:password@host:5432/epiderma
   ```
3. Run `alembic upgrade head` (or let `init_db()` create tables on startup in dev mode)

---

## Testing

### Backend

```bash
cd backend
source venv/bin/activate

# Run all tests
pytest ../tests/backend/ -v

# Run with coverage
pytest ../tests/backend/ --cov=. --cov-report=html
```

### Frontend

```bash
cd frontend

# Run unit tests
npm test

# Run with UI
npm run test:ui

# Type checking
npm run type-check
```

---

## Troubleshooting

### "AI model is not available" error
- Ensure `backend/models/model.pth` exists
- Check the console log for model loading errors
- Verify the model architecture matches `_build_architecture()` in `core/model_loader.py`
- If your model has different class count, update `DISEASE_CLASSES` in `.env`

### CORS errors in browser
- Add your frontend URL to `CORS_ORIGINS` in `.env`
- Restart the backend after changing `.env`

### Database errors on startup
- Delete `epiderma.db` and restart (dev only) — the schema will be recreated
- For PostgreSQL, run `alembic upgrade head`

### Grad-CAM produces blank images
- The target layer name (`GRADCAM_LAYER`) may not exist in your model
- Check model layer names: `print(dict(model.named_modules()).keys())`
- Update `GRADCAM_LAYER` in `.env` to match your architecture

### Port conflicts
- Backend uses port `8000` — change with `--port` or `PORT` env var
- Frontend uses port `5173` — change in `vite.config.ts`

### Large image uploads failing
- Increase `MAX_UPLOAD_SIZE_MB` in `.env`
- Update `client_max_body_size` in `docker/nginx.conf`

---

## Future Roadmap

- [ ] **Dermatologist Locator** — Google Maps integration to find nearby dermatologists
- [ ] **AI Chatbot** — Symptom discussion assistant (with strict disclaimer)
- [ ] **Cloud Model Updates** — Pull model updates without restarting
- [ ] **Multiple AI Models** — Switch between ResNet, EfficientNet, ViT backends
- [ ] **Wearable Integration** — Import images from smartwatch cameras
- [ ] **FHIR Support** — Interoperability with hospital electronic health records
- [ ] **Telemedicine Module** — Secure video consultation booking
- [ ] **Federated Learning** — Privacy-preserving model improvement
- [ ] **Push Notifications** — Mobile PWA with scan reminders
- [ ] **Admin Dashboard UI** — User management, analytics, model versioning
- [ ] **Alembic Migrations** — Production database migration system

---

## Medical Disclaimer

> **IMPORTANT:** Epiderma is an educational AI assistant. It is **NOT a medical device**, **NOT a diagnostic tool**, and **NOT a substitute for professional medical advice, diagnosis, or treatment.**
>
> The AI analysis provided by this platform is for awareness and educational purposes only. Skin cancer and other dermatological conditions require proper diagnosis by a licensed dermatologist using clinical examination, dermoscopy, and/or biopsy.
>
> **Never delay seeking medical advice or treatment based on the results from this application.**
>
> In case of any skin emergency, contact your local emergency services or dermatologist immediately.

---

<div align="center">
  <p>Built with ❤️ for skin health awareness</p>
  <p><strong>Epiderma</strong> — Educational AI Platform · Not a Medical Device</p>
</div>

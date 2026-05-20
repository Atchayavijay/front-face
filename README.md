# Face Auth – Angular Frontend

Phone + face registration and login UI. Talks to a .NET API (to be built) at `https://localhost:7001/api`.

## Prerequisites

- Node.js 20+ (you have v22)
- npm

## Run the app

```bash
cd d:\faceapi\frontface
npm start
```

Open [http://localhost:4200](http://localhost:4200).

Camera works on **localhost** or **HTTPS** only.

## Project structure

```text
src/app/
├── core/
│   ├── auth.service.ts       # POST register / login
│   ├── face-capture.service.ts
│   └── models/auth.models.ts
├── pages/
│   ├── home/                 # Landing
│   ├── register/             # Phone + face
│   └── login/                # Phone + face verify
└── shared/
    └── webcam-capture/       # Reusable camera component
```

## API contract (for .NET backend)

**POST** `/api/auth/register`

```json
{
  "phoneNumber": "+919876543210",
  "faceImageBase64": "<jpeg base64 without data: prefix>"
}
```

**POST** `/api/auth/login` – same body. Response:

```json
{ "token": "<jwt>" }
```

Update API URL in `src/environments/environment.development.ts`.

## Next steps

1. Build .NET Web API with CORS for `http://localhost:4200`
2. Face detection/compare on server (or add face-api.js in browser)
3. PostgreSQL + EF Core for users

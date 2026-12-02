# Rooteem — Database Schema & API Reference

**Auth:** JWT Bearer token (7-day expiry). All `/api/stus`, `/api/tasks`, `/api/completions`, and `/api/saia` routes require `Authorization: Bearer <token>`.

---

## Database Schema

### `User`
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `email` | String | Unique |
| `password` | String | bcrypt hashed |
| `name` | String? | Optional |
| `createdAt` | DateTime | |
| `updatedAt` | DateTime | |

### `Stu` — the Supported Team User
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `userId` | String | FK → User (cascade delete) |
| `name` | String | |
| `age` | Int | |
| `createdAt` | DateTime | |
| `updatedAt` | DateTime | |

### `Task`
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `stuId` | String | FK → Stu (cascade delete) |
| `name` | String | |
| `day` | String | `Mon` `Tue` `Wed` `Thu` `Fri` `Sat` `Sun` |
| `block` | String | `morning` `midday` `evening` `night` |
| `weekStart` | String | `YYYY-MM-DD` format |
| `duration` | Int? | Minutes, optional |
| `allTeem` | Boolean | `true` = Teem effort, `false` = Flying solo |
| `order` | Int | Sort order within block |
| `subtasks` | JSON | Array of subtask objects |
| `createdAt` | DateTime | |
| `updatedAt` | DateTime | |

### `TaskCompletion`
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `taskId` | String | FK → Task (cascade delete) |
| `stuId` | String | FK → Stu (cascade delete) |
| `date` | String | `YYYY-MM-DD` format |
| `completedAt` | DateTime | |
| | | Unique constraint: `(taskId, date)` |

### `BetaSignup`
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `name` | String | |
| `email` | String | Unique |
| `createdAt` | DateTime | |

### `Device` — a paired STU-facing device (e.g. the iPad app)
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK — first half of the device's bearer token |
| `stuId` | String | FK → Stu (cascade delete) |
| `tokenHash` | String | bcrypt hash of the token's secret half |
| `name` | String? | Optional label |
| `lastSeenAt` | DateTime? | Optional |
| `createdAt` | DateTime | |

### `PairingCode`
| Field | Type | Notes |
|---|---|---|
| `id` | String (cuid) | PK |
| `stuId` | String | FK → Stu (cascade delete) |
| `code` | String | 6 digits |
| `expiresAt` | DateTime | 10 minutes after creation |
| `usedAt` | DateTime? | Set once redeemed; single-use |
| `createdAt` | DateTime | |

---

## API Endpoints

### Auth — `/api/auth`
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| `POST` | `/api/auth/register` | No | `{ email, password, name? }` | `{ token, user }` |
| `POST` | `/api/auth/login` | No | `{ email, password }` | `{ token, user }` |
| `GET` | `/api/auth/me` | Yes | — | `{ user }` |

Rate limited: 20 requests per 15 min.

---

### STUs — `/api/stus`
| Method | Path | Auth | Body / Query | Returns |
|---|---|---|---|---|
| `GET` | `/api/stus` | Yes | — | `{ stus[] }` |
| `POST` | `/api/stus` | Yes | `{ name, age }` | `{ stu }` |
| `PUT` | `/api/stus/:stuId` | Yes | `{ name?, age? }` | `{ stu }` |
| `DELETE` | `/api/stus/:stuId` | Yes | — | `{ message }` |

---

### Tasks — nested under STU
| Method | Path | Auth | Body / Query | Returns |
|---|---|---|---|---|
| `GET` | `/api/stus/:stuId/tasks` | Yes | `?day=&block=&weekStart=` | `{ tasks[] }` |
| `POST` | `/api/stus/:stuId/tasks` | Yes | `{ day, block, weekStart, name, duration?, allTeem?, order?, subtasks? }` | `{ task }` |
| `PUT` | `/api/tasks/:taskId` | Yes | any subset of task fields | `{ task }` |
| `DELETE` | `/api/tasks/:taskId` | Yes | — | `{ message }` |

`day` must be one of: `Mon Tue Wed Thu Fri Sat Sun`
`block` must be one of: `morning midday evening night`
`weekStart` must be `YYYY-MM-DD`

---

### Completions
| Method | Path | Auth | Body / Query | Returns |
|---|---|---|---|---|
| `GET` | `/api/stus/:stuId/completions` | Yes | `?date=YYYY-MM-DD` | `{ completions[] }` |
| `POST` | `/api/stus/:stuId/completions` | Yes | `{ taskId, date }` | `{ completion }` |
| `DELETE` | `/api/completions/:completionId` | Yes | — | `{ message }` |

Creating a completion is idempotent — if the `(taskId, date)` pair already exists it upserts and updates `completedAt`.

---

### SAIA (AI Tip — Streaming)
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| `POST` | `/api/saia/tip` | Yes | `{ stuName, blocks[] }` | SSE stream |

Response is `text/event-stream`. Each chunk: `data: { "text": "..." }`. Final message: `data: [DONE]`.

`blocks` shape:
```json
[
  {
    "label": "Morning",
    "time": "8:00am",
    "tasks": [
      {
        "name": "Breakfast",
        "subtasks": [{ "n": "Eat cereal", "m": 10, "d": "Teem effort" }]
      }
    ]
  }
]
```

Rate limited: 10 requests per 60 sec.

---

### Beta Signup
| Method | Path | Auth | Body | Returns |
|---|---|---|---|---|
| `POST` | `/api/beta-signup` | No | `{ name, email }` | `{ success: true }` |

Rate limited: 5 requests per hour per IP. Sends a confirmation email via SMTP.

---

### Device Pairing & Auth

Lets a STU-facing device (e.g. the iPad companion app) poll for tasks and
report completions without ever holding SAM credentials. Pairing codes are
generated by an authenticated SAM; everything after that uses a separate
device-scoped bearer token.

**Token wire format:** `deviceId.secret` — only `bcrypt(secret)` is stored
server-side. Tokens do not expire; revoke by deleting the `Device` row.

| Method | Path | Auth | Body / Query | Returns |
|---|---|---|---|---|
| `POST` | `/api/stus/:stuId/pairing-codes` | SAM JWT | — | `{ code, expiresAt }` |
| `POST` | `/api/devices/pair` | No | `{ code }` | `{ deviceToken, stu }` |
| `GET` | `/api/device/me` | Device token | — | `{ stu }` |
| `GET` | `/api/device/tasks` | Device token | `?weekStart=YYYY-MM-DD` | `{ tasks[] }` |
| `GET` | `/api/device/completions` | Device token | `?date=YYYY-MM-DD` | `{ completions[] }` |
| `POST` | `/api/device/completions` | Device token | `{ taskId, date }` | `{ completion }` (upsert, idempotent) |
| `DELETE` | `/api/device/completions` | Device token | `{ taskId, date }` | `{ message }` |

Pairing codes are 6 digits, expire after 10 minutes, and are single-use.
Device-token-authed routes send the token as `Authorization: Bearer
<deviceId>.<secret>`.

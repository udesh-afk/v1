# RouteMatrix_v1.2.md

**Generated:** 2025-10-06T19:12:15+05:30

## API Routes (v1)

### Auth

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| POST | api/v1/auth/login |  | api |
| POST | api/v1/auth/logout |  | api, auth:sanctum |

### Onboarding

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| POST | api/v1/onboarding/wizards |  | api, auth:sanctum |
| GET|HEAD | api/v1/onboarding/wizards/{wizard} |  | api, auth:sanctum |
| POST | api/v1/onboarding/wizards/{wizard}/ready-check |  | api, auth:sanctum |

### Imports

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| POST | api/v1/imports/students/dry-run |  | api, auth:sanctum |
| POST | api/v1/imports/students/{job}/commit |  | api, auth:sanctum |
| POST | api/v1/imports/room-allotments/dry-run |  | api, auth:sanctum |
| POST | api/v1/imports/room-allotments/{job}/commit |  | api, auth:sanctum |

### Attendance

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/attendance/sessions |  | api, auth:sanctum |
| POST | api/v1/attendance/sessions |  | api, auth:sanctum |
| POST | api/v1/attendance/sessions/{session}/students/{student}/mark |  | api, auth:sanctum |
| GET|HEAD | api/v1/attendance/session/today |  | api, auth:sanctum |
| GET|HEAD | api/v1/attendance/sessions/{session}/rooms |  | api, auth:sanctum |
| GET|HEAD | api/v1/attendance/sessions/{session}/rooms/{room} |  | api, auth:sanctum |
| POST | api/v1/attendance/sessions/{session}/rooms/{room}/mark |  | api, auth:sanctum, idempotency |
| POST | api/v1/attendance/sessions/{session}/rooms/{room}/submit |  | api, auth:sanctum, idempotency |
| POST | api/v1/attendance/sessions/{session}/rooms/{room}/marks/batch |  | api, auth:sanctum |

### Laundry

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/laundry/requests |  | api, auth:sanctum |
| POST | api/v1/laundry/requests |  | api, auth:sanctum |
| POST | api/v1/laundry/requests/{laundryRequest}/status |  | api, auth:sanctum |
| GET|HEAD | api/v1/laundry/cycles |  | api, auth:sanctum |
| POST | api/v1/laundry/cycles |  | api, auth:sanctum |

### Sports

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/sports/events |  | api, auth:sanctum |
| POST | api/v1/sports/events |  | api, auth:sanctum |
| PATCH | api/v1/sports/events/{sportsEvent} |  | api, auth:sanctum |
| POST | api/v1/sports/events/{sportsEvent}/enroll |  | api, auth:sanctum |
| POST | api/v1/sports/events/{sportsEvent}/enrollments/{enrollment} |  | api, auth:sanctum |
| GET|HEAD | api/v1/sports/equipment |  | api, auth:sanctum |
| POST | api/v1/sports/equipment |  | api, auth:sanctum |
| POST | api/v1/sports/equipment/{sportsEquipmentLoan}/return |  | api, auth:sanctum |

### Notices

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/notices |  | api, auth:sanctum |
| POST | api/v1/notices |  | api, auth:sanctum |
| PATCH | api/v1/notices/{notice} |  | api, auth:sanctum |
| POST | api/v1/notices/{notice}/publish |  | api, auth:sanctum |
| DELETE | api/v1/notices/{notice} |  | api, auth:sanctum |

### Checklists

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/checklists/today |  | api, auth:sanctum |
| POST | api/v1/checklists/{instance}/items/{code} |  | api, auth:sanctum |
| POST | api/v1/checklists/{instance}/submit |  | api, auth:sanctum |
| POST | api/v1/checklists/{instance}/approve |  | api, auth:sanctum |
| POST | api/v1/checklists/{instance}/send-back |  | api, auth:sanctum |

### Gate-entries

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/gate-entries |  | api, auth:sanctum |
| POST | api/v1/gate-entries |  | api, auth:sanctum |
| POST | api/v1/gate-entries/sync |  | api, auth:sanctum |

### Gate

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/gate/outpasses/today |  | api, auth:sanctum |
| POST | api/v1/gate/out |  | api, auth:sanctum |
| POST | api/v1/gate/in |  | api, auth:sanctum |
| POST | api/v1/gate/devices/register |  | api, auth:sanctum |
| POST | api/v1/gate/devices/heartbeat |  | api, auth:sanctum |
| GET|HEAD | api/v1/gate/visitors/today |  | api, auth:sanctum |
| POST | api/v1/gate/visitors/{id}/allow |  | api, auth:sanctum |
| POST | api/v1/gate/visitors/{id}/deny |  | api, auth:sanctum |

### Visitors

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| POST | api/v1/visitors |  | api, auth:sanctum |
| GET|HEAD | api/v1/visitors/mine/today |  | api, auth:sanctum |
| DELETE | api/v1/visitors/{guestVisit} |  | api, auth:sanctum |

### Campuses

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/campuses |  | api, auth:sanctum |

### Hostels

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/hostels |  | api, auth:sanctum |

### Rooms

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/rooms | rooms.index | api, auth:sanctum |
| POST | api/v1/rooms | rooms.store | api, auth:sanctum |
| GET|HEAD | api/v1/rooms/{room} | rooms.show | api, auth:sanctum |
| PUT|PATCH | api/v1/rooms/{room} | rooms.update | api, auth:sanctum |
| DELETE | api/v1/rooms/{room} | rooms.destroy | api, auth:sanctum |

### Room-allocations

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/room-allocations | room-allocations.index | api, auth:sanctum |
| POST | api/v1/room-allocations | room-allocations.store | api, auth:sanctum |
| PUT|PATCH | api/v1/room-allocations/{room_allocation} | room-allocations.update | api, auth:sanctum |
| DELETE | api/v1/room-allocations/{room_allocation} | room-allocations.destroy | api, auth:sanctum |

### Outpasses

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| POST | api/v1/outpasses |  | api, auth:sanctum, idempotency |
| GET|HEAD | api/v1/outpasses | outpasses.index | api, auth:sanctum |
| GET|HEAD | api/v1/outpasses/{outpass} | outpasses.show | api, auth:sanctum |
| PUT|PATCH | api/v1/outpasses/{outpass} | outpasses.update | api, auth:sanctum |
| POST | api/v1/outpasses/{outpass}/cancel | outpasses.cancel | api, auth:sanctum |
| POST | api/v1/outpasses/export |  | api, auth:sanctum |
| GET|HEAD | api/v1/outpasses/export/{export} |  | api, auth:sanctum |

### Tickets

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| GET|HEAD | api/v1/tickets |  | api, auth:sanctum |
| POST | api/v1/tickets |  | api, auth:sanctum |
| GET|HEAD | api/v1/tickets/{ticket} |  | api, auth:sanctum |
| POST | api/v1/tickets/{ticket}/assign |  | api, auth:sanctum |
| POST | api/v1/tickets/{ticket}/status |  | api, auth:sanctum |
| GET|HEAD | api/v1/tickets/{ticket}/comments |  | api, auth:sanctum |
| POST | api/v1/tickets/{ticket}/comments |  | api, auth:sanctum |
| POST | api/v1/tickets/{ticket}/attachments/presign |  | api, auth:sanctum |

### Devices

| Method | Path | Name | Middleware |
|--------|------|------|------------|
| POST | api/v1/devices/push/register |  | api, auth:sanctum |
| DELETE | api/v1/devices/push/{token} |  | api, auth:sanctum |


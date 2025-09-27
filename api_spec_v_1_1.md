openapi: 3.0.3
info:
  title: MAP Hostel Management API (Consolidated)
  version: "1.1"
  description: |
    Multi-tenant API for MAP-HMS v1.0. Auth via Phone+OTP (MSG91) with JWT.
    All endpoints are /v1, JSON. Idempotency supported on selected routes.
servers:
  - url: https://api.map-hostels.app/v1
security:
  - BearerAuth: []
components:
  securitySchemes:
    BearerAuth:
      type: http
      scheme: bearer
      bearerFormat: JWT
  headers:
    Idempotency-Key:
      description: Unique key supplied by client for idempotent operations.
      schema: { type: string }
  parameters:
    TenantId:
      in: header
      name: X-Tenant-ID
      required: false
      schema: { type: string }
    HostelId:
      in: query
      name: hostel_id
      schema: { type: string }
    Page:
      in: query
      name: page
      schema: { type: integer, minimum: 1, default: 1 }
    PerPage:
      in: query
      name: per_page
      schema: { type: integer, minimum: 1, maximum: 100, default: 20 }
    Shift:
      in: query
      name: shift
      schema: { type: string, enum: [Morning, Evening, Night] }
    Date:
      in: query
      name: date
      schema: { type: string, format: date }
  schemas:
    Error:
      type: object
      required: [code, message]
      properties:
        code: { type: string }
        message: { type: string }
        details: { type: object, additionalProperties: true }
    # ——— Core Models (subset; rest align to Part-1/2 earlier) ———
    User:
      type: object
      properties:
        id: { type: string }
        phone: { type: string }
        name: { type: string }
        role: { type: string, enum: [SuperAdmin, CampusManager, Rector, Warden, HKSupervisor, RMSupervisor, Guard, LaundryManager, SportsManager, CollegeMgmt, Student] }
        tenant_id: { type: string }
        scopes:
          type: object
          properties:
            campus_ids: { type: array, items: { type: string } }
            hostel_ids: { type: array, items: { type: string } }
    Student:
      type: object
      properties:
        id: { type: string }
        map_student_id: { type: string }
        name: { type: string }
        roll_no: { type: string }
        hostel_id: { type: string, nullable: true }
        bed: { type: string, nullable: true }
    OutPass:
      type: object
      properties:
        id: { type: string }
        student_id: { type: string }
        hostel_id: { type: string }
        reason: { type: string, enum: [Normal, Leave, Sick] }
        overnight: { type: boolean }
        status: { type: string, enum: [Pending, Approved, Declined, Expired, Cancelled] }
        requested_at: { type: string, format: date-time }
        decided_at: { type: string, format: date-time, nullable: true }
        valid_until: { type: string, format: date-time }
    GateEvent:
      type: object
      properties:
        id: { type: string }
        student_id: { type: string }
        hostel_id: { type: string }
        direction: { type: string, enum: [OUT, IN] }
        method: { type: string, enum: [QR, LIST, OTP, MANUAL, EMERGENCY] }
        occurred_at: { type: string, format: date-time }
        offline_queued: { type: boolean }
    AttendanceMark:
      type: object
      properties:
        student_id: { type: string }
        mark: { type: string, enum: [Present, Absent, Leave, Unmarked] }
        comment: { type: string, nullable: true }
paths:
  /auth/otp/send:
    post:
      summary: Send OTP for login or step-up
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [phone, purpose]
              properties:
                phone: { type: string }
                purpose: { type: string, enum: [login, stepup] }
      responses:
        "202": { description: OTP sent }
        "429": { description: Rate limited, content: { application/json: { schema: { $ref: '#/components/schemas/Error' }}}}
  /auth/otp/verify:
    post:
      summary: Verify OTP and create session
      requestBody:
        required: true
        content:
          application/json:
            schema:
              type: object
              required: [phone, otp, device_id]
              properties:
                phone: { type: string }
                otp: { type: string }
                device_id: { type: string }
      responses:
        "200": { description: Logged in, content: { application/json: { schema: { $ref: '#/components/schemas/User' }}}}
        "400": { description: Invalid OTP, content: { application/json: { schema: { $ref: '#/components/schemas/Error' }}}}
  /me:
    get:
      summary: Get my profile & scopes
      responses:
        "200": { description: OK, content: { application/json: { schema: { $ref: '#/components/schemas/User' }}}}
  # …
  # NOTE: Full path set is identical to API_Spec_Part-1_v1.0 + Part-2_v1.0
  # consolidated here. For brevity in this view, only headers are shown.
  # The canvas file contains the complete consolidated spec.

# SwiftParcel Examination Screenshot Evidence Checklist

1. **Screenshot 1 — My Parcels Page**: Show ParcelCards, Tracking IDs, Status badges, and Status filter dropdown.
2. **Screenshot 2 — Successful Parcel Booking**: Postman showing `POST /api/v1/parcels`, HTTP 201 Created, returned parcel document, Tracking ID, and calculated charge (e.g., 2 kg express = ₹135).
3. **Screenshot 3 — Validation Error**: Postman showing HTTP 400 or HTTP 409 with meaningful validation or duplicate-key error message.
4. **Screenshot 4 — Lazy-Loading Build Output**: Terminal showing `npm run build`, main JS bundle (`185.96 kB`), and separate `AgentPanel` chunk (`3.35 kB`).
5. **Screenshot 5 — Chrome DevTools Network**: Production preview build (`npm run preview`) with Slow 3G throttling, showing `AgentPanel` chunk loading only when `/agent` is opened.
6. **Screenshot 6 — Cache MISS**: Postman showing `GET /api/v1/hubs` with header `X-Cache: MISS`.
7. **Screenshot 7 — Cache HIT**: Postman showing `GET /api/v1/hubs` with header `X-Cache: HIT`.
8. **Screenshot 8 — Asynchronous Notification**: Backend console showing `[NOTIFY] start`, `POST /api/v1/parcels` response logger (HTTP 201), and `[NOTIFY] done` after the request completes.
9. **Screenshot 9 — MongoDB Parcel Document**: MongoDB Compass showing `Parcel` collection with actual saved parcel document.

Final PDF Report Name: `24dcs071_SetA_Report.pdf`

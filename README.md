# Clinical – Website

The website of **Clinical**, a clinic appointment booking project (CS508 graduation project).
The API lives in the `Clinical-backend` folder: start it first.

**Stack:** React 19 + Vite, React Router, Axios, Tailwind CSS 4, shadcn/ui, i18next (Arabic / English), react-leaflet (clinic map), react-chartjs-2 (doctor reports). JavaScript only.

## Run it

```bash
npm install
# .env must contain the API address (note the /api at the end):
#   VITE_API_URL=http://localhost:5001/api
npm run dev        # http://localhost:5174
```

Demo accounts (made by the backend seed): `admin@clinical.com / Admin@123`, `doctor@clinical.com / Doctor@123`, `patient@clinical.com / Patient@123`.

## Folders

```
public/locales/en|ar/translation.json   all the words, in English and Arabic
src/
  main.jsx, App.jsx        start the app, set the page direction (rtl for Arabic)
  assets/logo.png
  context/AuthContext.jsx  the logged-in user (login, register, logout)
  services/api.js          axios instance (adds the token), errorMessage(), fileUrl()
  hooks/useFetch.js        load data with { data, loading, error, reload }
  lib/format.js            friendly dates, times and money
  i18n/i18n.js             i18next setup
  routes/router.jsx        every page and who can open it
  components/
    ui/                    shadcn components (button, input, dialog, ...)
    layout/                Navbar, NotificationBell, LanguageToggle, Footer, AppLayout
    shared/                PageHeader, EmptyState, ErrorState, StatusBadge, ConfirmDialog,
                           DoctorCard, BookingPanel, FullDayNotice, VisitTimeline, ...
  pages/                   Home, Login, Register, Search, DoctorProfile, MyAppointments, MyRecords, Profile
    doctor/                Dashboard, Clinic, Schedule, Diagnosis, Reports
    admin/                 Stats, Doctors, AddDoctor, Patients, Specialties
```

## Adding text

Never write words directly in a page. Add a key to **both** `public/locales/en/translation.json` and `public/locales/ar/translation.json`, then use it: `t("section.key")`.

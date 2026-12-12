# CampusMart email updates

Monthly listing digests are opt-in. Users can subscribe or unsubscribe from
their profile. Configure a real SMTP provider in `backend/.env` using
`backend/.env.example`; development defaults to Django's console email backend.

Run `python manage.py send_monthly_update` once per month from the backend
directory. Schedule that command with the host's task scheduler for automatic
delivery. The command sends the previous month's available, non-senior listings
and records each delivery so rerunning it does not send duplicate emails.

On Windows, create a monthly Task Scheduler task that runs
`<backend>\env\Scripts\python.exe` with `manage.py send_monthly_update` as the
argument and `<backend>` as the working directory.

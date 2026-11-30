Here's the link to access the application - https://gbv-support-finder.vercel.app/
Backup link (Render, may take up to a minute to wake up) - https://gbv-support-finder.onrender.com/
This is my demo video link - https://www.loom.com/share/b8628decf8364ca8a3b9e45110c7de23

======================================
GBV SUPPORT FINDER (Kenya)
======================================

This project is a GBV Support Finder system that uses a Flask-based REST API to serve support center data stored in a JSON file. The frontend interacts with the API using JavaScript fetch requests and also uses the browser Geolocation API to help users find nearby support services.

This application helps users locate gbv support services including:
- Medical Centers.
- Legal aid services.
- Shelters.
- Counselling centers.
The users can search by location or county to find nearby support services.

REST API was built by Flask and I also used Geolocation support. The users can service type by Medical, Legal Aid, Counselling, Shelter.

## API used
I used a custom-built REST API for this project.

## Files present
1. centers.json - It has all the data custom built by REST API.
2. server.py - This uses python and supports the backend part of the application.
3. index.html - This is part of the frontend that basically structures the contents of the webpage.
4. style.css - This styles the webpage appearance making it interactive.
5. script.js - This uses Javascript to make sure the whole front end is functional and also connects the frontend and backend parts of the application.
6. wsgi.py - Entry point used by Gunicorn to run the app in production.
7. requirements.txt - The Python packages the app needs.

## API endpoint
- `GET /api/centers` - returns all support centers.
- `GET /api/centers?location=<place>` - returns centers whose location or county matches `<place>` (e.g. `?location=nairobi`).

## Running locally
```bash
python3 -m venv venv
source venv/bin/activate        # On Windows: venv\Scripts\activate
pip install -r requirements.txt
python3 server.py
```
Then open http://localhost:5000 in your browser. Flask serves both the API and the frontend.

## Deployment
The app is deployed from the `main` branch on GitHub, and every push redeploys it automatically.
- **Vercel** - detects the Flask app in `server.py` with no extra configuration.
- **Render** - Web Service with build command `pip install -r requirements.txt` and start command `gunicorn --bind 0.0.0.0:$PORT wsgi:app`.

Both sites are served over HTTPS, which the "Use My Location" button needs.


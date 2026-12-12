# F1 Analytics — Race Intelligence

Rasya's interactive comparison of six 2024 sessions in Monza, Silverstone and Suzuka. Includes archived data and fitted trees. No API key required for playback.

Run the static app with `python -m http.server 8000 -d dist`. After editing the React app, use `npm ci` and `npm run build`. The optional Python API runs with `pip install -r requirements.txt` then `uvicorn api:app` and exposes interactive endpoint documentation at /docs. Track IDs 0, 1, 2 follow the order above. Compounds 0, 1, 2 denote soft, medium, hard. The hosted build evaluates the same trees and strategy formula in the browser.

To rebuild the dataset on Linux, run `python download.py` then `python prepare.py`. OpenF1 raw responses are cached under /tmp. Keep all six sessions together when retraining. See Architecture in the app for filters and validation limits. Race replay is a lap-crossing reconstruction. Laps annulled by stewards and final time penalties are not separately verified. Thresholds for tyre cliffs and late-stint penalties are exploratory assumptions.

Data from https://openf1.org/ (2024 session keys 9590/9586, 9558/9554 and 9496/9492). Team car artwork from https://media.formula1.com/content/dam/fom-website/teams/2024/ (red-bull-racing.png, ferrari.png, mercedes.png, mclaren.png). All team and Formula 1 marks belong to their respective owners. Independent educational project.

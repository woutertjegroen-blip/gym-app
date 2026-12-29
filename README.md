# Gym-app

Een workoutlogboek voor de iPhone dat ook offline werkt. Je volgt een schema, krijgt per set een voorstel en ziet je voortgang, metingen, cardio en een analyse.

De app is een webapp zonder server en zonder bouwstap. Alles wat je invoert blijft op je eigen toestel.

## Installeren

1. Zet de map `app` online, bijvoorbeeld met [Netlify](https://www.netlify.com/). Koppel je deze repository, dan staat de juiste map al ingesteld in `netlify.toml`.
2. Open het adres in Safari en kies Deel, Zet op beginscherm.
3. Open de app vanaf je beginscherm en lees daar je Hevy-export (CSV) in.

## Mappen

- `app/js/logic.js`: import, voorstellen, records en analyse, zonder scherm
- `app/js/app.js`: schermen en bediening
- `app/js/db.js`: opslag op het toestel
- `app/js/exercises.js` en `figures.js`: oefeningen en hun tekeningen
- `app/sw.js`: offline gebruik; verhoog `VERSION` bij elke wijziging
- `tests`: tests met verzonnen trainingsdata

## Testen

```
npm install
npx playwright install chromium
npm test
```

Zet geen eigen trainingsdata of back-ups in deze repository. CSV-bestanden en back-ups staan daarom in `.gitignore`.

Het lettertype Figtree valt onder de licentie in `app/fonts/LICENSE.txt`.

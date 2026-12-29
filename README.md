# Gym-app

Een workoutlogboek voor de iPhone dat ook offline werkt. Je volgt een schema, krijgt per set een voorstel en ziet je voortgang, metingen, cardio en een analyse.

De app is een webapp zonder server en zonder bouwstap. Alles wat je invoert blijft op je eigen toestel.

**Open de app: https://woutertjegroen-blip.github.io/gym-app/**

## Op je iPhone zetten

1. Open het adres hierboven in Safari.
2. Tik op Deel en kies Zet op beginscherm.
3. Open de app vanaf je beginscherm en lees daar je Hevy-export (CSV) in. Doe dat niet in Safari, want de app op je beginscherm heeft een eigen opslag.
4. Maak af en toe een back-up via Profiel. Verwijder je de app van je beginscherm, dan verdwijnt ook je logboek.

## Publiceren met GitHub Pages

De site wordt gepubliceerd vanuit de branch `main`. Dat stel je in onder Settings, Pages, Build and deployment:

- Source: Deploy from a branch
- Branch: `main`, map `/ (root)`

Elke push naar `main` zet de nieuwe versie online, meestal binnen een paar minuten. De `index.html` in de hoofdmap stuurt door naar de map `app`, waar de app zelf staat. Het bestand `.nojekyll` zorgt dat GitHub alle bestanden ongewijzigd publiceert.

Na een wijziging:

1. Verhoog `VERSION` in `app/sw.js`, anders blijft een iPhone de oude bestanden gebruiken.
2. Push naar `main`.
3. Open de app twee keer. De eerste keer haalt hij de nieuwe versie op, de tweede keer zie je hem.

Je gegevens blijven daarbij staan, zolang het adres hetzelfde blijft.

## Privacy

De repository en de site zijn openbaar. Je trainingen, metingen en foto staan alleen op je eigen toestel en worden nergens naartoe gestuurd. Zet daarom nooit eigen trainingsdata of back-ups in deze repository. CSV-bestanden en back-ups staan in `.gitignore`.

## Mappen

- `app/js/logic.js`: import, voorstellen, records en analyse, zonder scherm
- `app/js/app.js`: schermen en bediening
- `app/js/db.js`: opslag op het toestel
- `app/js/exercises.js` en `figures.js`: oefeningen en hun tekeningen
- `app/sw.js`: offline gebruik; verhoog `VERSION` bij elke wijziging
- `index.html`: stuurt vanaf het hoofdadres door naar de app
- `tests`: tests met verzonnen trainingsdata, op een adres dat is opgebouwd zoals dat van GitHub Pages

## Testen

```
npm install
npx playwright install chromium
npm test
```

Het lettertype Figtree valt onder de licentie in `app/fonts/LICENSE.txt`.

<h1>Cześć!</h1>
<p>To co przed sobą widzisz użytkowniku, to _system_ dla platformy **Foundry Virtual Tabletop**.</p>

## Jakości przedmiotów

Jakości definiuje się w `modules/core/config.js` w obiekcie `ARDOVERSUM.qualities`:

```js
"id-jakosci": {
  label: "Nazwa widoczna na karcie",
  effectId: "id-handlera-efektu",
  transfer: false
}
```

Wybór jakości na karcie przedmiotu tworzy powiązany z nią dokument ActiveEffect. `transfer` jest opcjonalne i domyślnie ma wartość `false`; `true` przekazuje efekt na postać posiadającą przedmiot. Identyfikator jakości i handlera są zapisane we flagach ActiveEffect. Samą logikę mechaniczną handlerów można dodać później.

## Kompendium przedmiotów

System udostępnia kompendium **Podstawowe przedmioty** z 12 przykładowymi przedmiotami podróżnymi i użytkowymi. Wszystkie wpisy są typu `equipment` i można je dodawać do postaci lub świata z przeglądarki kompendiów.

Źródłem przedmiotów jest edytowalny plik `packs/basic-items.json`. Pole `system.description` przechowuje HTML, więc opis można formatować znacznikami, na przykład `<p>Opis przedmiotu</p>`. Po zmianie JSON odśwież plik compendium Foundry poleceniem `node scripts/build-basic-items-pack.mjs`.

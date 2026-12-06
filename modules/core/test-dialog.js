import { executeTest } from "./test-roll.js";
const { DialogV2 } = foundry.applications.api;

// Nazwy Statystyk i Biegłości używane w interfejsie.
const STATISTICS = {
  body: {
    label: "Ciało",
    abilities: {
      athletics: "Atletyka",
      agility: "Zręczność",
      endurance: "Wytrwałość"
    }
  },
  combat_prowess: {
    label: "Walka",
    abilities: {
      fighting: "Fechtunek",
      accuracy: "Celność",
      tactics: "Taktyka"
    }
  },
  practice: {
    label: "Praktyka",
    abilities: {
      craft: "Rzemiosło",
      tinkery: "Zaradność",
      healing: "Leczenie"
    }
  },
  senses: {
    label: "Zmysły",
    abilities: {
      awareness: "Czujność",
      hiddenness: "Skrytość",
      track: "Śledzenie"
    }
  },
  mind: {
    label: "Umysł",
    abilities: {
      focus: "Skupienie",
      knowledge: "Wiedza",
      investigation: "Śledztwo"
    }
  },
  relations: {
    label: "Relacje",
    abilities: {
      influence: "Wpływ",
      insight: "Obycie",
      etiquette: "Etykieta"
    }
  }
};

export function openTestDialog(actor, initialStatistic, initialAbility) {
  const system = actor.system.statistics;

  // Pobiera kości z wybranych danych postaci.
  const getDice = (statisticKey, abilityKey) => {
    const statistic = system[statisticKey];
    const ability = statistic?.abilities?.[abilityKey];

    if (!statistic || !ability) return [];

    return [
      statistic.value,
      ...ability
    ].filter(die => typeof die === "string" && die.trim() !== "");
  };

  const statisticOptions = Object.entries(STATISTICS)
    .map(([key, stat]) =>
      `<option value="${key}" ${key === initialStatistic ? "selected" : ""}>
        ${stat.label}
      </option>`
    ).join("");

  const getAbilityOptions = (statisticKey, selectedAbility) => {
    return Object.entries(STATISTICS[statisticKey].abilities)
      .map(([key, label]) =>
        `<option value="${key}" ${key === selectedAbility ? "selected" : ""}>
          ${label}
        </option>`
      ).join("");
  };

  const initialDice = getDice(initialStatistic, initialAbility);

  const dialog = new DialogV2({
    window: {
      title: "Konfiguracja testu"
    },

    content: `
      <div class="ardoversum-test-dialog">
        <div class="form-group">
          <label for="test-statistic">Statystyka</label>
          <select name="statistic" id="test-statistic">
            ${statisticOptions}
          </select>
        </div>

        <div class="form-group">
          <label for="test-ability">Biegłość</label>
          <select name="ability" id="test-ability">
            ${getAbilityOptions(initialStatistic, initialAbility)}
          </select>
        </div>

        <section class="test-dice-preview">
          <h3>Kości testu</h3>
          <div class="test-dice-list">
            ${initialDice.map((die, index) => `
              <div class="test-die">
                <span>${index === 0 ? "Statystyka" : `Biegłość ${index}`}</span>
                <strong>1${die}</strong>
              </div>
            `).join("")}
          </div>
        </section>
      </div>
    `,

    buttons: [
      {
        action: "cancel",
        label: "Anuluj",
        default: false
      },
      {
        action: "confirm",
        label: "Dalej",
        default: true,
        callback: (event, button) => ({
          statistic: button.form.elements.statistic.value,
          ability: button.form.elements.ability.value
        })
      }
    ],

    submit: async result => {
      if (!result || !result.statistic || !result.ability) return;

      await executeTest(actor, result.statistic, result.ability);
    }
  });

  // Aktualizowanie Biegłości i podglądu kości po zmianie wyboru.
  dialog.addEventListener("render", () => {
    const root = dialog.element;
    const statisticSelect = root.querySelector("#test-statistic");
    const abilitySelect = root.querySelector("#test-ability");
    const diceList = root.querySelector(".test-dice-list");

    const updatePreview = () => {
      const statisticKey = statisticSelect.value;
      const abilityKey = abilitySelect.value;

      const dice = getDice(statisticKey, abilityKey);

      diceList.innerHTML = dice.map((die, index) => `
        <div class="test-die">
          <span>${index === 0 ? "Statystyka" : `Biegłość ${index}`}</span>
          <strong>1${die}</strong>
        </div>
      `).join("");
    };

    statisticSelect.addEventListener("change", () => {
      const statisticKey = statisticSelect.value;
      const abilities = STATISTICS[statisticKey].abilities;

      abilitySelect.innerHTML = getAbilityOptions(
        statisticKey,
        Object.keys(abilities)[0]
      );

      updatePreview();
    });

    abilitySelect.addEventListener("change", updatePreview);
  });

  dialog.render({ force: true });
}

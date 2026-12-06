
export async function executeTest(actor, statisticKey, abilityKey) {
  const statistic = actor.system.statistics[statisticKey];
  const ability = statistic?.abilities?.[abilityKey];

  if (!statistic || !ability) {
    ui.notifications.error("Nie udało się pobrać danych testu.");
    return;
  }

  // Pobranie wszystkich dostępnych kości.
  const dice = [
    statistic.value,
    ...ability
  ].filter(die => typeof die === "string" && die.trim() !== "");

  if (!dice.length || dice.some(die => !/^d\d+$/.test(die))) {
    ui.notifications.error("Nieprawidłowa konfiguracja kości.");
    return;
  }

  // Zbudowanie formuły, np. 1d8 + 1d6 + 1d4.
  const formula = dice.map(die => `1${die}`).join(" + ");

  // Wykonanie rzutu.
  const roll = new Roll(formula);
  await roll.evaluate();

  // Przygotowanie wiadomości.
  const statisticLabel = {
    body: "Ciało",
    combat_prowess: "Walka",
    practice: "Praktyka",
    senses: "Zmysły",
    mind: "Umysł",
    relations: "Relacje"
  }[statisticKey] ?? statisticKey;

  const abilityLabels = {
    athletics: "Atletyka",
    agility: "Zręczność",
    endurance: "Wytrwałość",
    fighting: "Fechtunek",
    accuracy: "Celność",
    tactics: "Taktyka",
    craft: "Rzemiosło",
    tinkery: "Zaradność",
    healing: "Leczenie",
    awareness: "Czujność",
    hiddenness: "Skrytość",
    track: "Śledzenie",
    focus: "Skupienie",
    knowledge: "Wiedza",
    investigation: "Śledztwo",
    influence: "Wpływ",
    insight: "Obycie",
    etiquette: "Etykieta"
  };

  const abilityLabel = abilityLabels[abilityKey] ?? abilityKey;

  const content = `
    <div class="ardoversum-test-result">
      <h3>Test: ${abilityLabel}</h3>
      <p>Statystyka: ${statisticLabel}</p>
      ${await roll.render()}
      <hr>
      <h3>Łączny wynik: ${roll.total}</h3>
    </div>
  `;

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor }),
    content
  });

  return roll;
}

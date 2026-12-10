export const ARDOVERSUM = {};

ARDOVERSUM.attributes = {
   Test: "Test!"
};

ARDOVERSUM.qualities = {
   "durable": {
      label: "Solidny",
      description: "Przedmiot został wykonany z solidnych materiałów i jest odporny na uszkodzenia.",
      effectId: "durable_effect",
      transfer: false
   },
   "decorative": {
      label: "Ozdobny",
      description: "Przyłożono wielką uwagę do aspektu wizualnego przedmiotu.",
      effectId: "decorative",
      transfer: false
   },
   "wrecked": {
      label: "Zepsuty",
      description: "O ile wcześniej przedmiot posiadał jakąś funkcjonalność, teraz to już przeszlość. Przedmiot jest traktowany jako złom.",
      effectId: "wrecked",
      transfer: false
   },
   "fragile": {
      label: "Lichy",
      description: "Przedmiot łatwo może ulec uszkodzeniu.",
      effectId: "fragile",
      transfer: false
   },
   "mastercrafted": {
      label: "Precyzyjny",
      description: "Przedmiot został wykonany z dokładną starannością, co ułatwia posługiwanie się nim.",
      effectId: "mastercrafted",
      transfer: false
   }
};
export default class ardoversumActor extends Actor {
   prepareData() {
      super.prepareData();
   }

   prepareDerivedData() {
      const actorData = this.system;
      this._prepareCharacterData(actorData);
   }

   _prepareCharacterData(actorData) {
      // Prepare character values based on the actor's data
      this._setCharacterValues(actorData);
   }

   async _setCharacterValues(data) {
      // coś tu będzie trzeba dodać, żeby ustawiało wartości postaci, np. zdrowie, energię itp.

   }

   setNote(note) {
      this.update({ "system.note": note });
   }

   addLogEntry(entry) {
      let log = this.system.log;
      log.push(entry);
      this.update({ "system.log": log });
   }
}
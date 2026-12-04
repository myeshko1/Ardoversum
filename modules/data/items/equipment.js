export class EquipmentModel extends foundry.abstract.TypeDataModel {
  static defineSchema() {
    const fields = foundry.data.fields;

    return {
      quantity: new fields.NumberField({
        required: true,
        initial: 1,
        min: 0
      }),

      weight: new fields.NumberField({
        required: true,
        initial: 0,
        min: 0
      }),

      price: new fields.NumberField({
        required: true,
        initial: 0,
        min: 0
      }),

      description: new fields.StringField({
        required: false,
        initial: ""
      }),

      ability: new fields.StringField({
        required: false,
        initial: ""
      }),
      
    };
  }
}
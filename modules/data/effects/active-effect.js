export class ArdoversumActiveEffectModel extends foundry.abstract.DataModel {
  static get schema() {
    if (Object.prototype.hasOwnProperty.call(this, "_schema")) {
      return this._schema;
    }

    const schema = super.schema;
    schema.name = "system";
    return schema;
  }

  static defineSchema() {
    const fields = foundry.data.fields;

    return {
      scriptData: new fields.ArrayField(
        new fields.SchemaField({
          script: new fields.StringField(),
          label: new fields.StringField(),
          trigger: new fields.StringField(),
          options: new fields.SchemaField({
            targeter: new fields.BooleanField({ initial: false }),
            defending: new fields.BooleanField({ initial: false }),
            runIfDisabled: new fields.BooleanField({ initial: false }),
            hideScript: new fields.StringField(),
            activateScript: new fields.StringField(),
            submissionScript: new fields.StringField(),
            deleteEffect: new fields.BooleanField({ initial: false }),
            showDuplicates: new fields.BooleanField({ initial: false })
          }),
          async: new fields.BooleanField({ initial: false })
        }),
        { initial: [] }
      )
    };
  }
}

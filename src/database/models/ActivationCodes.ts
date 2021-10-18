import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const ActivationCodes = sequelize.define(
    "ActivationCodes",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      activation_code: { type: DataType.STRING, unique: true, field: "activation_code" },
      type: { type: DataType.INTEGER, field: "type" },
      activated: { type: DataType.BOOLEAN, defaultValue: false, field: "activated" },
      blogger_id: { type: DataType.INTEGER, field: "blogger_id" },
      user_account: { type: DataType.STRING, field: "user_account" },
    },
    {
      tableName: "activation_codes",
      // timestamps: false,
    }
  )

  ActivationCodes.associate = function (models: any) {
    ActivationCodes.belongsTo(models.Bloggers, {
      foreignKey: "blogger_id",
      as: "blogger",
    })
  }

  return ActivationCodes
}

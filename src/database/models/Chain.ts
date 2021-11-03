import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Chain = sequelize.define(
    "Chain",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      chainTitle: { type: DataType.STRING, field: "chainTitle" },
    },
    {
      tableName: "chain",
      timestamps: false,
    }
  )
  return Chain
}

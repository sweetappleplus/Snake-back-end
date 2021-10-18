import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Bloggers = sequelize.define(
    "Bloggers",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      account: { type: DataType.STRING, unique: true, field: "account" },
    },
    {
      tableName: "bloggers",
      timestamps: false,
    }
  )

  return Bloggers
}

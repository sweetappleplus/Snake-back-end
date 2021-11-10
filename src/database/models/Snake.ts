import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Snake = sequelize.define(
    "Snake",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      // snake_id: { type: DataType.STRING, field: "snake_id" },
      address: { type: DataType.STRING, field: "address" },
      tvl: { type: DataType.INTEGER, defaultValue: 0, field: "tvl" },
    },
    {
      tableName: "snake",
      // timestamps: false,
    }
  )

  return Snake
}

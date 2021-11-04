import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const StartBlock = sequelize.define(
    "StartBlock",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      contract: { type: DataType.STRING, field: "contract" },
      blockNumber: {
        type: DataType.INTEGER,
        field: "blockNumber",
        defaultValue: 13100000,
      },
    },
    {
      tableName: "start_block",
      timestamps: false,
    }
  )
  return StartBlock
}

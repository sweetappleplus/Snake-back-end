import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const SnakeShop = sequelize.define(
    "SnakeShop",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      blockNumber: { type: DataType.INTEGER, field: "blockNumber" },
      transactionHash: {
        type: DataType.STRING,
        field: "transactionHash",
      },
      buyer: { type: DataType.STRING, field: "buyer" },
      eggId: { type: DataType.INTEGER, field: "eggId" },
      typeId: { type: DataType.INTEGER, field: "typeId" },
      token: { type: DataType.STRING, field: "token" },
      purchaseAmount: { type: DataType.INTEGER, field: "purchaseAmount" },
      purchaseTime: { type: DataType.DATE, field: "purchaseTime" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
    },
    {
      tableName: "snake_shop",
      timestamps: false,
    }
  )

  return SnakeShop
}

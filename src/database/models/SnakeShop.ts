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
      snakeType: { type: DataType.STRING, field: "snakeType" },
      buyer: { type: DataType.STRING, field: "buyer" },
      token: { type: DataType.STRING, field: "token" },
      tokenAmount: { type: DataType.STRING, field: "tokenAmount" },
      snakeAmount: { type: DataType.STRING, field: "snakeAmount" },
      purchaseTime: { type: DataType.DATE, field: "purchaseTime" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
    },
    {
      tableName: "snake_shop",
      timestamps: false,
    }
  )

  SnakeShop.associate = function (models: any) {
    SnakeShop.belongsTo(models.Chain, { foreignKey: "chainId", as: "chain" })
  }

  return SnakeShop
}

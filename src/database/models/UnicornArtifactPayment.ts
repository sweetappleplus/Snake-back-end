import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const UnicornArtifactPayment = sequelize.define(
    "UnicornArtifactPayment",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        autoIncrement: true,
        primaryKey: true,
      },
      user: { type: DataType.STRING, field: "user" },
      totalEarned : { type: DataType.FLOAT, field: "totalEarned" },
      paymentAmount: { type: DataType.FLOAT, field: "paymentAmount" },
      timestamp: { type: DataType.BIGINT, field: "timestamp" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
      transactionHash: { type: DataType.STRING, field: "transactionHash"},
      error: { type: DataType.STRING, field: "error" }
    },
    {
      tableName: "unicornArtifactPayment",
      timestamps: false,
    }
  )
  return UnicornArtifactPayment
}

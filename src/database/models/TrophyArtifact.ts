import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const TrophyArtifact = sequelize.define(
    "TrophyArtifact",
    {
      id: {
        type: DataType.STRING,
        unique: true,
        primaryKey: true,
        allowNull: false,
        field: "id",
      },
      snakeId: { type: DataType.INTEGER, field: "snakeId" },
      transactionHash: { type: DataType.STRING, field: "transactionHash"},
      user: { type: DataType.STRING, field: "user" },
      applyingTime: { type: DataType.BIGINT, field: "applyingTime" },
      applyingDate: { type: DataType.DATE, field: "applyingDate" },
      blockNumber: { type: DataType.INTEGER, field: "blockNumber" },
      isWinning: { type: DataType.BOOLEAN, field: "isWinning" },
      timestamp: { type: DataType.BIGINT, field: "timestamp" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
    },
    {
      tableName: "trophyArtifact",
      timestamps: false,
    }
  )
  return TrophyArtifact
}
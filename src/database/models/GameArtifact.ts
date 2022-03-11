import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const GameArtifact = sequelize.define(
    "GameArtifact",
    {
      id: {
        type: DataType.STRING,
        unique: true,
        primaryKey: true,
        allowNull: false,
        field: "id",
      },
      block_number: { type: DataType.INTEGER, field: "block_number" },
      transaction_hash: { type: DataType.STRING, field: "transaction_hash" },
      snake_id: { type: DataType.STRING, field: "snake_id" },
      artifact_id: { type: DataType.INTEGER, field: "artifact_id" },
      name: { type: DataType.STRING, field: "name" },
      amount: { type: DataType.FLOAT, defaultValue: 0, field: "amount" },
      applying_time: { type: DataType.DATE, field: "applying_time" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
      event: { type: DataType.STRING, field: "event" },
    },
    {
      tableName: "gameArtifact",
      // timestamps: false,
    }
  )
  return GameArtifact
}

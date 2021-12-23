import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const BombArtifact = sequelize.define(
    "BombArtifact",
    {
      id: {
        type: DataType.STRING,
        unique: true,
        primaryKey: true,
        // autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      snakeId: { type: DataType.INTEGER, field: 'snakeId' },
      transactionHash: { type: DataType.STRING, field: 'transactionHash' },
      applyingTime: { type: DataType.BIGINT, field: 'applyingTime' },
      blockNumber: { type: DataType.INTEGER, field: 'blockNumber' },
      isDestroyed: { type: DataType.BOOLEAN, field: 'isDestroyed' },
      stakeAmount: { type: DataType.STRING, field: 'stakeAmount' },
      timestamp: { type: DataType.BIGINT, field: 'timestamp' },
      user: { type: DataType.STRING, field: 'user' },
      chainId: { type: DataType.INTEGER, field: 'chainId' }
    },
    {
      tableName: "bombArtifact",
      timestamps: false,
    }
  )
  return BombArtifact
}

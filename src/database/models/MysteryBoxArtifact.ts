import DataType from 'sequelize'

import { Model } from '../types/model.model'

export default (sequelize: Model) => {
  const MysteryBoxArtifact = sequelize.define(
    'MysteryBoxArtifact',
    {
      id: {
        type: DataType.STRING,
        unique: true,
        primaryKey: true,
        allowNull: false,
        field: 'id'
      },
      transactionHash: { type: DataType.STRING, field: 'transactionHash' },
      snakeId: { type: DataType.INTEGER, field: 'snakeId' },
      user: { type: DataType.STRING, field: 'user' },
      applyingTime: { type: DataType.BIGINT, field: 'applyingTime' },
      blockNumber: { type: DataType.INTEGER, field: 'blockNumber' },
      prizeAmount: { type: DataType.INTEGER, field: 'prizeAmount' },
      timestamp: { type: DataType.BIGINT, field: 'timestamp' },
      chainId: { type: DataType.INTEGER, field: 'chainId' }
    },
    {
      tableName: 'mysteryBoxArtifact',
      timestamps: false
    }
  )
  return MysteryBoxArtifact
}

import DataType from 'sequelize'

import { Model } from '../types/model.model'

export default (sequelize: Model) => {
  const ArtifactEvent = sequelize.define(
    'ArtifactEvent',
    {
      id: {
        type: DataType.STRING,
        unique: true,
        primaryKey: true,
        allowNull: false,
        field: 'id'
      },
      address: { type: DataType.STRING, field: 'address' },
      transactionHash: { type: DataType.STRING, field: 'transactionHash' },
      snakeId: { type: DataType.STRING, field: 'snakeId' },
      applyingTime: { type: DataType.BIGINT, field: 'applyingTime' },
      user: { type: DataType.STRING, field: 'user' },
      event: { type: DataType.STRING, field: 'event' },
      isHandled: { type: DataType.BOOLEAN, field: 'isHandled' },
      blockNumber: { type: DataType.INTEGER, field: 'blockNumber' },
      timestamp: { type: DataType.BIGINT, field: 'timestamp' },
      chainId: { type: DataType.INTEGER, field: 'chainId' }
    },
    {
      tableName: 'artifactEvent',
      timestamps: false
    }
  )
  return ArtifactEvent
}
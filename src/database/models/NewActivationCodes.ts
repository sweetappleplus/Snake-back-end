import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const NewActivationCodes = sequelize.define(
    "NewActivationCodes",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      coupon: { type: DataType.STRING, unique: true, field: "coupon" },
      balance: { type: DataType.FLOAT, field: "balance" },
      activated: { type: DataType.BOOLEAN, defaultValue: false, field: "activated" },
      user: { type: DataType.STRING, defaultValue: null, unique: true, field: "user" },
      snake_id: { type: DataType.STRING, defaultValue: null, unique: true, field: "snake_id" },
      nonce: { type: DataType.INTEGER, defaultValue: 0, field: "nonce" },
      tx_done: { type: DataType.BOOLEAN, defaultValue: false, field: "tx_done" },
      hash: { type: DataType.STRING, field: "hash" },
    },
    {
      tableName: "promo_coupon",
    }
  )

  return NewActivationCodes
}

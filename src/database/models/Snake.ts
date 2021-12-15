import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Snake = sequelize.define(
    "Snake",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        allowNull: false,
        field: "id",
      },
      // snake_id: { type: DataType.STRING, field: "snake_id" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
      type: { type: DataType.INTEGER, field: "type" },
      hatching_time: { type: DataType.DATE, field: "hatching_time" },
      apr: { type: DataType.FLOAT, field: "apr" },
      bonus_apr: { type: DataType.FLOAT, field: "bonus_apr" },
      tvl: { type: DataType.FLOAT, field: "tvl" },
      game_balance: { type: DataType.FLOAT, field: "game_balance" },
      rate: { type: DataType.FLOAT, field: "rate" },
      market_price: { type: DataType.FLOAT, defaultValue: 0, field: "market_price" },
      times_feeded: { type: DataType.INTEGER, field: "times_feeded" },
      times_feeded_mt_treshold: { type: DataType.INTEGER, field: "times_feeded_mt_treshold" },
      previous_feeded_time: { type: DataType.DATE, field: "previous_feeded_time" },
      last_feeded_time: { type: DataType.DATE, field: "last_feeded_time" },
      times_rate_updated: { type: DataType.INTEGER, field: "times_rate_updated" },
      dead: { type: DataType.BOOLEAN, field: "dead" },
      destroy_lock: { type: DataType.DATE, field: "destroy_lock" },
    },
    {
      tableName: "snake",
      // timestamps: false,
    }
  )

  return Snake
}

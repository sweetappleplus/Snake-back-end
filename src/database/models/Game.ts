import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Game = sequelize.define(
    "Game",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      address: { type: DataType.STRING, field: "address" },
      snake_id: { type: DataType.STRING, field: "snake_id" },
      score: { type: DataType.INTEGER, defaultValue: 0, field: "score" },
      bonus_score: {
        type: DataType.INTEGER,
        defaultValue: 0,
        field: "bonus_score",
      },
      start_time: { type: DataType.DATE, field: "start_time" },
      duration: { type: DataType.INTEGER, field: "duration" },
      tvl_delta: { type: DataType.INTEGER, field: "tvl_delta" },
      confirmed: {
        type: DataType.BOOLEAN,
        defaultValue: false,
        field: "confirmed",
      },
      hash: { type: DataType.STRING, field: "hash" },
    },
    {
      tableName: "game",
      // timestamps: false,
    }
  )

  // Game.associate = function (models: any) {
  //   Game.belongsTo(models.Snake, {
  //     foreignKey: "snake_id",
  //     as: "snake",
  //   })
  // }

  return Game
}

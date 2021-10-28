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
      snake_id: { type: DataType.INTEGER, field: "snake_id" },
      score: { type: DataType.INTEGER, defaultValue: 0, field: "score" },
      bonus_score: { type: DataType.INTEGER, defaultValue: 0, field: "bonus_score" },
    },
    {
      tableName: "game",
      // timestamps: false,
    }
  )

  Game.associate = function (models: any) {
    Game.belongsTo(models.Snake, {
      foreignKey: "snake_id",
      as: "snake",
    })
  }

  return Game
}

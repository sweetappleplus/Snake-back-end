import DataType, { INTEGER, IntegerDataType, IntegerDataTypeConstructor } from "sequelize"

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
      chainId: { type: DataType.INTEGER, field: "chainId" },
      score: { type: DataType.FLOAT, defaultValue: 0, field: "score" },
      // bonus_score: {
      //   type: DataType.FLOAT,
      //   defaultValue: 0,
      //   field: "bonus_score",
      // },
      game_balance: { type: DataType.FLOAT, field: "game_balance" },
      change_game_balance: {
        type: DataType.FLOAT,
        defaultValue: 0,
        field: "change_game_balance",
      },
      start_time: { type: DataType.DATE, field: "start_time" },
      duration: { type: DataType.INTEGER, field: "duration" },
      tvl: { type: DataType.FLOAT, field: "tvl" },
      change_tvl: {
        type: DataType.FLOAT,
        defaultValue: 0,
        field: "change_tvl",
      },
      nonce: { type: DataType.INTEGER, defaultValue: 0, field: "nonce" },
      confirmed: {
        type: DataType.INTEGER,
        defaultValue: 0,
        field: "confirmed",
      },
      received_score: {
        type: DataType.INTEGER,
        defaultValue: 0,
        field: "received_score",
      },
      rejection: {
        type: DataType.INTEGER,
        defaultValue: 0,
        field: "rejection",
      },
      death: {
        type: DataType.INTEGER,
        defaultValue: 0,
        field: "death",
      },
      hash: {
        type: DataType.STRING,
        field: "hash",
      },
      win_box: {
        type: DataType.INTEGER,
        field: "win_box",
      },
      bonus_amount: {
        type: DataType.FLOAT,
        defaultValue: 0,
        field: "bonus_amount",
      },
    },
    {
      tableName: "game",
      // timestamps: false,
    }
  )

  // Game.associate = function (models: any) {
  //   Game.belongsTo(models.Chain, { foreignKey: "chainId", as: "chain" })
  // }

  Game.associate = function (models: any) {
    Game.belongsTo(models.SnakeShop, {
      foreignKey: "snake_id",
      targetKey: "eggId",
    })
  }

  return Game
}

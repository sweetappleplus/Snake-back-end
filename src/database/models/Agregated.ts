import DataType from "sequelize"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Agregated = sequelize.define(
    "Agregated",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      time: { type: DataType.DATE, field: "time" },
      totalSnakeAmount: { type: DataType.INTEGER, defaultValue: 0, field: "totalSnakeAmount" },
      totalScore: { type: DataType.INTEGER, defaultValue: 0, field: "totalScore" },
      preyPrice: { type: DataType.FLOAT, defaultValue: 0.1, field: "preyPrice" },
      dailyRewardFund: { type: DataType.FLOAT, defaultValue: 0, field: "dailyRewardFund" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
      previousRemaindRewardFund: { type: DataType.FLOAT, defaultValue: 0, field: "previousRemaindRewardFund" },
      lostTvl: { type: DataType.FLOAT, defaultValue: 0, field: "lostTvl" },
      previousRemaindBonusBoxFund: { type: DataType.FLOAT, defaultValue: 0, field: "previousRemaindBonusBoxFund" },
    },
    {
      tableName: "agregated",
      timestamps: false,
    }
  )

  Agregated.associate = function (models: any) {
    Agregated.belongsTo(models.Chain, { foreignKey: "chainId", as: "chain" })
  }

  return Agregated
}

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
      day: { type: DataType.DATEONLY, field: "day" },
      totalUniqueUsers: { type: DataType.INTEGER, field: "totalUniqueUsers" },
      usersPerDay: { type: DataType.INTEGER, field: "usersPerDay" },
      newUsersPerDay: { type: DataType.INTEGER, field: "newUsersPerDay" },
      chainId: { type: DataType.INTEGER, field: "chainId" },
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

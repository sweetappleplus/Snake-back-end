import DataType from "sequelize"
import * as ethUtil from "ethereumjs-util"

import { Model } from "../types/model.model"
import { isSupportChainId } from "../../utils/isSupportChainId"

export default (sequelize: Model) => {
  const Advert = sequelize.define(
    "Advert",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      idSellAsset: { type: DataType.INTEGER, field: "id_sell_asset" },
      idBuyAsset: { type: DataType.INTEGER, field: "id_buy_asset" },
      idPerson: { type: DataType.INTEGER, field: "id_person" },
      limits: { type: DataType.FLOAT, field: "limits" },
      rate: { type: DataType.FLOAT, field: "rate" },
      price: {
        type: DataType.FLOAT,
        field: "price",
        validate: {
          isLessZero(value: number) {
            if (value <= 0)
              throw new Error("The price cannot be less than or equal to zero!")
          },
        },
      },
      minAmount: {
        type: DataType.FLOAT,
        field: "min_amount",
        validate: {
          isLessZero(value: number) {
            if (value <= 0)
              throw new Error("The price cannot be less than or equal to zero!")
          },
        },
      },
      maxAmount: {
        type: DataType.FLOAT,
        field: "max_amount",
        validate: {
          isLessZero(value: number) {
            if (value <= 0)
              throw new Error("The price cannot be less than or equal to zero!")
          },
        },
      },
      userTokenAddress: {
        type: DataType.STRING,
        field: "user_token_adress",
        validate: {
          max: 42,
          min: 42,
          isCheckSum(value: string) {
            if (!ethUtil.toChecksumAddress(value)) {
              throw new Error("Not validate check sum!")
            }
          },
        },
      },
      chainId: {
        type: DataType.INTEGER,
        field: "chainId",
        validate: {
          isSupportChainId(id: number) {
            isSupportChainId(id)
          },
        },
      },
      isArchived: { type: DataType.BOOLEAN, field: "isArchived" },
      createdAt: { type: DataType.STRING, field: "createdAt" },
      nft_id: { type: DataType.STRING, field: "nft_id" },
    },
    {
      tableName: "advert",
      timestamps: false,
    }
  )
  Advert.associate = function (models: any) {
    Advert.belongsTo(models.Person, { foreignKey: "idPerson", as: "person" })
    Advert.belongsTo(models.Asset, {
      foreignKey: "idSellAsset",
      as: "sellAsset",
    })
    Advert.belongsTo(models.Asset, { foreignKey: "idBuyAsset", as: "buyAsset" })
  }

  return Advert
}

import DataType from "sequelize"
import * as ethUtil from "ethereumjs-util"

import { Model } from "../types/model.model"
import { isSupportChainId } from "../../utils/isSupportChainId"

export default (sequelize: Model) => {
  const Trade = sequelize.define(
    "Trade",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      idPerson: { type: DataType.INTEGER, field: "id_person" },
      idSeller: { type: DataType.INTEGER, field: "id_seller" },
      idAdvert: { type: DataType.INTEGER, field: "id_advert" },
      idSellAsset: { type: DataType.INTEGER, field: "id_sell_asset" },
      idBuyAsset: { type: DataType.INTEGER, field: "id_buy_asset" },
      sellAssetAddress: {
        type: DataType.STRING,
        field: "sell_asset_address",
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
      buyAssetAddress: {
        type: DataType.STRING,
        field: "buy_asset_address",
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
      sellAmount: {
        type: DataType.FLOAT,
        field: "sell_amount",
        validate: {
          isLessZero(value: number) {
            if (value <= 0)
              throw new Error("The price cannot be less than or equal to zero!")
          },
        },
      },
      buyAmount: {
        type: DataType.FLOAT,
        field: "buy_amount",
        validate: {
          isLessZero(value: number) {
            if (value <= 0)
              throw new Error("The price cannot be less than or equal to zero!")
          },
        },
      },
      deadline: { type: DataType.DATE, field: "deadline" },
      idTradeContract: { type: DataType.INTEGER, field: "id_trade_contract" },
      statusTrade: { type: DataType.STRING, field: "status_trade" },
      chainId: {
        type: DataType.INTEGER,
        field: "chainId",
        validate: {
          isSupportChainId(id: number) {
            isSupportChainId(id)
          },
        },
      },
      createdAt: { type: DataType.STRING, field: "createdAt" },
    },
    {
      tableName: "trade",
      timestamps: false,
    }
  )
  Trade.associate = function (models: any) {
    Trade.belongsTo(models.Person, { foreignKey: "idPerson", as: "personSend" })
    Trade.belongsTo(models.Asset, {
      foreignKey: "idSellAsset",
      as: "sellAsset",
    })
    Trade.belongsTo(models.Asset, { foreignKey: "idBuyAsset", as: "buyAsset" })
    Trade.belongsTo(models.Advert, { foreignKey: "idAdvert", as: "advert" })
    Trade.belongsTo(models.Advert, { foreignKey: "idSeller", as: "seller" })
  }

  return Trade
}

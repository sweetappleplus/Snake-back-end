import DataType from "sequelize"
import * as ethUtil from "ethereumjs-util"

import { Model } from "../types/model.model"
import { isSupportChainId } from "../../utils/isSupportChainId"

export default (sequelize: Model) => {
  const Asset = sequelize.define(
    "Asset",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      name: { type: DataType.STRING, field: "name" },
      address: {
        type: DataType.STRING,
        field: "address",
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
        field: "chain_id",
        validate: {
          isSupportChainId(id: number) {
            isSupportChainId(id)
          },
        },
      },
      fullName: { type: DataType.STRING, field: "full_name" },
      token_id: { type: DataType.STRING, field: "token_id" },
      type: { type: DataType.STRING, field: "type" },
    },
    {
      tableName: "asset",
      timestamps: false,
    }
  )

  return Asset
}

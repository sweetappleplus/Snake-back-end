import DataType from "sequelize"
import * as ethUtil from "ethereumjs-util"

import { Model } from "../types/model.model"

export default (sequelize: Model) => {
  const Person = sequelize.define(
    "Person",
    {
      id: {
        type: DataType.INTEGER,
        unique: true,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false,
        field: "id",
      },
      name: { type: DataType.STRING, field: "name", unique: true, allowNull: true },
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
      nonce: {
        allowNull: false,
        type: DataType.INTEGER,
        defaultValue: () => Math.floor(Math.random() * 1000000), // Initialize with a random nonce
        field: "nonce",
      },
      publicAddress: {
        allowNull: false,
        type: DataType.STRING,
        unique: true,
        field: "public_address",
      },
      blocked: {
        type: DataType.BOOLEAN,
        defaultValue: false,
        field: "blocked",
      },
    },
    {
      tableName: "person",
      timestamps: false,
    }
  )

  return Person
}

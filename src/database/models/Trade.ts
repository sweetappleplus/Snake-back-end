import DataType from "sequelize"
import * as ethUtil from "ethereumjs-util"

import {Model} from "../types/model.model"
import {isSupportChainId} from "../../utils/isSupportChainId"

export default (sequelize: Model) => {
    const Trade = sequelize.define(
        "Trade",
        {
            id: {
                type: DataType.INTEGER,
                unique: true,
                primaryKey: true,
                autoIncrement: false,
                allowNull: false,
                field: "id",
            },
            idPerson: {type: DataType.INTEGER, field: "id_person"},
            idSeller: {type: DataType.INTEGER, field: "id_seller"},
            idSellAsset: {type: DataType.INTEGER, field: "id_sell_asset"},
            idBuyAsset: {type: DataType.INTEGER, field: "id_buy_asset"},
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
            transactionHash: {type: DataType.STRING, field: "transaction_hash"},
            hashSuccess: {type: DataType.STRING, field: "transaction_hash_success"},
            deadline: {type: DataType.DATE, field: "deadline"},
            statusTrade: {type: DataType.STRING, field: "status_trade", allowNull: true},
            nftId: {type: DataType.INTEGER, field: "nft_id", allowNull: false},
            artifactAmount: {type: DataType.INTEGER, filed: "artifact_amount", allowNull: true},
            chainId: {
                type: DataType.INTEGER,
                field: "chainId",
                validate: {
                    isSupportChainId(id: number) {
                        isSupportChainId(id)
                    },
                },
            },
            createdAt: {type: DataType.STRING, field: "createdAt"},
        },
        {
            tableName: "trade",
            timestamps: false,
        }
    )
    Trade.associate = function (models: any) {
        Trade.belongsTo(models.Person, {foreignKey: "idSeller", as: "person"})
        Trade.belongsTo(models.Asset, {
            foreignKey: "idSellAsset",
            as: "sellAsset",
        })
        Trade.belongsTo(models.Asset, { foreignKey: "idBuyAsset", as: "buyAsset" })
    }

    return Trade
}

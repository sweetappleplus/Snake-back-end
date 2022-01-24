import db from "../../database/models"
import {checkForDifferent} from "../../utils/checkForDifferent"
import {checkError} from "../../utils/checkError"
import {isSupportChainId} from "../../utils/isSupportChainId"
import {isCheckUser} from "../../utils/checkIsUser"
import {GetUserArtifacts} from "../../contracts/checkUserArtifacts";
import {Error} from "sequelize";
import {ApolloError} from "apollo-server-express";

const resolvers = {
    Query: {
        listAdverts: async (parent: any, args: any, ctx: any) => {
            isSupportChainId(args.chainId)

            const adverts = await db.Advert.findAll({
                include: ["person", "sellAsset", "buyAsset"],
                order: [["id", "DESC"]],
                where: {
                    chainId: args.chainId,
                },
            })

            return adverts
        },

        listAdvertsForAdmin: async (parent: any, args: any, ctx: any) => {
            const executor = await db.Person.findOne({
                where: {
                    publicAddress: args.executor
                }
            })

            if (!executor.dataValues.admin) return new ApolloError("Not allowed");

            const idPerson = await db.Person.findOne({
                where: {
                    publicAddress: args.publicAddress
                }
            })

            const adverts = await db.Advert.findAll({
                include: ["person", "sellAsset", "buyAsset"],
                order: [["id", "DESC"]],
                where: {
                    idPerson: idPerson.dataValues.id,
                    chainId: args.chainId,
                },
            })
            return adverts
        },


        myAdverts: async (parent: any, args: any, ctx: any) => {
            isSupportChainId(args.chainId)
            const isUser = await isCheckUser(
                ctx.req.headers.authorization,
                args.idUser
            )

            if (!isUser) {
                throw new Error("not user")
            }

            const adverts = await db.Advert.findAll({
                include: ["person", "sellAsset", "buyAsset"],
                order: [["id", "DESC"]],
                where: {
                    idPerson: args.idUser,
                    chainId: args.chainId,
                },
            })
            return adverts
        },
        getAdvert: async (parent: any, args: any, ctx: any) => {
            const advert = await db.Advert.findByPk(args.id, {
                include: ["person", "sellAsset", "buyAsset"],
            })
            return advert
        },
    },
    Mutation: {
        createAdvert: async (parent: any, args: any, ctx: any) => {
            const {
                idSellAsset,
                idBuyAsset,
                price,
                amountOfArtifacts,
                idPerson,
                userTokenAddress,
                chainId,
                nft_id,
            } = args.fields
            const diff = checkForDifferent(idSellAsset, idBuyAsset)
            const address = await db.Person.findAll({
                where: {
                    id: idPerson,
                },
            });

            const advertsForUser = await db.Advert.findAll({
                where: {
                    idSellAsset,
                    idBuyAsset,
                    idPerson,
                    chainId,
                    nft_id,
                }
            });

            let counter: number = 0;

            for(let i:number = 0; i < advertsForUser.length; i++) {
                if(!advertsForUser[i].dataValues.isArchived) ++counter;
            }

            console.log(counter);
            if(counter > 0) return new ApolloError("Maximum 1 allowed advert per same token", "0xf1")


            if (idSellAsset === 9 || idSellAsset === 1) {
                const snakeOwns = await GetUserArtifacts(address[0].dataValues.publicAddress, idSellAsset);
                let matches = 0;
                for (let i: number = 0; i < snakeOwns.length; i++) {
                    console.log(snakeOwns[i]);
                    if (snakeOwns[i] === nft_id) ++matches;
                }
                if (matches !== 1) return new Error("Querying for non existing token")
            }

            if (address[0].dataValues.blocked) return new Error("USER BLOCKED")


            if (!diff) {
                const createAdvert = await db.Advert.create({
                    idSellAsset,
                    idBuyAsset,
                    price,
                    amountOfArtifacts,
                    idPerson,
                    userTokenAddress,
                    chainId,
                    nft_id,
                    isArchived: false,
                    createdAt: new Date().getTime().toString(),
                })
                return checkError(createAdvert)
            } else {
                return new Error("Id assets need be different")
            }
        },
        editAdvert: async (parent: any, args: any, ctx: any) => {
            const {id} = args

            const {
                idSellAsset,
                idBuyAsset,
                price,
                idPerson
            } = args.fields
            const diff = checkForDifferent(idSellAsset, idBuyAsset)
            if (!diff) {
                const newAdvert = await db.Advert.update(
                    {
                        idSellAsset,
                        idBuyAsset,
                        price
                    },
                    {
                        where: {id},
                        returning: true,
                        plain: true,
                    }
                )
                return 1;
            } else {
                return new Error("id assets need be different")
            }
        },
        deleteAdvert: async (parent: any, args: any, ctx: any) => {
            const {id, isArchived} = args
            const deleteAdvert = await db.Advert.update(
                {
                    isArchived: isArchived,
                },
                {
                    where: {
                        id,
                    },
                }
            )
            return checkError(deleteAdvert)
        },
    },
}

export default resolvers

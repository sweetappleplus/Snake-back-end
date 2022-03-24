// @ts-nocheck
import * as ethUtil from "ethereumjs-util"
import * as sigUtil from "eth-sig-util"
import {PubSub} from "apollo-server-express"
import {bufferToHex} from "ethereumjs-util"
import {recoverPersonalSignature} from "eth-sig-util"
import jwt from "jsonwebtoken"
import {ApolloError} from "apollo-server-express"

import {decode} from "../../utils/getToken"
import {isCheckUser} from "../../utils/checkIsUser"
import db from "../../database/models"
import {config} from "../../config"
import {checkError} from "../../utils/checkError"
import {and} from "sequelize";

const pubsub = new PubSub()

const resolvers = {
    Query: {
        user: async (parent: any, args: any, ctx: any) => {
            const user = await db.Person.findByPk(args.id)
            return checkError(user)
        },
        users: async (parent: any, args: any, ctx: any) => {
            const users = await db.Person.findAll()
            return checkError(users)
        },
        findUser: async (parent, args, ctx) => {
            return await db.Person.findOne({
                where: {
                    publicAddress: args.publicAddress
                }
            });
        },
        getIdUser: async (parent: any, args: any, ctx: any) => {
            const idUser = await db.Person.findAll({
                where: {
                    publicAddress: args.publicAddress,
                },
            })
            return checkError(idUser)[0]
        },
    },
    Mutation: {
        createUser: async (parent: any, args: any, ctx: any) => {
            const createUser = await db.Person.create({
                name: args.fields.name,
                address: args.fields.address,
                publicAddress: args.fields.publicAddress,
            })
            // test for subscription
            pubsub.publish("CREATE_USER", {newUser: createUser})
            return checkError(createUser)
        },
        blockOrUnblockUser: async (parent, args, ctx) => {
            const executor = await db.Person.findOne({
                where: {
                    publicAddress: args.executor
                }
            })
            if (!executor.dataValues.admin) return new ApolloError("Not allowed");
            const updatedUser = await db.Person.update({
                blocked: args.blocked
            }, {where: {publicAddress: args.publicAddress}});

            return updatedUser[0].dataValues
        },
        authUser: async (parent: any, args: any, ctx: any) => {
            const {publicAddress, signature, authProvider } = args
            if (!publicAddress) return {error: "Request should have publicAddress"}
            const getToken = async () => {
                const nonce = Math.floor(Math.random() * 10000)
                await db.Person.update(
                    {
                        nonce,
                    },
                    {where: {publicAddress}}
                )

                const token = jwt.sign(
                    {
                        payload: {
                            id: user?.id,
                            publicAddress,
                        },
                    },
                    config.secret,
                    {
                        algorithm: config.algorithms[0],
                    }
                )

                const id = user.id

                const data = {token, id}

                return {...data}
            }
            const user = await db.Person.findOne({where: {publicAddress}})

            if (user === null) {
                await db.Person.create({
                    name: args.fields.name,
                    address: args.fields.address,
                    publicAddress: args.fields.publicAddress,
                })
                return getToken()
            } else {
                const msgParams = [
                    {
                        type: "string", // Any valid solidity type
                        name: "Message", // Any string label you want
                        value: "To play the game please sign this message!", // The value to sign
                    },
                    {
                        type: "uint32",
                        name: "A number",
                        value: user.nonce,
                    },
                ]

                const address = sigUtil.recoverTypedSignatureLegacy({
                    data: msgParams,
                    sig: signature,
                })

                if (user.publicAddress.toLowerCase() === address.toLowerCase()) return getToken()
            }
        },

        checkUser: async (parent: any, args: any, ctx: any) => {
            const checkUser = await db.Person.findAll({
                where: {
                    publicAddress: args.publicAddress,
                },
            })
            if (checkUser.length == 0) return {error: "Request should have publicAddress"}
            return checkError(checkUser)[0]
        },

        updateName: async (parent: any, args: any, ctx: any) => {
            const isUser = await isCheckUser(ctx.req.headers.authorization, args.id)
            if (isUser) {
                const updateName = await db.Person.update(
                    {
                        name: args.name,
                    },
                    {
                        where: {
                            id: args.id,
                        },
                        returning: true,
                    }
                )
                return checkError(updateName)[0].dataValues
            } else {
                throw new ApolloError("It is not possible to change the data")
            }
        },
    },
    Subscription: {
        newUser: {
            subscribe: () => pubsub.asyncIterator(["CREATE_USER"]),
        },
    },
}

export default resolvers

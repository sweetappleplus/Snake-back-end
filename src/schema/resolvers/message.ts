import db from "../../database/models";
import { PubSub } from 'apollo-server-express';
import { checkError } from '../../utils/checkError'

const pubsub = new PubSub();

const resolvers = {
  Query: {
    listMessage: async (parent: any, args: any, ctx: any) => {
      const msg = await db.Message.findAll({
        include: ['sender']
      });
      console.log(msg)
      return checkError(msg);
    },
    listMessageChat: async (parent: any, args: any, ctx: any) => {
      const idChat = args.idChat;
      // const getChat = await db.Chat.findAll({
      //   where: {
      //     idAdvert: idAdvert
      //   }
      // })
      // const idChat = getChat[0].dataValues.id;
      const listMessageChat = await db.Message.findAll({
        include: ['sender'],
        where: {
          idChat: idChat
        },
        order: [
          ['time', 'ASC'],
      ],
      })
    return checkError(listMessageChat);
    },
  },
  Mutation: {
    createMessage: async (parent: any, args: any, ctx: any) => {
        const createMessage = await db.Message.create({
          idSender: args.fields.idSender,
          idChat: args.fields.idChat,
          text: args.fields.text,
          time: new Date(),
        })
        pubsub.publish('CREATE_MESSAGE', { newMessage: createMessage });
        return checkError(createMessage);
    },
  },
  Subscription: {
    newMessage: {
      subscribe: () => pubsub.asyncIterator(['CREATE_MESSAGE']),
    },
  },
};

export default resolvers;
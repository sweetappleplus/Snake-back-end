// @ts-nocheck
const { Op } = require("sequelize");
import db from "../../database/models";
import { Parameters } from './resolver.types';
import { checkError } from '../../utils/checkError'

const resolvers = {
  Query: {
    listChats: async (parent: any, args: any, ctx: any) => {
      const idPerson = args.idPerson;
      const parameters: Parameters = {
        include: [ 
          {
            model: db.Advert,
            as: 'advert',
            include: ['sellAsset', 'buyAsset']
          }, 
          'owner', 'participant']
      };
      if(idPerson) parameters.where = { 
        [Op.or]: [
          { idOwnerAdvert: idPerson },
          { idParticipant: idPerson },
        ]
      };

      const chats = await db.Chat.findAll(parameters);

      for (let key in chats) {
        const idChat = chats[key].dataValues.id;
        const msg = await db.Message.findAll({
          where: {
            idChat: idChat
          },
          order: [
            ['id', 'DESC'],
          ],
          limit: 1,
        })
        chats[key].message = msg[0]?.dataValues
      }

      return checkError(chats);
    },
    getChat: async (parent: any, args: any, ctx: any) => {
      const parameters: Parameters = {
        include: [ 
          {
            model: db.Advert,
            as: 'advert',
            include: ['sellAsset', 'buyAsset']
          }, 
          'owner', 'participant']
      };
    const getChat = await db.Chat.findByPk(args.id, parameters);
    return checkError(getChat);
    },
  },
  Mutation: {
    createChat: async (parent: any, args: any, ctx: any) => {
      const getAdvert = await db.Advert.findAll({
        where: {
          id: args.idAdvert,
        }
      });
      const idPerson = getAdvert[0].dataValues.idPerson;
      if(idPerson === args.idParticipant) return new Error('It is your advert');

      const chats = await db.Chat.findAll({
        where: {
          idParticipant: args.idParticipant,
          idOwnerAdvert: idPerson,
          idAdvert: args.idAdvert
        }
      });

      console.log('find created chat')
      console.log(chats[0]?.dataValues.id)

      if(chats.length > 0) {
        console.log('find chat')
        const id = chats[0]?.dataValues.id;
        // if have chat, return id chat
        return {id};
      }

      console.log('create chat')
      const createChat = await db.Chat.create({
        idAdvert: args.idAdvert,
        idOwnerAdvert: idPerson,
        idParticipant: args.idParticipant
      }, {
        returning: true
      })
      return checkError(createChat);
    },
  },
};

export default resolvers;
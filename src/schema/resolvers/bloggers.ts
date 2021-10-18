import { Op } from "sequelize"
import db from "../../database/models"

const resolvers = {
  Query: {
    listBloggers: async (parent: any, args: any, ctx: any) => {
      const bloggers = await db.Bloggers.findAll({
        raw: true,
        nest: true,
        where: {
          ...args,
        },
      })
      return bloggers
    },
    getBlogger: async (parent: any, args: any, ctx: any) => {
      const blogger = await db.Bloggers.findAll({
        raw: true,
        nest: true,
        where: {
          ...args,
        },
      })
      return blogger
    },
  },

  Mutation: {
    createBlogger: async (parent: any, args: any, ctx: any) => {
      const createBlogger = await db.Bloggers.create({
        ...args.fields,
      })
      return createBlogger
    },
  },
}

export default resolvers

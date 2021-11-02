import schema from "./schema.gql"
import activationCodes from "./activationCodes.gql"
import bloggers from "./bloggers.gql"
import game from "./game.gql"
import snake from "./snake.gql"
import user from "./user.gql"
import agregated from "./agregated.gql"
import snakeShop from "./snakeShop.gql"
import chain from "./chain.gql"

export const typeDefs = [
  schema,
  activationCodes,
  bloggers,
  game,
  snake,
  user,
  chain,
  agregated,
  snakeShop,
]

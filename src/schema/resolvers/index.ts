import activationCode from "./activationCodes"
import bloggers from "./bloggers"
import game from "./game"
import snake from "./snake"
import person from "./person"
import chain from "./chain"
import agregated from "./agregated"
import snakeShop from "./snakeShop"

import { DateScalar } from "./scalar/dateScalar"

export const resolvers = [
  person,
  activationCode,
  bloggers,
  game,
  snake,
  chain,
  agregated,
  snakeShop,
  {
    Date: DateScalar,
  },
]

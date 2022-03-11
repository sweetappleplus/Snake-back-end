import activationCode from "./activationCodes"
import bloggers from "./bloggers"
import game from "./game"
import snakeStat from "./snakeStat"
import person from "./person"
import chain from "./chain"
import agregated from "./agregated"
import snakeShop from "./snakeShop"
import advert from "./advert"
import asset from "./asset"
import trade from "./trade"
import message from "./message"
import chat from "./chat"
import stats from "./stats"
import newActivationCodes from "./newActivationCodes"
// import shadowSnakeCodes from "./shadowSnakeCodes"
import artifactStats from "./artifactStats"
import globalArtifactStats from "./globalArtifactStats"
import gameArtifacts from "./gameArtifacts"

import { DateScalar } from "./scalar/dateScalar"

export const resolvers = [
  person,
  activationCode,
  bloggers,
  game,
  snakeStat,
  chain,
  agregated,
  snakeShop,
  advert,
  stats,
  asset,
  trade,
  message,
  chat,
  newActivationCodes,
  // shadowSnakeCodes,
  artifactStats,
  globalArtifactStats,
  gameArtifacts,
  {
    Date: DateScalar,
  },
]

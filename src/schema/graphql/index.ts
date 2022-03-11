import schema from "./schema.gql"
import activationCodes from "./activationCodes.gql"
import bloggers from "./bloggers.gql"
import game from "./game.gql"
import snakeStat from "./snakeStat.gql"
import user from "./user.gql"
import agregated from "./agregated.gql"
import snakeShop from "./snakeShop.gql"
import chain from "./chain.gql"
import advert from "./advert.gql"
import asset from "./asset.gql"
import status from "./status.gql"
import trade from "./trade.gql"
import message from "./message.gql"
import chat from "./chat.gql"
import stats from "./stats.gql"
import artifactEvent from "./artifactEvent.gql"
import getArtifactStats from "./getArtifactStats.gql"
import getGlobalArtifactStats from "./getGlobalArtifactStats.gql"
import newActivationCodes from "./newActivationCodes.gql"
// import shadowSnakeCodes from "./shadowSnakeCodes.gql"
import gameArtifacts from "./gameArtifacts.gql"

export const typeDefs = [
  schema,
  activationCodes,
  bloggers,
  game,
  snakeStat,
  user,
  chain,
  agregated,
  snakeShop,
  advert,
  asset,
  status,
  trade,
  message,
  chat,
  stats,
  newActivationCodes,
  // shadowSnakeCodes,
  // artifactEvent,
  getArtifactStats,
  getGlobalArtifactStats,
  gameArtifacts,
]

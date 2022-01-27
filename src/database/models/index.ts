//@ts-nocheck
import { Sequelize } from "sequelize"
import ActivationCodes from "./ActivationCodes"
import Bloggers from "./Bloggers"
import Game from "./Game"
import SnakeStat from "./SnakeStat"
import Person from "./Person"
import Agregated from "./Agregated"
import Chain from "./Chain"
import SnakeShop from "./SnakeShop"
import StartBlock from "./StartBlock"
import ArtifactEvent from "./ArtifactEvent"
import BombArtifact from "./BombArtifact"
import MysteryBoxArtifact from "./MysteryBoxArtifact"
import TrophyArtifactPayment from "./TrophyArtifactPayment"
import UnicornArtifactPayment from "./UnicornArtifactPayment"
import TrophyArtifact from "./TrophyArtifact"
import Asset from "./Asset"
import Advert from "./Advert"
import Trade from "./Trade"
import Message from "./Message"
import Chat from "./Chat"
import NewActivationCodes from "./NewActivationCodes"
import ShadowSnakeCodes from "./ShadowSnakeCodes"

import {
  runCodesGeneration,
  run,
  CronFoodShop,
  CronTrades,
  CronAgregatedStat,
  CronNftManagerEvents,
  CronStatBot,
  CronWalletBalanceBot,
  CronWalletLowBalanceBot, CronStatusTrade,
} from "../../services/cron"
import { fillBloggersTable, fillSystemTables } from "../../services/fillSystemTables"
import { activationNewCodesGeneration } from "../../services/activationNewCodesGeneration"
import { shadowSnakeCodesGeneration } from "../../services/shadowSnakeCodesGeneration"
import { writeSnakeDB } from "../../services/SnakeStatDB"
import clearInactiveTrades from "../../services/clearInactiveTrades"
import { writeSnakeShopContracts } from "../../services/saveData"

let db: any = {}

const sequelize = new Sequelize(
  process.env.POSTGRES_DB || "snake",
  process.env.POSTGRES_USER || "postgres",
  process.env.POSTGRES_PASSWORD || "PostgreSQL",
  {
    host: process.env.POSTGRES_HOST || "localhost",
    port: 5432,
    dialect: "postgres",
    ssl: true,
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
    define: {
      freezeTableName: true,
    },
    pool: {
      max: 10,
      min: 0,
      acquire: 60000,
      idle: 10000,
    },
  }
)

var models = [
  StartBlock,
  SnakeShop,
  Chain,
  Agregated,
  Person,
  ActivationCodes,
  Bloggers,
  Game,
  SnakeStat,
  Asset,
  Advert,
  Trade,
  Message,
  Chat,
  NewActivationCodes,
  ShadowSnakeCodes,
  ArtifactEvent,
  BombArtifact,
  TrophyArtifact,
  MysteryBoxArtifact,
  TrophyArtifactPayment,
  UnicornArtifactPayment,
]

// Initialize models
models.forEach((model) => {
  const seqModel = model(sequelize)
  db[seqModel.name] = seqModel
})

// Apply associations
Object.keys(db).forEach((key) => {
  if ("associate" in db[key]) {
    db[key].associate(db)
  }
})

// sequelize.sync()

sequelize.sync().then(() => {
  CronFoodShop()
  CronAgregatedStat()
  CronNftManagerEvents()
  CronStatBot()
  CronWalletBalanceBot()
  CronWalletLowBalanceBot()
  CronTrades()
  CronStatusTrade()
})

db.sequelize = sequelize
db.Sequelize = Sequelize

export default db

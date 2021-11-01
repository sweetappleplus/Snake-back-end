//@ts-nocheck
import { Sequelize } from "sequelize"
import ActivationCodes from "./ActivationCodes"
import Bloggers from "./Bloggers"
import Game from "./Game"
import Snake from "./Snake"
import Person from "./Person"
import { runCodesGeneration } from "../../services/cron"
import { fillBloggersTable } from "../../services/fillSystemTables"

let db: any = {}

const sequelize = new Sequelize(
  process.env.POSTGRES_DB,
  process.env.POSTGRES_USER,
  process.env.POSTGRES_PASSWORD,
  {
    host: process.env.POSTGRES_HOST,
    port: 5432,
    dialect: "postgres",
    ssl: true,
    dialectOptions: {
      ssl: { require: true, rejectUnauthorized: false },
    },
    query: {
      raw: true,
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

var models = [Person, ActivationCodes, Bloggers, Game, Snake]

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

sequelize.sync()
// sequelize.sync().then(() => {
//   fillBloggersTable()
//   // runCodesGeneration()
// })

db.sequelize = sequelize
db.Sequelize = Sequelize

export default db

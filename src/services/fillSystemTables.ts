import db from "../database/models"

export const fillBloggersTable = (): void => {
  const bloggers = [
    { id: 1, account: "Not blogger" },
    { id: 2, account: "Blogger 1" },
    { id: 3, account: "Blogger 2" },
    { id: 4, account: "Blogger 3" },
    { id: 5, account: "Blogger 4" },
    { id: 6, account: "Blogger 5" },
    { id: 7, account: "Blogger 6" },
    { id: 8, account: "Blogger 7" },
    { id: 9, account: "Blogger 8" },
    { id: 10, account: "Blogger 9" },
    { id: 11, account: "Blogger 10" },
    { id: 12, account: "Blogger 11" },
    { id: 13, account: "Blogger 12" },
    { id: 14, account: "Blogger 13" },
    { id: 15, account: "Blogger 14" },
    { id: 16, account: "Blogger 15" },
    { id: 17, account: "Blogger 16" },
    { id: 18, account: "Blogger 17" },
    { id: 19, account: "Blogger 18" },
    { id: 20, account: "Blogger 19" },
    { id: 21, account: "Blogger 20" },
    { id: 22, account: "Blogger 21" },
    { id: 23, account: "Blogger 22" },
    { id: 24, account: "Blogger 23" },
    { id: 25, account: "Blogger 24" },
    { id: 26, account: "Blogger 25" },
    { id: 27, account: "Blogger 26" },
    { id: 28, account: "Blogger 27" },
    { id: 29, account: "Blogger 28" },
    { id: 30, account: "Blogger 29" },
    { id: 31, account: "Blogger 30" },
    { id: 32, account: "Blogger 31" },
    { id: 33, account: "Blogger 32" },
    { id: 34, account: "Blogger 33" },
    { id: 35, account: "Blogger 34" },
    { id: 36, account: "Blogger 35" },
    { id: 37, account: "Blogger 36" },
    { id: 38, account: "Blogger 37" },
    { id: 39, account: "Blogger 38" },
    { id: 40, account: "Blogger 39" },
    { id: 41, account: "Blogger 40" },
  ]

  db.Bloggers.bulkCreate(bloggers, { ignoreDuplicates: true })
}

export const fillSystemTables = async () => {
  const chains = [
    { id: 56, chainTitle: "Binance Main" },
    { id: 97, chainTitle: "Binance Testnet" },
  ]

  await db.Chain.bulkCreate(chains, { ignoreDuplicates: true })
}

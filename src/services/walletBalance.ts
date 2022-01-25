//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import { lowBalanceMessage, balanceMessage } from "./telegramBot"

const lowerAdmin = process.env.LOWER_ADMIN
// const lowerAdmin = process.env.LOWER_ADMIN_MAINNET
const unvestingAdmin = process.env.UNVESTING_ADMIN

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl)

export const getLowWalletBalance = async () => {
  const laBalance = await web3.eth.getBalance(lowerAdmin)
  const uaBalance = await web3.eth.getBalance(unvestingAdmin)

  const lowerAdminBalance = laBalance / 10 ** 18
  const unvestingAdminBalance = uaBalance / 10 ** 18

  // console.log(unvestingAdminBalance)

  if (lowerAdminBalance < 0.01) lowBalanceMessage("Lower Admin", lowerAdminBalance)
  if (unvestingAdminBalance < 0.01) lowBalanceMessage("Unvesting Admin", unvestingAdminBalance)
}

export const getLowWalletBalance = async () => {
  const laBalance = await web3.eth.getBalance(lowerAdmin)
  const uaBalance = await web3.eth.getBalance(unvestingAdmin)

  const lowerAdminBalance = laBalance / 10 ** 18
  const unvestingAdminBalance = uaBalance / 10 ** 18

  // console.log(unvestingAdminBalance)

  lowBalanceMessage("Lower Admin", lowerAdminBalance)
  lowBalanceMessage("Unvesting Admin", unvestingAdminBalance)
}
// getWalletBalance()

export const getWalletBalance = async () => {
  const laBalance = await web3.eth.getBalance(lowerAdmin)
  const uaBalance = await web3.eth.getBalance(unvestingAdmin)

  const lowerAdminBalance = laBalance / 10 ** 18
  const unvestingAdminBalance = uaBalance / 10 ** 18

  balanceMessage(lowerAdminBalance, unvestingAdminBalance)
}

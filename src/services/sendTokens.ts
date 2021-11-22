//@ts-nocheck
import Web3 from "web3"
import bep20ABI from "../const/abi/bep20ABI.json"
import snakeShopABI from "../contracts/snakeShop/snakeEggsShopABI.json"
import { networks } from "../const/CONST"
const busdAddress = "0xa8DB53d0c2960f7Fcc9D7464092aBf741aE8B71d" //contract
const systemAddress = "0xEF63437Ee75706Cfb522fA85B4E199c0132aB968" //account
const providerUrl = networks.bsc_test_snake

const shopOwner = "0xAB2E112c21B498ed5c017d742b0DeAC6e09E8FD1"
const snakeShopContract = "0x6BB7689ccE1006Ef55A2c0c49afe9432c05d5B6b"
const snakeToken = "0x715cf086F6934A9f0663fBB0A53736e542F69E35"

export const sendPromoSnakeToUser = async (amount: string, receiver: string) => {
  const web3 = new Web3(providerUrl)
  const chainId = await web3.eth.net.getId()
  const SnakeShop = new web3.eth.Contract(snakeShopABI, snakeShopContract)

  const tx = SnakeShop.methods.getPromotionSnake(snakeToken, receiver, amount)
  const gas = await tx.estimateGas({ from: shopOwner })
  const gasPrice = await web3.eth.getGasPrice()
  const data = tx.encodeABI()
  const nonce = await web3.eth.getTransactionCount(shopOwner)

  const signedTx = await web3.eth.accounts.signTransaction(
    {
      to: snakeShopContract,
      data,
      gas,
      gasPrice,
      nonce,
      chainId,
    },
    process.env.PRIVATE_KEY_SNAKE_SHOP
  )

  const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
  console.log(receipt)
}

// sendPromoSnakeToUser((10 * 10 ** 18).toString(), "0x44D6F2b179052680D9a3b974cBC7Ee1651d93bB8")

export const sendBUSDtoBlogger = async (amount: string, recepient: string) => {
  const web3 = new Web3(providerUrl)
  const chainId = await web3.eth.net.getId()
  const BUSD = new web3.eth.Contract(bep20ABI, busdAddress)

  const tx = BUSD.methods.transfer(recepient, amount)
  const gas = await tx.estimateGas({ from: systemAddress })
  const gasPrice = await web3.eth.getGasPrice()
  const data = tx.encodeABI()
  const nonce = await web3.eth.getTransactionCount(systemAddress)

  const signedTx = await web3.eth.accounts.signTransaction(
    {
      to: busdAddress,
      data,
      gas,
      gasPrice,
      nonce,
      chainId,
    },
    process.env.PRIVATE_KEY_SEND_BUSD
  )

  const receipt = await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
  console.log(receipt)
}

// sendBUSD((10 * 10 ** 18).toString(), "0xddD9956FA7564a8D82a023e8F831aCc7dB236048")

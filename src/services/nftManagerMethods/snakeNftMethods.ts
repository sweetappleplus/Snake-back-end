//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import snakesNFTABI from "../../const/abi/snakesNFTABI.json"

const providerUrl = process.env.RPC_RESERVE

const web3 = new Web3(providerUrl)

const snakesNFTAddress = "0x60eeA3b56dCb94b2FF00167e53C4714DbBeC7952"

const snakeNFTContract = new web3.eth.Contract(snakesNFTABI, snakesNFTAddress)

export async function getCurrentSnakeOwner(snakeId) {
  const owner = await snakeNFTContract.methods.ownerOf(snakeId).call()
  return owner
}

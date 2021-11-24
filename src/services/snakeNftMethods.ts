//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import snakesNFTABI from "../const/abi/snakesNFTABI.json"

const providerUrl = "https://data-seed-prebsc-1-s3.binance.org:8545/"
const web3 = new Web3(providerUrl)

const snakesNFTAddress = "0x2C498Fd5632791C105124C3F86d1a9b3c4d06680"

const snakeNFTContract = new web3.eth.Contract(snakesNFTABI, snakesNFTAddress)

export async function getCurrentSnakeOwner(snakeId) {
  const owner = await snakeNFTContract.methods.ownerOf(snakeId).call()
  return owner
}

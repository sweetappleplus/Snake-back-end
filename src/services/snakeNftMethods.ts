//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import snakesNFTABI from "../const/abi/snakesNFTABI.json"

const providerUrl = "https://data-seed-prebsc-1-s3.binance.org:8545/"
const web3 = new Web3(providerUrl)

const snakesNFTAddress = "0x5A0021b92139c009760bb9A5b1482174A2D822D5"

const snakeNFTContract = new web3.eth.Contract(snakesNFTABI, snakesNFTAddress)

export async function getCurrentSnakeOwner(snakeId) {
  const owner = await snakeNFTContract.methods.ownerOf(snakeId).call()
  return owner
}

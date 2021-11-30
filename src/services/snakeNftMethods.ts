//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import snakesNFTABI from "../const/abi/snakesNFTABI.json"

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl)

const snakesNFTAddress = "0xc07CDA9D15cE84457C8b5E9435C17143aef42aaA"

const snakeNFTContract = new web3.eth.Contract(snakesNFTABI, snakesNFTAddress)

export async function getCurrentSnakeOwner(snakeId) {
  const owner = await snakeNFTContract.methods.ownerOf(snakeId).call()
  return owner
}

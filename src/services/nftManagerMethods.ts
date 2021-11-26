//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import * as ethUtil from "ethereumjs-util"
import * as ethSignUtil from "eth-sig-util"
import NFTManagerABI from "../const/abi/nftManagerABI.json"

const pk = process.env.PRIVATE_KEY_NFT_MANAGER_OWNER
const providerUrl = "https://data-seed-prebsc-1-s3.binance.org:8545/"
const web3 = new Web3(providerUrl)

const NFTManagerAddress = "0x95D0767e6dA291D24A35c9a400a0601dC7Ea3fee"

const NFTManager = new web3.eth.Contract(NFTManagerABI, NFTManagerAddress)

// function applyGameResultsBySign(uint snakeId, int stakeAmount, uint gameBalance, uint256 deadline, uint8 v, bytes32 r, bytes32 s)

export async function getSignData(address, snakeId, stakeAmount, gameBalance) {
  const chainId = await web3.eth.net.getId()
  const nonce = await NFTManager.methods.applyGameResultsNonces(address).call()
  const EIP712Domain = [
    { name: "name", type: "string" },
    { name: "version", type: "string" },
    { name: "chainId", type: "uint256" },
    { name: "verifyingContract", type: "address" },
  ]

  const domain = {
    name: "NFTManager",
    version: "1",
    chainId,
    verifyingContract: NFTManagerAddress,
  }

  const ApplyGameResultsBySign = [
    { name: "snakeId", type: "uint" },
    { name: "stakeAmount", type: "uint" },
    { name: "gameBalance", type: "uint" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]
  //keccak256("UpdateTVLBySign(uint256 snakeId,uint256 TVL,bool value,uint256 nonce,uint256 deadline)")

  const message = {
    snakeId,
    stakeAmount,
    gameBalance,
    nonce,
    deadline: "2000000000",
  }

  const rawData = {
    types: {
      EIP712Domain,
      ApplyGameResultsBySign,
    },
    domain,
    primaryType: "ApplyGameResultsBySign",
    message,
  }

  //   const data = JSON.stringify(rawData)
  const key = Buffer.from(pk, "hex")
  // console.log(key)
  // console.log("rawData", rawData)
  let res = ethSignUtil.signTypedData_v4(key, { data: rawData })
  let signature = await parseSignature(res)

  let r = ethUtil.bufferToHex(signature.r)
  let s = ethUtil.bufferToHex(signature.s)
  let v = signature.v

  // console.log("========", { r, s, v, nonce })

  return {
    r,
    s,
    v,
    nonce,
  }
}

async function parseSignature(signature) {
  var r = signature.substring(2, 66)
  var s = signature.substring(66, 130)
  var v = signature.substring(130, 132)

  return {
    r: "0x" + r,
    s: "0x" + s,
    v: parseInt(v, 16),
  }
}

export async function getSnakeStats(snakeId) {
  const stats = await NFTManager.methods.getSnakeStats(snakeId).call()
  return stats
}

// getSnakeTVL(snakeId).then((res) => console.log(res))

// getSignData("0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66", "2", "10000000000000000000", "100000000000000000000").then(
//   (res) =>
//     callBySign(
//       "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//       "2",
//       "10000000000000000000",
//       "100000000000000000000",
//       res.v,
//       res.r,
//       res.s
//     ).then(console.log)
// )

//----------------------------------------------------------------
// test function
async function callBySign(address, snakeId, TVL, gameBalance, v, r, s) {
  const chainId = await web3.eth.net.getId()
  const tx = await NFTManager.methods.applyGameResultsBySign(
    snakeId,
    TVL,
    gameBalance,
    "2000000000" /*deadline*/,
    v,
    r,
    s
  )
  const gas = await tx.estimateGas({ from: address })
  const gasPrice = await web3.eth.getGasPrice()
  const data = tx.encodeABI()
  const nonce = await web3.eth.getTransactionCount(address)

  const signedTx = await web3.eth.accounts.signTransaction(
    {
      to: NFTManagerAddress,
      data,
      gas,
      gasPrice,
      nonce,
      chainId,
    },
    "4376b2663098b146f518070dd360c009673f6e94b3d738c6908c6aad594c1bca"
  )

  return await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
}

// getSignData("0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66", "1", "10", "true").then((res) => {
//   console.log("res", res)
//   callBySign(
//     "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//     "1",
//     "10",
//     "true",
//     res.v,
//     res.r,
//     res.s
//   ).then(console.log)
// })
// console.log(signParams)
// let result = await callBySign(signParams)
// console.log(result)

//@ts-nocheck
require("dotenv").config()
import Web3 from "web3"
import * as ethUtil from "ethereumjs-util"
import * as ethSignUtil from "eth-sig-util"
import NFTManagerABI from "../const/abi/nftManagerABI.json"
import { getCurrentSnakeOwner } from "./snakeNftMethods"

const pk = process.env.PRIVATE_KEY_NFT_MANAGER_OWNER

// const lowerAdminAddress= process.env.LOWER_ADMIN

const providerUrl = process.env.RPC_RESERVE

const web3 = new Web3(providerUrl)

const owner = web3.eth.accounts.privateKeyToAccount("0x" + pk)

web3.eth.accounts.wallet.add(owner)

const NFTManagerAddress = "0xb57f85cab3942b673c1aca56733bd2b311bdb994"

const NFTManager = new web3.eth.Contract(NFTManagerABI, NFTManagerAddress)

export async function getApplyGameResultsNonce(sender) {
  return await NFTManager.methods.applyGameResultsNonces(sender).call()
}

export async function getApplyGameResultsNonceBySnakeId(snakeId) {
  const sender = await getCurrentSnakeOwner(snakeId)
  return await NFTManager.methods.applyGameResultsNonces(sender).call()
}

export async function getUpdateStakeAmountNonceByUser(user) {
  return await NFTManager.methods.updateStakeAmountNonces(user).call()
}

export async function getApplyArtifactNonceByUser(user) {
  return await NFTManager.methods.applyArtifactNonces(user).call()
}

// applyMultipleGameResults
export async function getSignDataMultipleGameResults(sender, snakeIds, stakeAmount, gameBalance, nonce) {
  const chainId = await web3.eth.net.getId()
  // const nonce = await NFTManager.methods.applyGameResultsNonces(sender).call()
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
    { name: "sender", type: "address" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]

  const message = {
    snakeId,
    stakeAmount,
    gameBalance,
    sender,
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

export async function getSignData(sender, snakeId, stakeAmount, gameBalance, nonce) {
  const chainId = await web3.eth.net.getId()
  // const nonce = await NFTManager.methods.applyGameResultsNonces(sender).call()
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
    { name: "sender", type: "address" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]

  const message = {
    snakeId,
    stakeAmount,
    gameBalance,
    sender,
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

// getSnakeStats(68).then(console.log)

export async function updateSnakeLock(snakeId, lockTime) {
  const gas = 500000
  const gasPrice = 15000000000
  const lock = await NFTManager.methods.updateSnakeLock(snakeId, lockTime).send({
    from: owner.address,
    gas,
    gasPrice,
  })
  return lock
}

// updateSnakeLock(45, 2000000000).then(console.log)

export async function updateUserBlock(address) {
  const gas = 500000
  const gasPrice = 10000000000
  const lock = await NFTManager.methods.updateUserBlock(address, true).send({
    from: owner.address,
    gas,
    gasPrice,
  })
  return lock
}

// updateUserBlock("0xfE30e0d804b3a16Be7daBCe94026e5d4B86b45d3").then(console.log)

export async function unblockUser(address) {
  const gas = 500000
  const gasPrice = 10000000000
  const lock = await NFTManager.methods.updateUserBlock(address, false).send({
    from: owner.address,
    gas,
    gasPrice,
  })
  return lock
}

export async function getIsUserBlocked(address) {
  const stats = await NFTManager.methods.isUserBlocked(address).call()
  return stats
}

export async function destroyUserSnake(snake_id) {
  const snake = await NFTManager.methods.destroyUserSnake(snake_id, true).send({
    from: owner.address,
    gas,
    gasPrice,
  })
  return snake
}

// unblockUser("0xfE30e0d804b3a16Be7daBCe94026e5d4B86b45d3").then((res) => {
//   console.log(res)
//   getIsUserBlocked("0xfE30e0d804b3a16Be7daBCe94026e5d4B86b45d3").then(console.log)
// })

// getIsUserBlocked("0xfE30e0d804b3a16Be7daBCe94026e5d4B86b45d3").then(console.log)

// 1. updateSnakeLock(uint snakeId, uint lockTime) - блок змеи с указанием времени блока
// 2. updateUserBlock(address user, bool lock) - блок пользователя по адресу
// 3. isUserBlocked(address user) - возвращает bool, для проверки, заблочен ли юзер и есть ли у него хоть одна змея заблочна больше чем на 2000000000

export async function getUpdateStakeAmountSignData(sender, snakeId, stakeAmount, increase, artifactId, nonce) {
  const chainId = await web3.eth.net.getId()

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

  const UpdateStakeAmountBySign = [
    { name: "snakeId", type: "uint" },
    { name: "stakeAmount", type: "uint" },
    { name: "increase", type: "bool" },
    { name: "artifactId", type: "uint" },
    { name: "sender", type: "address" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]

  const message = {
    snakeId,
    stakeAmount,
    increase,
    artifactId,
    sender,
    nonce,
    deadline: "2000000000",
  }

  const rawData = {
    types: {
      EIP712Domain,
      UpdateStakeAmountBySign,
    },
    domain,
    primaryType: "UpdateStakeAmountBySign",
    message,
  }

  const key = Buffer.from(pk, "hex")
  let res = ethSignUtil.signTypedData_v4(key, { data: rawData })
  let signature = await parseSignature(res)

  let r = ethUtil.bufferToHex(signature.r)
  let s = ethUtil.bufferToHex(signature.s)
  let v = signature.v

  return {
    r,
    s,
    v,
  }
}
// applyShadowSnakeBySign(uint snakeId, uint updateAmount, uint lockPeriod, uint256 deadline, uint8 v, bytes32 r, bytes32 s)

export async function getApplyShadowSnakeSignData(sender, snakeId, updateAmount, nonce) {
  const chainId = await web3.eth.net.getId()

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

  const ApplyShadowSnakeBySign = [
    { name: "snakeId", type: "uint" },
    { name: "updateAmount", type: "uint" },
    { name: "lockPeriod", type: "uint" },
    { name: "sender", type: "address" },
    { name: "nonce", type: "uint256" },
    { name: "deadline", type: "uint256" },
  ]

  const message = {
    snakeId,
    updateAmount,
    lockPeriod: "1728000",
    sender,
    nonce,
    deadline: "2000000000",
  }

  const rawData = {
    types: {
      EIP712Domain,
      ApplyShadowSnakeBySign,
    },
    domain,
    primaryType: "ApplyShadowSnakeBySign",
    message,
  }

  const key = Buffer.from(pk, "hex")
  let res = ethSignUtil.signTypedData_v4(key, { data: rawData })
  let signature = await parseSignature(res)

  let r = ethUtil.bufferToHex(signature.r)
  let s = ethUtil.bufferToHex(signature.s)
  let v = signature.v

  return {
    r,
    s,
    v,
  }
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

async function callBySignShadowSnake(sender, snakeId, updateAmount, v, r, s) {
  const chainId = await web3.eth.net.getId()

  const tx = NFTManager.methods.applyShadowSnakeBySign(snakeId, updateAmount, "1728000", "2000000000", v, r, s)
  const gas = await tx.estimateGas({ from: sender })
  const gasPrice = await web3.eth.getGasPrice()
  const data = tx.encodeABI()
  const nonce = await web3.eth.getTransactionCount(sender)

  const signedTx = await web3.eth.accounts.signTransaction(
    {
      to: NFTManagerAddress,
      data,
      gas,
      gasPrice,
      nonce,
      chainId,
    },
    "4376b2663098b146f518070dd360c009673f6e94b3d738c6908c6aad594c1bca" // sender account pk
  )

  return await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
}

// getApplyArtifactNonceByUser("0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66").then((res) => {
//   getApplyShadowSnakeSignData("0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66", "29", "10000000000000000000", res).then(
//     (res) => {
//       console.log("res", res)
//       callBySignShadowSnake(
//         "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//         "12",
//         "10000000000000000000",
//         res.v,
//         res.r,
//         res.s
//       ).then(console.log)
//     }
//   )
// })

async function callBySignCodes(address, snakeId, stakeAmount, increase, artifactId, v, r, s) {
  const chainId = await web3.eth.net.getId()
  const tx = NFTManager.methods.updateStakeAmountBySign(
    snakeId,
    stakeAmount,
    increase,
    artifactId,
    "2000000000",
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
    "4376b2663098b146f518070dd360c009673f6e94b3d738c6908c6aad594c1bca" // sender account pk
  )

  return await web3.eth.sendSignedTransaction(signedTx.rawTransaction)
}

// getUpdateStakeAmountSignData(
//   "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//   "12",
//   "10000000000000000000",
//   true,
//   "0"
// ).then((res) => {
//   console.log("res", res)
//   callBySignCodes(
//     "0x85b4Ce35C2e36aC6405455A3D3Ae947972864f66",
//     "12",
//     "10000000000000000000",
//     true,
//     "0",
//     res.v,
//     res.r,
//     res.s
//   ).then(console.log)
// })

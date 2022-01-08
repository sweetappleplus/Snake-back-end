//@ts-nocheck
import { writeSnakeShopToAgregated } from "./SnakeShopDB"
import { checkContractEvents } from "./checkContractEvents"
import { snakeShopContracts } from "../contracts/snakeShop/snakeShopContract"
import { nftManagerEvents } from "../contracts/nftManager"

export const writeSnakeShopContracts = async () => {
  return new Promise((resolve, reject) => {
    const createPromise = (argsValue) => {
      return new Promise((resolve, reject) => {
        resolve(checkContractEvents(...argsValue))
      })
    }

    const objLength = snakeShopContracts.length
    let iteration = 0

    const func1 = (ind) => {
      createPromise(Object.values(snakeShopContracts[ind]))
        .then((res) => {
          ++iteration
          startProm(func1)
        })
        .catch((err) => console.log(err))
    }

    const startProm = (callback) => {
      if (iteration <= objLength - 1) {
        callback(iteration)
      } else {
        resolve(writeSnakeShopToAgregated())
        // resolve(console.log("written"))
      }
    }

    startProm(func1)
  })
}

export const writeNftManagerEvents = async () => {
  return new Promise((resolve, reject) => {
    const createPromise = (argsValue) => {
      return new Promise((resolve, reject) => {
        resolve(checkContractEvents(...argsValue))
      })
    }

    const objLength = nftManagerEvents.length
    let iteration = 0

    const func1 = (ind) => {
      createPromise(Object.values(nftManagerEvents[ind]))
        .then((res) => {
          ++iteration
          startProm(func1)
        })
        .catch((err) => console.log(err))
    }

    const startProm = (callback) => {
      if (iteration <= objLength - 1) {
        callback(iteration)
      } else {
        // resolve(writeNftManagerEventsToAgregated())
        resolve(console.log("Events updated"))
      }
    }

    startProm(func1)
  })
}

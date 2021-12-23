//@ts-nocheck
import Web3 from "web3"
import snakeNFTABI from "../const/abi/snakesNFTABI.json"
import snakeEggsNFTABI from "../const/abi/snakeEggsNFTABI.json"

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl)

const SNAKE_NFT_ADDRESS = "0x60eeA3b56dCb94b2FF00167e53C4714DbBeC7952";
const EGGS_NFT_ADDRESS = "0xac531FC69C64f7fd8E5BeA674FF8c2fd38c3734f";

const snakeNFT = new web3.eth.Contract(snakeNFTABI, SNAKE_NFT_ADDRESS);
const eggsNFT = new web3.eth.Contract(snakeEggsNFTABI, EGGS_NFT_ADDRESS);

export async function GetUserArtifacts(address: string, idContract: number) {
    const snakes = await (idContract === 9 ? eggsNFT : snakeNFT).methods.userTokens(address).call();
    return snakes;
}

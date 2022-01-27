import Web3 from "web3";
import db from "../database/models";

import P2P_ABI from "../const/abi/snakeP2PABI.json";
import trade from "../schema/resolvers/trade";
import Asset from "../database/models/Asset";

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl as any)

const p2p_contract = new web3.eth.Contract(P2P_ABI as any, "0x08b131392c9424d520862450c9a6a6F5D104247a");

let latest: number = 698;

type listenForTrades = () => Promise<void>;

export const ListenForTrades: listenForTrades = async () => {
 /*   let min = await db.Trade.min('id');
    if(latest < min) latest = min;*/
    console.log("executed update QUANTITY OF trades | latest trade is = ", latest);
    const overallTrades: number = await p2p_contract.methods.tradeCount().call();
    let dbTrade;
    let p2pTrade;
    let creator;
    let counterParty;
    let sellAsset;
    let buyAsset;
    const chainId: number = await web3.eth.net.getId();
    for (let i: number = latest; i <= overallTrades; i++) {
        dbTrade = await db.Trade.findOne({
            where: {
                id: i
            }
        }).catch(console.log);
        if (!dbTrade) {
            p2pTrade = await p2p_contract.methods.tradesSingle(i).call();
            creator = await db.Person.findOne({
                where: {
                    publicAddress: p2pTrade.initiator
                }
            });
            if (p2pTrade.counterparty !== "0x0000000000000000000000000000000000000000") counterParty = await db.Person.findOne({
                where: {
                    publicAddress: p2pTrade.counterparty
                }
            });
            sellAsset = await db.Asset.findOne({
                where: {
                    address: p2pTrade.proposedAsset
                }
            })
            buyAsset = await db.Asset.findOne({
                where: {
                    address: p2pTrade.askedAsset
                }
            });
           /* console.log(creator?.dataValues?.id, "CREATOR");
            console.log(counterParty?.dataValues?.id, "COUNTERPARTY");
            console.log(sellAsset?.dataValues?.id, "sellAsset");
            console.log(buyAsset?.dataValues?.id, "buyAsset");
            console.log(process.env.RPC === "https://bsc-dataseed.binance.org/" ? 56 : 97, "chainId");
            console.log(p2pTrade, "TRADE CONTRACT");*/
            await db.Trade.create({
                id: i,
                idSeller: isNaN(parseInt(creator?.dataValues?.id)) ? null : parseInt(creator?.dataValues?.id),
                idPerson:  isNaN(parseInt(counterParty?.dataValues?.id)) ? null : parseInt(counterParty?.dataValues?.id),
                idSellAsset: parseInt(sellAsset?.dataValues?.id),
                idBuyAsset: parseInt(buyAsset?.dataValues?.id),
                sellAmount: parseFloat(p2pTrade.askedAmount) / 10 ** 18,
                deadline: new Date(parseInt(p2pTrade.deadline)),
                nftId: parseInt(p2pTrade.proposedTokenId),
                artifactAmount: parseInt(p2pTrade.proposedAmount),
                chainId: chainId,
                statusTrade: p2pTrade.status,
                createdAt: new Date().getTime().toString()
            }).catch(console.log)
        }
    }
    latest = overallTrades;

    return;
}
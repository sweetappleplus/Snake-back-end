import Web3 from "web3";
import db from "../database/models";

import P2P_ABI from "../const/abi/snakeP2PABI.json";
import trade from "../schema/resolvers/trade";
import Asset from "../database/models/Asset";

const providerUrl = process.env.RPC

const web3 = new Web3(providerUrl as any)

const p2p_contract = new web3.eth.Contract(P2P_ABI as any, "0x08b131392c9424d520862450c9a6a6F5D104247a");

let latest: number = 0;


type listenForTrades = () => Promise<void>;

export const ListenForTradesStatus: listenForTrades = async () => {
    const min = await db.Trade.min('id')
    if(latest < min) latest = min;
    const overallTrades: number = await p2p_contract.methods.tradeCount().call();
    console.log("executed update STATUS trade | latest trade is = ", overallTrades);
    let p2pTrade;
    for (let i: number = latest; i <= overallTrades; i++) {
        p2pTrade = await p2p_contract.methods.tradesSingle(i).call();
        console.log(i, p2pTrade.status);
        await db.Trade.update({
            statusTrade: p2pTrade.status
        }, {
            where: {
                id: i
            }
        })
    }
    return;
}
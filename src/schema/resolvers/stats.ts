import db from '../../database/models';

const resolvers = {
    Query: {
        getStats: async (parent: any, args: any, ctx: any) => {
            const adverts = await db.Advert.findAll({
                where: {
                    chainId: args.chainId
                }
            }); //query DB for adverts list with  chainId from request
            const trades = await db.Trade.findAll({
                where: {
                    chainId: args.chainId
                }
            })
            let transactionsPerCurrent: number = 0;
            let transactionsPerPast: number =  0;
            let lastWeekAdverts: number = 0;
            let advertsCurrentWeek: number = 0;
            let totalGnbu: number = 0;
            let totalNbu: number= 0;
            let nbuForCurrentWeek: number = 0;
            let nbuForPastWeek: number  = 0;
            let gnbuForCurrentWeek: number = 0;
            let gnbuForPastWeek: number = 0;
            const forCurrentWeek: number = new Date((new Date().getTime()) - (new Date().getDay() * 24 * 60 * 60 * 1000)).getTime(); //start point of week is Saturday to get timestamp from this period quantity of days convert to milliseconds and subtract it from current day
            const forPastWeek: number = new Date(forCurrentWeek - (7 * 24 * 60 * 60 * 1000)).getTime(); //last week to compare to get amount for adverts from Saturday to Saturday we need to subtract 7 days in milliseconds

            for (let i: number = 0; i < adverts.length; i++) {
                const buyAsset = await db.Asset.findByPk(adverts[i].idBuyAsset, {where: {chainId: args.chainId}});
                if (buyAsset.name === 'GNBU') totalGnbu += adverts[i].price;
                else if (buyAsset.name === 'NBU') totalNbu += adverts[i].price;
                if (forPastWeek < parseFloat(adverts[i].createdAt) && parseFloat(adverts[i].createdAt) < forCurrentWeek) {
                    ++lastWeekAdverts;
                } else if (parseFloat(adverts[i].createdAt) > forCurrentWeek) {
                    ++advertsCurrentWeek;
                }
            }

            for (let k: number = 0; k < trades.length; k++) {
                const buyAsset = await db.Asset.findByPk(trades[k].idBuyAsset, {where: {chainId: args.chainId}});
                const sellAsset = await db.Asset.findByPk(trades[k].idSellAsset, {where: {chainId: args.chainId}});
                if(trades[k].statusTrade === 3){
                    if (forPastWeek < parseFloat(trades[k].createdAt) && parseFloat(trades[k].createdAt) < forCurrentWeek) {
                        if (buyAsset.name === 'GNBU') gnbuForPastWeek += trades[k].buyAmount;
                        else if (buyAsset.name === 'NBU') nbuForPastWeek += trades[k].buyAmount;
                        if (sellAsset.name === 'GNBU') gnbuForPastWeek += trades[k].sellAmount;
                        if (sellAsset.name === 'NBU') nbuForPastWeek += trades[k].sellAmount;
                        ++transactionsPerPast;
                    } else if (parseFloat(trades[k].createdAt) > forCurrentWeek) {
                        if (buyAsset.name === 'GNBU') gnbuForCurrentWeek += trades[k].buyAmount;
                        if (sellAsset.name === 'GNBU') gnbuForCurrentWeek += trades[k].sellAmount;
                        if (buyAsset.name === 'NBU') nbuForCurrentWeek += trades[k].buyAmount;
                        if (sellAsset.name === 'NBU') nbuForCurrentWeek += trades[k].sellAmount;
                        ++transactionsPerCurrent;
                    }
                }
            }

            const increasedAdvertsFor: number = lastWeekAdverts === 0 ? 0 : advertsCurrentWeek === 0 ? lastWeekAdverts * -100 : ((advertsCurrentWeek / lastWeekAdverts) - 1) * 100;
            const totalCurrent: number = advertsCurrentWeek + transactionsPerCurrent;
            const totalPast: number = advertsCurrentWeek + transactionsPerCurrent;
            const increasedTransaction: number = totalCurrent / totalPast === 0 || totalPast / totalCurrent === 0 ? 0 :(totalCurrent / (totalPast) - 1) * 100;
            return {
                amountOfAdverts: adverts.length,
                amountOfTransactionPerWeek: advertsCurrentWeek === 0 ? 0: advertsCurrentWeek + transactionsPerCurrent,
                increasedAmountForTransactionPerWeek: advertsCurrentWeek === 0 ? 0 : Math.round(increasedTransaction),
                increasedAdvertsFor: Math.round(increasedAdvertsFor),
                gnbuTokenUsed: gnbuForCurrentWeek,
                nbuTokenUsed: nbuForCurrentWeek,
                increasedGNBU: gnbuForPastWeek === 0 ? 0 : gnbuForCurrentWeek === 0 ? 0 : ((gnbuForCurrentWeek / gnbuForPastWeek) - 1) * 100,
                increasedNBU: nbuForPastWeek === 0 ? 0 : nbuForCurrentWeek === 0 ? 0 : ((nbuForCurrentWeek / nbuForPastWeek) - 1) * 100
            }
        }
    }
};

export default resolvers;

//to get number which shows how much bigger certain number then other number in percentage for instance  how much 5 bigger then 4 (5/4 - 1) * 100;
//subtraction 1 cuz this is already 100 percents in exp 5;